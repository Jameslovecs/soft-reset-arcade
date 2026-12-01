import {
  createCanvas,
  controls,
  action,
  stat,
  swatches,
  palette,
  audio,
  downloadCanvas,
  clamp,
} from "../core.js";
export function mount(host) {
  const scene = createCanvas(
    host,
    "Sand Garden. Arrow keys move the cursor. Hold Space or drag to pour sand.",
    "#f1e5ce",
  );
  const { ctx, p } = scene;
  const W = 225,
    H = 150;
  let grid = new Uint8Array(W * H),
    color = 1,
    tool = "sand",
    paused = false,
    acc = 0,
    history = [],
    lastSound = 0,
    grainCount = 0;
  const off = document.createElement("canvas");
  off.width = W;
  off.height = H;
  const g = off.getContext("2d");
  const image = g.createImageData(W, H);
  const colors = ["#f3e8d3", ...palette, "#6f8176"].map((hex) => [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ]);
  const setStat = stat(
    host,
    "Hold to pour. There is no right way to make a little world.",
  );
  const c = controls(host, []);
  swatches(c, (_, i) => {
    color = i + 1;
    tool = "sand";
    updateTools();
  });
  const buttons = {};
  for (const [id, name] of [
    ["sand", "Pour sand"],
    ["wall", "Build walls"],
    ["erase", "Erase"],
  ]) {
    buttons[id] = action(name, () => {
      tool = id;
      updateTools();
    });
    c.append(buttons[id]);
  }
  const pause = action("Pause", () => {
    paused = !paused;
    pause.textContent = paused ? "Let it fall" : "Pause";
    pause.setAttribute("aria-pressed", String(paused));
  });
  c.append(
    pause,
    action("Undo", () => {
      if (history.length) {
        grid = history.pop();
        setStat("One little step back.");
      }
    }),
    action("Clear", () => {
      remember();
      grid.fill(0);
      grainCount = 0;
      setStat("A fresh canvas, just for you.");
    }),
    action("Save image", () => downloadCanvas(scene.canvas, "sand-garden")),
  );
  function updateTools() {
    for (const [k, b] of Object.entries(buttons))
      b.setAttribute("aria-pressed", String(k === tool));
  }
  updateTools();
  function remember() {
    history.push(grid.slice());
    if (history.length > 12) history.shift();
  }
  function paint() {
    const cx = Math.floor(p.x / 4),
      cy = Math.floor(p.y / 4),
      radius = tool === "sand" ? 3 : 4;
    for (let y = -radius; y <= radius; y++)
      for (let x = -radius; x <= radius; x++) {
        if (
          x * x + y * y > radius * radius ||
          (tool === "sand" && Math.random() > 0.45)
        )
          continue;
        const xx = cx + x,
          yy = cy + y;
        if (xx < 0 || xx >= W || yy < 0 || yy >= H) continue;
        const i = yy * W + xx;
        if (tool === "erase") grid[i] = 0;
        else if (tool === "wall") grid[i] = 7;
        else if (!grid[i]) {
          grid[i] = color;
          grainCount++;
        }
      }
    if (scene.time - lastSound > 0.12) {
      audio.noise(0.1, 0.015);
      lastSound = scene.time;
    }
  }
  scene.down = () => {
    remember();
    paint();
  };
  scene.move = () => {
    if (p.down && tool !== "sand") paint();
  };
  scene.up = () =>
    setStat(
      tool === "sand"
        ? `${grainCount.toLocaleString()} grains poured · A little world of your own.`
        : tool === "wall"
          ? "Let the sand find a new way."
          : "A little room for something new.",
    );
  scene.update = (dt) => {
    acc += dt;
    if (acc < 1 / 30) return;
    acc = 0;
    if (p.down) paint();
    if (paused) return;
    for (let y = H - 2; y >= 0; y--) {
      const direction = Math.random() < 0.5 ? 1 : -1;
      for (let j = 0; j < W; j++) {
        const x = direction === 1 ? j : W - 1 - j;
        const i = y * W + x,
          v = grid[i];
        if (v === 0 || v === 7) continue;
        const down = i + W;
        if (!grid[down]) {
          grid[down] = v;
          grid[i] = 0;
        } else {
          const d = Math.random() < 0.5 ? 1 : -1;
          for (const offset of [d, -d]) {
            if (x + offset >= 0 && x + offset < W && !grid[down + offset]) {
              grid[down + offset] = v;
              grid[i] = 0;
              break;
            }
          }
        }
      }
    }
  };
  scene.draw = () => {
    for (let i = 0; i < grid.length; i++) {
      const rgb = colors[grid[i]],
        v = grid[i] ? ((i * 13) % 7) - 3 : 0;
      image.data[i * 4] = rgb[0] + v;
      image.data[i * 4 + 1] = rgb[1] + v;
      image.data[i * 4 + 2] = rgb[2] + v;
      image.data[i * 4 + 3] = 255;
    }
    g.putImageData(image, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(off, 0, 0, 900, 600);
    if (!grainCount && !grid.some(Boolean)) {
      ctx.fillStyle = "#a18f72";
      ctx.font = '16px "DM Sans", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText("A tiny landscape, waiting to happen.", 450, 280);
      ctx.font = '13px "DM Sans", sans-serif';
      ctx.fillText("Hold anywhere to start pouring.", 450, 309);
    }
  };
  return scene;
}
