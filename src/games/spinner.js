import {
  createCanvas,
  controls,
  action,
  stat,
  swatches,
  audio,
  circle,
  roundRect,
  clamp,
} from "../core.js";
export function mount(host) {
  const scene = createCanvas(
    host,
    "Soft Spin. Flick the spinner or press Space to spin.",
    "#e4e6f2",
  );
  const { ctx, p } = scene;
  let angle = 0,
    speed = 0,
    color = "#a5aed4",
    grab = false,
    lastAngle = 0,
    lastTime = 0,
    turns = 0,
    lastChime = 0;
  const setStat = stat(host, "A small spin. A little space to think.");
  function spin() {
    speed = Math.min(28, speed + 12);
    audio.tone(240, 0.25, "sine", 0.08);
    setStat("Let it spin. Let your shoulders drop.");
  }
  const c = controls(host, [
    action("Give it a spin", spin, true),
    action("Slow down", () => {
      speed *= 0.12;
      setStat("A slower pace feels good, too.");
    }),
  ]);
  swatches(c, (hex) => (color = hex), [
    "#a5aed4",
    "#d7a69e",
    "#9cb9a9",
    "#d5bd87",
  ]);
  scene.down = () => {
    grab = true;
    lastAngle = Math.atan2(p.y - 300, p.x - 450);
    lastTime = scene.time;
  };
  scene.move = () => {
    if (!grab) return;
    const a = Math.atan2(p.y - 300, p.x - 450);
    const diff = Math.atan2(Math.sin(a - lastAngle), Math.cos(a - lastAngle));
    if (Math.hypot(p.x - 450, p.y - 300) > 40) {
      angle += diff;
      speed = clamp(diff / Math.max(0.016, scene.time - lastTime), -30, 30);
    }
    lastAngle = a;
    lastTime = scene.time;
  };
  scene.up = () => {
    if (Math.abs(speed) < 0.5) spin();
    grab = false;
  };
  scene.key = (e) => {
    if (e.key === " ") {
      if (!e.repeat) spin();
      return true;
    }
    return false;
  };
  scene.update = (dt) => {
    if (!grab) {
      angle += speed * dt;
      turns += Math.abs(speed * dt) / Math.PI / 2;
      speed *= Math.exp(-0.27 * dt);
      if (Math.abs(speed) < 0.02) speed = 0;
    }
    if (Math.abs(speed) > 3 && scene.time - lastChime > 0.3) {
      lastChime = scene.time;
      audio.tone(100 + Math.abs(speed) * 4, 0.045, "sine", 0.018);
    }
    if (Math.abs(speed) > 0 && Math.floor(scene.time * 2) % 2 === 0)
      setStat(
        `${Math.floor(turns)} ${Math.floor(turns) === 1 ? "turn" : "turns"} · ${Math.abs(speed) > 8 ? "Finding a rhythm." : "Taking it slow."}`,
      );
  };
  scene.draw = () => {
    ctx.fillStyle = "#e4e6f2";
    ctx.fillRect(0, 0, 900, 600);
    ctx.strokeStyle = "#cbd0e455";
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(450, 300, 195 + i * 25, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(450, 300);
    ctx.rotate(angle);
    ctx.shadowColor = "#6b739433";
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 13;
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 3);
      roundRect(ctx, -33, -130, 66, 136, 32, color);
      circle(ctx, 0, -126, 57, color);
      ctx.shadowColor = "transparent";
      circle(ctx, 0, -126, 39, "#707da3");
      circle(ctx, 0, -126, 32, "#d5daeb");
      circle(ctx, 0, -126, 21, "#e4e6f2");
      ctx.beginPath();
      ctx.arc(0, -126, 32, Math.PI, Math.PI * 1.8);
      ctx.strokeStyle = "#f7f8ff";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }
    circle(ctx, 0, 0, 55, color);
    ctx.shadowColor = "transparent";
    circle(ctx, 0, 0, 39, "#dce1ee");
    const g = ctx.createLinearGradient(-30, -30, 30, 30);
    g.addColorStop(0, "#ffffffaa");
    g.addColorStop(1, "#7380a033");
    circle(ctx, 0, 0, 34, g);
    ctx.restore();
  };
  return scene;
}
