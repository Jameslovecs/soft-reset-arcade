import {
  createCanvas,
  controls,
  action,
  stat,
  audio,
  circle,
  rand,
  pick,
  burst,
  particles,
} from "../core.js";
import { segmentDistance } from "../mechanics.js";
export function mount(host) {
  const scene = createCanvas(
    host,
    "Fruit Slice. Drag through fruit. Space or the Slice button slices all visible fruit.",
    "#f9ecd8",
  );
  const { ctx, p } = scene;
  let fruits = [],
    bits = [],
    trail = [],
    clock = 0,
    sliced = 0,
    dtLast = 0,
    mode = "gentle";
  const setStat = stat(host, "Fresh fruit. Fresh headspace.");
  function launch(initial = false) {
    for (let i = 0; i < (mode === "gentle" ? 2 : 3); i++)
      fruits.push({
        x: initial ? 300 + i * 240 : rand(170, 730),
        y: initial ? 310 : 650,
        vx: rand(-45, 45),
        vy: initial ? -120 : rand(-560, -470),
        r: rand(31, 43),
        type: pick(["melon", "orange", "kiwi"]),
        rotation: rand(-1, 1),
        spin: rand(-1, 1),
        cut: false,
      });
  }
  function cut(f) {
    if (f.cut) return;
    f.cut = true;
    sliced++;
    const color =
      f.type === "melon"
        ? "#e88272"
        : f.type === "orange"
          ? "#eeb45d"
          : "#91b56b";
    burst(bits, f.x, f.y, color, 14);
    for (let i = 0; i < 2; i++)
      bits.push({
        x: f.x + (i ? 10 : -10),
        y: f.y,
        vx: i ? 95 : -95,
        vy: -70,
        life: 1.2,
        r: f.r * 0.65,
        color,
      });
    audio.noise(0.11, 0.09);
    setStat(
      `${sliced} fresh ${sliced === 1 ? "slice" : "slices"} · Nothing to lose. Just let it flow.`,
    );
  }
  function sliceAll() {
    fruits.filter((f) => f.y < 600 && f.y > 0).forEach(cut);
  }
  const speed = action("Pace: gentle", () => {
    mode = mode === "gentle" ? "lively" : "gentle";
    speed.textContent = `Pace: ${mode}`;
  });
  controls(host, [
    action("Slice", sliceAll, true),
    speed,
    action("Fresh basket", () => {
      fruits = [];
      bits = [];
      sliced = 0;
      clock = 0;
      launch(true);
      setStat("A fresh basket, just for you.");
    }),
  ]);
  scene.down = () => {
    for (const f of fruits)
      if (Math.hypot(f.x - p.x, f.y - p.y) < f.r + 10) cut(f);
    trail.push({ x: p.x, y: p.y, life: 0.22 });
  };
  scene.move = () => {
    if (!p.down) return;
    trail.push({ x: p.x, y: p.y, life: 0.22 });
    for (const f of fruits)
      if (segmentDistance(f.x, f.y, p.oldX, p.oldY, p.x, p.y) < f.r + 8) cut(f);
  };
  scene.key = (e) => {
    if (e.key === " ") {
      if (!e.repeat) sliceAll();
      return true;
    }
    return false;
  };
  scene.update = (dt) => {
    dtLast = dt;
    clock += dt;
    if (clock > (mode === "gentle" ? 1.8 : 1.1)) {
      clock = 0;
      launch();
    }
    for (const f of fruits) {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vy += 360 * dt;
      f.rotation += f.spin * dt;
    }
    fruits = fruits.filter((f) => f.y < 760 && !f.cut);
    trail = trail.filter((t) => (t.life -= dt) > 0);
    if (trail.length > 90) trail.splice(0, trail.length - 90);
  };
  scene.draw = () => {
    ctx.fillStyle = "#f9ecd8";
    ctx.fillRect(0, 0, 900, 600);
    ctx.strokeStyle = "#eddfc8";
    ctx.lineWidth = 1;
    for (let y = 90; y < 600; y += 100) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(900, y);
      ctx.stroke();
    }
    for (const f of fruits) {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rotation);
      ctx.shadowColor = "#8b664a20";
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 7;
      circle(
        ctx,
        0,
        0,
        f.r,
        f.type === "melon"
          ? "#7ba873"
          : f.type === "orange"
            ? "#e8a649"
            : "#8ba370",
      );
      ctx.shadowColor = "transparent";
      circle(
        ctx,
        0,
        0,
        f.r - 5,
        f.type === "melon"
          ? "#f0dbc0"
          : f.type === "orange"
            ? "#f9da89"
            : "#c5d69b",
      );
      circle(
        ctx,
        0,
        0,
        f.r - 9,
        f.type === "melon"
          ? "#ed9180"
          : f.type === "orange"
            ? "#eeb35b"
            : "#a6c47d",
      );
      if (f.type === "orange") {
        for (let i = 0; i < 8; i++) {
          ctx.rotate(Math.PI / 4);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(f.r - 11, 0);
          ctx.strokeStyle = "#f8dc94";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      } else {
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          ctx.save();
          ctx.translate(Math.cos(a) * (f.r - 18), Math.sin(a) * (f.r - 18));
          ctx.rotate(a);
          ctx.fillStyle = f.type === "melon" ? "#77534a" : "#607747";
          ctx.beginPath();
          ctx.ellipse(0, 0, 3, 1.7, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        if (f.type === "kiwi") circle(ctx, 0, 0, 7, "#ecedc3");
      }
      ctx.restore();
    }
    particles(ctx, bits, dtLast);
    if (trail.length > 1) {
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let i = 1; i < trail.length; i++) {
        ctx.beginPath();
        ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
        ctx.lineTo(trail[i].x, trail[i].y);
        ctx.strokeStyle = `rgba(255,255,255,${trail[i].life / 0.22})`;
        ctx.lineWidth = (7 * trail[i].life) / 0.22;
        ctx.stroke();
      }
    }
  };
  launch(true);
  return scene;
}
