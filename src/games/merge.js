import {
  el,
  controls,
  action,
  stat,
  audio,
  read,
  save,
  toast,
} from "../core.js";
import { moveGrid, canMove } from "../mechanics.js";
export function mount(host) {
  const cached = read("merge", null);
  let grid = Array(16).fill(0),
    score = 0,
    history = [],
    newIndex = -1,
    reached = false;
  let best = read("merge-best", 0);
  if (!Number.isFinite(best)) best = 0;
  if (
    cached &&
    Array.isArray(cached.grid) &&
    cached.grid.length === 16 &&
    cached.grid.every(
      (x) =>
        Number.isInteger(x) &&
        x >= 0 &&
        x <= 2 ** 30 &&
        (x === 0 || Number.isInteger(Math.log2(x))),
    ) &&
    cached.grid.some(Boolean)
  ) {
    grid = cached.grid;
    score = Number.isFinite(cached.score) ? Math.max(0, cached.score) : 0;
    reached = grid.some((x) => x >= 2048);
  } else {
    spawn();
    spawn();
  }
  const stage = el("div", { class: "game-stage merge-stage" }),
    scoreEl = el("div", { class: "merge-score" }),
    board = el("div", {
      class: "merge-board",
      tabindex: "0",
      role: "grid",
      "aria-label": "Tile Garden. Use arrow keys or WASD to merge tiles.",
    });
  stage.append(scoreEl, board);
  host.append(stage);
  const setStat = stat(host);
  const undo = action("Undo", () => {
    if (!history.length) return;
    ({ grid, score, reached } = history.pop());
    newIndex = -1;
    render();
    audio.chime(0);
  });
  const dirs = el("div", {
    class: "direction-controls",
    "aria-label": "Move tiles",
  });
  [
    ["left", "Left"],
    ["up", "Up"],
    ["down", "Down"],
    ["right", "Right"],
  ].forEach(([d, s]) =>
    dirs.append(
      el("button", {
        class: "game-action",
        "aria-label": `Move ${d}`,
        text: s,
        onclick: () => move(d),
      }),
    ),
  );
  controls(host, [
    dirs,
    undo,
    action("New garden", () => {
      grid = Array(16).fill(0);
      score = 0;
      history = [];
      reached = false;
      spawn();
      spawn();
      render();
    }),
  ]);
  function spawn() {
    const empty = grid.map((v, i) => (v === 0 ? i : -1)).filter((i) => i >= 0);
    if (!empty.length) return;
    newIndex = empty[Math.floor(Math.random() * empty.length)];
    grid[newIndex] = Math.random() < 0.9 ? 2 : 4;
  }
  function render() {
    save("merge", { grid, score });
    best = Math.max(best, score);
    save("merge-best", best);
    scoreEl.innerHTML = `<span>YOUR GARDEN <strong>${score}</strong></span><span>BEST <strong>${best}</strong></span>`;
    board.replaceChildren();
    for (let row = 0; row < 4; row++) {
      const rowEl = el("div", { role: "row", style: "display:contents" });
      for (let col = 0; col < 4; col++) {
        const i = row * 4 + col,
          v = grid[i];
        rowEl.append(
          el("div", {
            role: "gridcell",
            class: `merge-cell${v >= 128 ? " high" : ""}${i === newIndex ? " new" : ""}`,
            "data-value": v,
            "aria-label": `Row ${row + 1}, column ${col + 1}: ${v || "empty"}`,
            text: v || "",
          }),
        );
      }
      board.append(rowEl);
    }
    undo.disabled = !history.length;
    setStat(
      canMove(grid)
        ? "Every small move is a fresh start."
        : "A full garden. Undo a move or start a new one.",
    );
  }
  function move(d) {
    const result = moveGrid(grid, d);
    if (!result.changed) return;
    history.push({ grid: [...grid], score, reached });
    if (history.length > 100) history.shift();
    grid = result.grid;
    score += result.gained;
    spawn();
    render();
    if (result.gained) audio.chime(Math.floor(Math.log2(result.gained)) % 6);
    else audio.tone(170, 0.06, "sine", 0.05);
    if (!reached && grid.some((x) => x >= 2048)) {
      reached = true;
      toast("2048! Your garden is blooming. Keep growing.");
      setStat("2048 reached. There is still room to grow.");
    }
  }
  const keys = {
    ArrowLeft: "left",
    ArrowRight: "right",
    ArrowUp: "up",
    ArrowDown: "down",
    a: "left",
    d: "right",
    w: "up",
    s: "down",
  };
  board.addEventListener("keydown", (e) => {
    if (keys[e.key]) {
      e.preventDefault();
      move(keys[e.key]);
    }
  });
  let start = null;
  board.addEventListener("pointerdown", (e) => {
    start = { x: e.clientX, y: e.clientY };
    board.setPointerCapture(e.pointerId);
    board.focus({ preventScroll: true });
  });
  board.addEventListener("pointerup", (e) => {
    if (!start) return;
    const dx = e.clientX - start.x,
      dy = e.clientY - start.y;
    start = null;
    if (Math.hypot(dx, dy) < 20) return;
    move(
      Math.abs(dx) > Math.abs(dy)
        ? dx > 0
          ? "right"
          : "left"
        : dy > 0
          ? "down"
          : "up",
    );
  });
  board.addEventListener("pointercancel", () => (start = null));
  render();
  return {
    destroy() {
      save("merge", { grid, score });
    },
  };
}
