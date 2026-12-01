import { el, controls, action, stat, audio, swatches, toast } from "../core.js";
export function mount(host) {
  const stage = el("div", { class: "game-stage", style: "background:#f8e0d7" }),
    board = el("div", {
      class: "bubble-board",
      "aria-label": "36 bubbles to pop",
    });
  stage.append(board);
  host.append(stage);
  const bubbles = [];
  let total = 0,
    rounds = 0,
    down = false,
    timer,
    colorClass = "";
  const setStat = stat(host, "36 tiny moments. Take your time.");
  function pop(i) {
    const b = bubbles[i];
    if (b.classList.contains("popped")) return;
    b.classList.add("popped");
    b.setAttribute("aria-pressed", "true");
    b.setAttribute("aria-label", `Bubble ${i + 1}, popped`);
    total++;
    audio.pop(i % 6);
    setStat(
      `${total} / 36 popped${total === 36 ? " · A fresh board is just a flip away." : ""}`,
    );
    if (total === 36) {
      rounds++;
      audio.chime(4);
      toast("That was satisfying. Shall we do it again?");
    }
  }
  for (let i = 0; i < 36; i++) {
    const b = el("button", {
      class: "bubble",
      "aria-label": `Bubble ${i + 1}`,
      "aria-pressed": "false",
      "data-bubble": i,
      onclick: (e) => {
        if (e.detail === 0) pop(i);
      },
    });
    bubbles.push(b);
    board.append(b);
  }
  board.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    down = true;
    board.setPointerCapture(e.pointerId);
    const b = e.target.closest("[data-bubble]");
    if (b) pop(Number(b.dataset.bubble));
  });
  board.addEventListener("pointermove", (e) => {
    if (!down) return;
    const b = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest("[data-bubble]");
    if (b && board.contains(b)) pop(Number(b.dataset.bubble));
  });
  for (const e of ["pointerup", "pointercancel", "lostpointercapture"])
    board.addEventListener(e, () => (down = false));
  function reset() {
    total = 0;
    board.classList.remove("flip");
    void board.offsetWidth;
    board.classList.add("flip");
    clearTimeout(timer);
    timer = setTimeout(() => {
      for (let i = 0; i < bubbles.length; i++) {
        const b = bubbles[i];
        b.classList.remove("popped");
        b.setAttribute("aria-pressed", "false");
        b.setAttribute("aria-label", `Bubble ${i + 1}`);
      }
      setStat(
        `Fresh side · ${rounds} ${rounds === 1 ? "board" : "boards"} completed`,
      );
    }, 170);
    audio.noise(0.12, 0.04);
  }
  const c = controls(host, [action("Flip board", reset, true)]);
  swatches(
    c,
    (_, i) => {
      colorClass = ["", "mint", "lavender"][i];
      bubbles.forEach((b) => {
        b.classList.remove("mint", "lavender");
        if (colorClass) b.classList.add(colorClass);
      });
    },
    ["#e89b85", "#92b6a3", "#b1a0c4"],
  );
  return {
    destroy() {
      clearTimeout(timer);
    },
  };
}
