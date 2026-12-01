import {
  createCanvas,
  controls,
  action,
  stat,
  audio,
  circle,
  rand,
  clamp,
} from "../core.js";
export function mount(host) {
  const scene = createCanvas(
    host,
    "Ripple Pond. Tap or press Space to ripple the water. Try Feed the koi.",
    "#dcece2",
  );
  const { ctx, p } = scene;
  let ripples = [],
    food = [],
    mode = "ripple",
    night = false,
    count = 0,
    last = 0;
  const fish = Array.from({ length: 7 }, (_, i) => ({
    x: rand(150, 750),
    y: rand(160, 460),
    angle: rand(0, Math.PI * 2),
    speed: rand(15, 28),
    size: rand(0.65, 1),
    color: ["#d68e6e", "#e0b779", "#a0b5a2"][i % 3],
    seed: i,
  }));
  const setStat = stat(host, "A small pond. A slower kind of moment.");
  const ripple = action(
      "Make ripples",
      () => {
        mode = "ripple";
        buttons();
      },
      true,
    ),
    feed = action("Feed the koi", () => {
      mode = "food";
      buttons();
    }),
    light = action("Dusk", () => {
      night = !night;
      light.textContent = night ? "Daylight" : "Dusk";
    });
  controls(host, [ripple, feed, light]);
  function buttons() {
    ripple.classList.toggle("active", mode === "ripple");
    feed.classList.toggle("active", mode === "food");
    setStat(
      mode === "food"
        ? "Tap the water to leave a little something for the koi."
        : "A small pond. A slower kind of moment.",
    );
  }
  function interact() {
    if (scene.time - last < 0.12 && last) return;
    last = scene.time;
    ripples.push({ x: p.x, y: p.y, life: 1, r: 3 });
    if (ripples.length > 24) ripples.shift();
    if (mode === "food") {
      food.push({ x: p.x, y: p.y, life: 14 });
      if (food.length > 24) food.shift();
    } else {
      count++;
      setStat(
        `${count} ${count === 1 ? "ripple" : "ripples"} · Let the moment spread out.`,
      );
    }
    audio.tone(400 + Math.random() * 170, 0.4, "sine", 0.035);
  }
  scene.down = interact;
  scene.move = () => {
    if (p.down) interact();
  };
  scene.update = (dt) => {
    for (const r of ripples) {
      r.life -= dt * 0.25;
      r.r += dt * 38;
    }
    ripples = ripples.filter((r) => r.life > 0);
    food = food.filter((f) => (f.life -= dt) > 0);
    for (const f of fish) {
      let target = food.reduce(
        (a, b) =>
          !a ||
          Math.hypot(b.x - f.x, b.y - f.y) < Math.hypot(a.x - f.x, a.y - f.y)
            ? b
            : a,
        null,
      );
      let wanted = f.angle + Math.sin(scene.time * 0.3 + f.seed) * 0.015;
      if (target) {
        wanted = Math.atan2(target.y - f.y, target.x - f.x);
        if (Math.hypot(target.x - f.x, target.y - f.y) < 18) {
          food.splice(food.indexOf(target), 1);
          ripples.push({ x: f.x, y: f.y, life: 0.6, r: 4 });
        }
      } else if (f.x < 80 || f.x > 820 || f.y < 80 || f.y > 520)
        wanted = Math.atan2(300 - f.y, 450 - f.x);
      const diff = Math.atan2(
        Math.sin(wanted - f.angle),
        Math.cos(wanted - f.angle),
      );
      f.angle += clamp(diff, -1.8 * dt, 1.8 * dt);
      f.x += Math.cos(f.angle) * f.speed * (target ? 2.6 : 1) * dt;
      f.y += Math.sin(f.angle) * f.speed * (target ? 2.6 : 1) * dt;
    }
  };
  scene.draw = () => {
    ctx.fillStyle = night ? "#294f4e" : "#d7e9dd";
    ctx.fillRect(0, 0, 900, 600);
    ctx.strokeStyle = night ? "#426564" : "#c0dccc";
    ctx.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.ellipse(450, 300, 160 + i * 70, 75 + i * 40, -0.15, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (const f of fish) {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.angle);
      ctx.scale(f.size, f.size);
      ctx.shadowColor = night ? "#102f2d55" : "#42665322";
      ctx.shadowBlur = 9;
      ctx.shadowOffsetY = 10;
      const wiggle = Math.sin(scene.time * 4 + f.seed) * 9;
      ctx.beginPath();
      ctx.moveTo(-23, 0);
      ctx.quadraticCurveTo(-52, -25 + wiggle, -56, -15 + wiggle);
      ctx.quadraticCurveTo(-43, wiggle, -56, 15 + wiggle);
      ctx.quadraticCurveTo(-48, 25 + wiggle, -23, 0);
      ctx.fillStyle = "#eee9d6bb";
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, 0, 35, 14, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#f7efd8";
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.save();
      ctx.clip();
      circle(ctx, 9, -3, 13, f.color);
      circle(ctx, -17, 3, 10, f.color);
      ctx.restore();
      ctx.fillStyle = "#e4ddc5aa";
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.quadraticCurveTo(-10, -34, -18, -24);
      ctx.lineTo(-14, -6);
      ctx.fill();
      circle(ctx, 25, -5, 2, "#405a4e");
      ctx.restore();
    }
    for (const f of food) circle(ctx, f.x, f.y, 3.5, "#bd9671");
    for (const r of ripples) {
      ctx.strokeStyle = night
        ? `rgba(186,218,201,${r.life * 0.35})`
        : `rgba(100,154,129,${r.life * 0.45})`;
      ctx.lineWidth = 1.8;
      for (let j = 0; j < 3; j++) {
        ctx.beginPath();
        ctx.ellipse(
          r.x,
          r.y,
          r.r + j * 13,
          (r.r + j * 13) * 0.7,
          0,
          0,
          Math.PI * 2,
        );
        ctx.stroke();
      }
    }
    for (const [x, y, r, rotation] of [
      [95, 104, 45, 0.3],
      [148, 77, 28, -0.3],
      [780, 490, 48, 1],
      [730, 530, 29, -1],
    ]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, 0.25, Math.PI * 2 - 0.2);
      ctx.closePath();
      ctx.fillStyle = night ? "#517968" : "#86ae8e";
      ctx.fill();
      ctx.strokeStyle = night ? "#648774" : "#709c79";
      ctx.lineWidth = 1.5;
      for (let i = 1; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(i) * r * 0.8, Math.sin(i) * r * 0.8);
        ctx.stroke();
      }
      ctx.restore();
    }
    circle(ctx, 118, 92, 9, night ? "#bfa2a5" : "#e6b1b7");
    circle(ctx, 118, 92, 4, "#e6d19b");
  };
  return scene;
}
