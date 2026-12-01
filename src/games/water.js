import {
  el,
  controls,
  action,
  stat,
  audio,
  read,
  save,
  palette,
  toast,
} from "../core.js";
import { pour, sorted, waterPuzzles } from "../mechanics.js";
export function mount(host) {
  let cached = read("water", null),
    level = 1,
    tubes = [],
    moves = 0,
    selected = -1,
    history = [],
    worker = null,
    version = 0;
  if (
    cached &&
    Number.isInteger(cached.level) &&
    cached.level > 0 &&
    cached.level < 100000 &&
    Array.isArray(cached.tubes) &&
    cached.tubes.length >= 4 &&
    cached.tubes.length <= 6 &&
    cached.tubes.every(
      (t) =>
        Array.isArray(t) &&
        t.length <= 4 &&
        t.every((c) => Number.isInteger(c) && c >= 0 && c < 6),
    )
  ) {
    const counts = {};
    cached.tubes.flat().forEach((c) => (counts[c] = (counts[c] || 0) + 1));
    if (
      Object.values(counts).every((v) => v === 4) &&
      Object.keys(counts).length >= 2
    ) {
      level = cached.level;
      tubes = cached.tubes;
      moves = Number.isInteger(cached.moves) ? Math.max(0, cached.moves) : 0;
    }
  }
  if (!tubes.length) tubes = waterPuzzles[0].map((t) => [...t]);
  const stage = el("div", { class: "game-stage", style: "background:#dfeee7" }),
    label = el("div", { class: "level-label" }),
    board = el("div", {
      class: "water-board",
      "aria-label": "Water sorting tubes",
    }),
    banner = el("div", { class: "solved-banner" });
  stage.append(label, board, banner);
  host.append(stage);
  const setStat = stat(host);
  const undo = action("Undo", () => {
    if (!history.length) return;
    const prev = history.pop();
    tubes = prev.tubes;
    moves = prev.moves;
    selected = -1;
    render();
    audio.chime(0);
  });
  const hint = action("A little hint", () => {
    if (sorted(tubes)) return;
    hint.disabled = true;
    hint.textContent = "Finding a path…";
    worker?.terminate();
    worker = new Worker(new URL("../hint-worker.js", import.meta.url), {
      type: "module",
    });
    const v = version;
    worker.onmessage = ({ data }) => {
      worker.terminate();
      worker = null;
      hint.disabled = false;
      hint.textContent = "A little hint";
      if (v !== version) return;
      if (data) {
        board.children[data[0]].classList.add("hinted");
        board.children[data[1]].classList.add("hinted");
        setStat(`Try tube ${data[0] + 1} into tube ${data[1] + 1}.`);
      } else setStat("This path is tangled. Try Undo or restart this level.");
    };
    worker.onerror = () => {
      worker?.terminate();
      worker = null;
      hint.disabled = false;
      hint.textContent = "A little hint";
      setStat("Try freeing a tube, or undo your last pour.");
    };
    worker.postMessage(tubes);
  });
  const next = action(
    "Next level",
    () => {
      level++;
      newLevel();
    },
    true,
  );
  controls(host, [undo, hint, action("Restart level", newLevel), next]);
  function persist() {
    save("water", { level, tubes, moves });
  }
  function newLevel() {
    tubes = waterPuzzles[(level - 1) % waterPuzzles.length].map((t) =>
      t.map((c) => (c + Math.floor((level - 1) / waterPuzzles.length)) % 6),
    );
    moves = 0;
    selected = -1;
    history = [];
    render();
  }
  function render(focus = -1) {
    version++;
    persist();
    board.replaceChildren();
    label.textContent = `LEVEL ${level}`;
    const won = sorted(tubes);
    banner.textContent = won ? "A little order. A lovely feeling." : "";
    tubes.forEach((t, i) => {
      const b = el("button", {
        class: `tube${i === selected ? " selected" : ""}`,
        "aria-label": `Tube ${i + 1}: ${t.length ? t.map((c) => ["coral", "gold", "sage", "blue", "lavender", "rose"][c]).join(", ") + " (bottom to top)" : "empty"}`,
        "aria-pressed": String(i === selected),
        onclick: () => choose(i),
      });
      t.forEach((c) =>
        b.append(
          el("span", {
            class: "water-layer",
            style: `--liquid:${palette[c]}`,
            "aria-hidden": "true",
            text: ["●", "◆", "▲", "■", "✦", "♥"][c],
          }),
        ),
      );
      b.append(
        el("span", {
          class: "tube-label",
          text: String(i + 1),
          "aria-hidden": "true",
        }),
      );
      board.append(b);
    });
    undo.disabled = !history.length;
    next.disabled = !won;
    hint.disabled = won || Boolean(worker);
    setStat(
      won
        ? `Level ${level} complete in ${moves} pours. Ready when you are.`
        : `${moves} ${moves === 1 ? "pour" : "pours"} · ${selected < 0 ? "Choose a tube to begin." : "Choose a matching color or an empty tube."}`,
    );
    if (focus >= 0) board.children[focus]?.focus({ preventScroll: true });
  }
  function choose(i) {
    if (sorted(tubes)) return;
    if (selected === i) {
      selected = -1;
      render(i);
      return;
    }
    if (selected < 0) {
      if (tubes[i].length) {
        selected = i;
        audio.tone(330, 0.1);
        render(i);
      }
      return;
    }
    const p = pour(tubes, selected, i);
    if (p) {
      const from = selected;
      history.push({ tubes: tubes.map((t) => [...t]), moves });
      if (history.length > 100) history.shift();
      tubes = p.tubes;
      moves++;
      selected = -1;
      audio.chime(p.color);
      render(i);
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        board.children[from].animate(
          [
            {
              transform: `translateY(-12px) rotate(${i > from ? 12 : -12}deg)`,
            },
            { transform: "none" },
          ],
          { duration: 280, easing: "ease-out" },
        );
        [...board.children[i].querySelectorAll(".water-layer")]
          .slice(-p.count)
          .forEach((layer) => layer.classList.add("pouring"));
      }
      if (sorted(tubes)) audio.chime(5);
    } else {
      selected = tubes[i].length ? i : -1;
      render(i);
      setStat("Pour onto the same color or into an empty tube.");
    }
  }
  render();
  return {
    destroy() {
      persist();
      worker?.terminate();
    },
  };
}
