import {
  createCanvas,
  controls,
  action,
  stat,
  audio,
  roundRect,
  circle,
  clamp,
  swatches,
} from "../core.js";
export function mount(host) {
  const scene = createCanvas(
    host,
    "Domino Flow. Draw a path or use arrow keys and Space to place dominoes.",
    "#eee3d8",
  );
  const { ctx, p } = scene;
  let points = [],
    playing = false,
    elapsed = 0,
    lastFallen = -1,
    color = "#c78f70",
    layout = "spiral";
  const setStat = stat(host, "A little chain reaction, ready when you are.");
  const start = action(
    "Let it flow",
    () => {
      if (!points.length) return;
      playing = true;
      elapsed = 0;
      lastFallen = -1;
      start.disabled = true;
      setStat("One little nudge is all it takes.");
    },
    true,
  );
  controls(host, [
    start,
    action("Stand them up", () => {
      playing = false;
      elapsed = 0;
      lastFallen = -1;
      start.disabled = !points.length;
      setStat(`${points.length} dominoes, ready for another ripple.`);
    }),
    action("Spiral", () => preset("spiral")),
    action("Wave", () => preset("wave")),
    action("Draw your own", () => {
      points = [];
      playing = false;
      elapsed = 0;
      start.disabled = true;
      setStat("Draw a trail. Leave the rest to gravity.");
    }),
  ]);
  function add(x, y) {
    if (playing || points.length >= 240) return;
    const last = points.at(-1);
    if (!last) {
      points.push({ x, y, a: 0 });
      return;
    }
    const d = Math.hypot(x - last.x, y - last.y);
    if (d < 23) return;
    const angle = Math.atan2(y - last.y, x - last.x);
    const count = Math.floor(d / 23);
    for (let i = 1; i <= count && points.length < 240; i++)
      points.push({
        x: last.x + Math.cos(angle) * i * 23,
        y: last.y + Math.sin(angle) * i * 23,
        a: angle,
      });
    start.disabled = false;
    setStat(
      `${points.length} little dominoes · Give them a nudge when you’re ready.`,
    );
  }
  function preset(type) {
    layout = type;
    points = [];
    playing = false;
    elapsed = 0;
    lastFallen = -1;
    if (type === "spiral") {
      for (let t = 0; t < Math.PI * 5.3; t += 0.065) {
        const r = 22 + t * 12,
          x = 450 + Math.cos(t) * r * 1.5,
          y = 300 + Math.sin(t) * r;
        add(x, y);
      }
    } else {
      for (let x = 80; x < 830; x += 5)
        add(x, 300 + Math.sin((x - 80) / 85) * 130);
    }
    start.disabled = false;
    setStat(`${points.length} dominoes · One little nudge is all it takes.`);
  }
  scene.down = () => {
    if (!playing) add(p.x, p.y);
  };
  scene.move = () => {
    if (p.down && !playing) add(p.x, p.y);
  };
  scene.update = (dt) => {
    if (!playing) return;
    elapsed += dt;
    const fallen = Math.min(points.length - 1, Math.floor(elapsed / 0.055));
    if (fallen > lastFallen) {
      lastFallen = fallen;
      audio.tone(180 + (fallen % 8) * 13, 0.035, "triangle", 0.025);
    }
    if (elapsed > points.length * 0.055 + 0.6) {
      setStat(`${points.length} dominoes. One lovely exhale.`);
    }
  };
  scene.draw = () => {
    ctx.fillStyle = "#eee3d8";
    ctx.fillRect(0, 0, 900, 600);
    ctx.fillStyle = "#a9836820";
    for (let y = 30; y < 600; y += 30)
      for (let x = 30; x < 900; x += 30) circle(ctx, x, y, 1, "#a9836815");
    for (let i = 0; i < points.length; i++) {
      const pt = points[i],
        f = playing ? clamp((elapsed - i * 0.055) / 0.2, 0, 1) : 0;
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.a);
      ctx.fillStyle = "#73503718";
      ctx.beginPath();
      ctx.ellipse(6, 6, 16 + f * 10, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      const height = 31 * (1 - f) + 9;
      ctx.translate(f * 14, -height / 2);
      roundRect(ctx, -6, -height / 2, 14 + f * 13, height, 3, "#b17e60");
      roundRect(
        ctx,
        -7,
        -height / 2 - 2,
        11 + f * 14,
        height - 2,
        3,
        i % 3 === 0 ? "#eac3a2" : i % 3 === 1 ? "#d6a083" : "#dbb59a",
      );
      ctx.strokeStyle = "#a6785d";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-4, 0);
      ctx.lineTo(2 + f * 11, 0);
      ctx.stroke();
      circle(ctx, 0, -height / 4, 1.3, "#95694f");
      circle(ctx, 0 + f * 8, height / 4, 1.3, "#95694f");
      ctx.restore();
    }
    if (!points.length) {
      ctx.fillStyle = "#a38b77";
      ctx.font = '18px "DM Sans",sans-serif';
      ctx.textAlign = "center";
      ctx.fillText("Every lovely chain reaction starts somewhere.", 450, 265);
      ctx.font = '14px "DM Sans",sans-serif';
      ctx.fillText("Draw a trail, then let it flow.", 450, 296);
    }
  };
  preset("spiral");
  return scene;
}
