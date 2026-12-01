import {
  createCanvas,
  controls,
  action,
  stat,
  swatches,
  audio,
  circle,
  clamp,
} from "../core.js";
export function mount(host) {
  const scene = createCanvas(
    host,
    "Jelly Squish. Arrow keys move the cursor. Hold Space to grab and stretch.",
    "#e9e1f3",
  );
  const { ctx, p } = scene;
  let color = "#b39bd1",
    grabbing = false,
    anchor = { x: 450, y: 300 },
    squishes = 0;
  const setStat = stat(host, "Meet your new favorite little blob.");
  const nodes = Array.from({ length: 64 }, (_, i) => {
    const a = (i / 64) * Math.PI * 2;
    return {
      a,
      x: 450 + Math.cos(a) * 150,
      y: 300 + Math.sin(a) * 135,
      vx: 0,
      vy: 0,
    };
  });
  const c = controls(host, [
    action(
      "Give it a squish",
      () => {
        nodes.forEach((n) => {
          n.vx = Math.cos(n.a) * 220;
          n.vy = -Math.sin(n.a) * 180;
        });
        squishes++;
        audio.pop(2);
        setStat(
          `${squishes} ${squishes === 1 ? "squish" : "squishes"} · Always bounces back.`,
        );
      },
      true,
    ),
  ]);
  swatches(c, (hex) => (color = hex), [
    "#b39bd1",
    "#e6a28e",
    "#8dbba8",
    "#92b5cd",
    "#e0bb75",
  ]);
  scene.down = () => {
    grabbing = true;
    anchor = { x: p.x, y: p.y };
    squishes++;
    audio.pop(1);
  };
  scene.up = () => {
    if (grabbing) {
      audio.tone(180, 0.3, "sine", 0.08);
      setStat(
        `${squishes} ${squishes === 1 ? "squish" : "squishes"} · A little softer now.`,
      );
    }
    grabbing = false;
  };
  scene.update = (dt) => {
    for (const n of nodes) {
      const breathe = scene.reduced
        ? 0
        : Math.sin(scene.time * 1.2 + n.a * 3) * 3;
      let tx = 450 + Math.cos(n.a) * (150 + breathe),
        ty = 300 + Math.sin(n.a) * (135 + breathe);
      if (grabbing) {
        const d = Math.hypot(tx - anchor.x, ty - anchor.y);
        const weight = Math.exp((-d * d) / 42000);
        tx += clamp(p.x - anchor.x, -230, 230) * weight;
        ty += clamp(p.y - anchor.y, -180, 180) * weight;
        tx += Math.cos(n.a) * 16 * weight;
        ty -= Math.sin(n.a) * 13 * weight;
      }
      n.vx += (tx - n.x) * 55 * dt;
      n.vy += (ty - n.y) * 55 * dt;
      const damp = Math.exp(-6.5 * dt);
      n.vx *= damp;
      n.vy *= damp;
      n.x += n.vx * dt;
      n.y += n.vy * dt;
    }
  };
  function path() {
    ctx.beginPath();
    const first = nodes[0],
      last = nodes.at(-1);
    ctx.moveTo((first.x + last.x) / 2, (first.y + last.y) / 2);
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i],
        next = nodes[(i + 1) % nodes.length];
      ctx.quadraticCurveTo(n.x, n.y, (n.x + next.x) / 2, (n.y + next.y) / 2);
    }
    ctx.closePath();
  }
  scene.draw = () => {
    ctx.fillStyle = "#e9e1f3";
    ctx.fillRect(0, 0, 900, 600);
    const cx = nodes.reduce((a, n) => a + n.x, 0) / nodes.length,
      cy = nodes.reduce((a, n) => a + n.y, 0) / nodes.length;
    ctx.save();
    ctx.fillStyle = "#76658b15";
    ctx.beginPath();
    ctx.ellipse(cx, 470, 139, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = "#76658b35";
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 17;
    path();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
    ctx.save();
    path();
    ctx.clip();
    const g = ctx.createLinearGradient(300, 140, 620, 470);
    g.addColorStop(0, "#ffffff77");
    g.addColorStop(0.5, "#ffffff00");
    g.addColorStop(1, "#48305f33");
    ctx.fillStyle = g;
    ctx.fillRect(150, 80, 600, 440);
    ctx.beginPath();
    ctx.ellipse(cx - 55, cy - 75, 37, 12, -0.6, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff66";
    ctx.fill();
    ctx.restore();
    const ox = clamp((p.x - cx) / 40, -7, 7),
      oy = clamp((p.y - cy) / 50, -5, 5);
    circle(ctx, cx - 29 + ox, cy + oy, 5.5, "#5c4c70");
    circle(ctx, cx + 29 + ox, cy + oy, 5.5, "#5c4c70");
    ctx.beginPath();
    ctx.arc(cx + ox, cy + 18 + oy, 10, 0.2, Math.PI - 0.2);
    ctx.strokeStyle = "#5c4c70";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.stroke();
    circle(ctx, cx - 45, cy + 16, 9, "#e09cb144");
    circle(ctx, cx + 45, cy + 16, 9, "#e09cb144");
  };
  return scene;
}
