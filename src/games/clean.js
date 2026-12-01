import {
  createCanvas,
  controls,
  action,
  stat,
  audio,
  circle,
  roundRect,
  toast,
} from "../core.js";
export function mount(host) {
  const scene = createCanvas(
    host,
    "Clean Slate. Drag to wipe the mist. Arrow keys and Space also work.",
    "#dce9ee",
  );
  const { ctx, p } = scene;
  const mist = document.createElement("canvas");
  mist.width = 900;
  mist.height = 600;
  const m = mist.getContext("2d");
  let covered = new Uint8Array(90 * 60),
    percent = 0,
    complete = false,
    world = 0,
    lastSound = 0;
  const setStat = stat(
    host,
    "0% clear · A little clarity, one swipe at a time.",
  );
  const next = action(
    "Next view",
    () => {
      world = (world + 1) % 3;
      reset();
    },
    true,
  );
  next.disabled = true;
  controls(host, [
    action("Wipe a patch", () => {
      let target = covered.findIndex((x) => x === 1);
      if (target < 0) return;
      const x = Math.floor((target % 90) / 10) * 100 + 50,
        y = Math.floor(Math.floor(target / 90) / 10) * 100 + 50;
      wipe(x, y, x, y, 76);
    }),
    action("Mist it over", reset),
    next,
  ]);
  function reset() {
    covered.fill(1);
    percent = 0;
    complete = false;
    next.disabled = true;
    m.globalCompositeOperation = "source-over";
    const g = m.createLinearGradient(0, 0, 900, 600);
    g.addColorStop(0, "#aabfc5");
    g.addColorStop(1, "#7d9aa7");
    m.fillStyle = g;
    m.fillRect(0, 0, 900, 600);
    m.fillStyle = "#ffffff18";
    for (let i = 0; i < 400; i++)
      circle(m, (i * 157) % 900, (i * 113) % 600, 1.5 + (i % 3), "#ffffff19");
    m.fillStyle = "#eef5f4";
    m.textAlign = "center";
    m.font = '500 23px "DM Sans",sans-serif';
    m.fillText("A little clarity is hiding here.", 450, 282);
    m.font = '15px "DM Sans",sans-serif';
    m.fillText("Wipe the mist away.", 450, 316);
    setStat("0% clear · A little clarity, one swipe at a time.");
  }
  function wipe(x, y, ox = x, oy = y, r = 45) {
    if (complete) return;
    const length = Math.hypot(x - ox, y - oy),
      steps = Math.max(1, Math.ceil(length / 12));
    m.globalCompositeOperation = "destination-out";
    m.lineCap = "round";
    m.lineWidth = r * 2;
    m.beginPath();
    m.moveTo(ox, oy);
    m.lineTo(x + 0.01, y + 0.01);
    m.stroke();
    for (let i = 0; i <= steps; i++) {
      const cx = ox + ((x - ox) * i) / steps,
        cy = oy + ((y - oy) * i) / steps;
      for (
        let yy = Math.max(0, Math.floor((cy - r) / 10));
        yy < Math.min(60, Math.ceil((cy + r) / 10));
        yy++
      )
        for (
          let xx = Math.max(0, Math.floor((cx - r) / 10));
          xx < Math.min(90, Math.ceil((cx + r) / 10));
          xx++
        ) {
          if (Math.hypot(xx * 10 + 5 - cx, yy * 10 + 5 - cy) < r)
            covered[yy * 90 + xx] = 0;
        }
    }
    percent = Math.round(
      (1 - covered.reduce((a, b) => a + b, 0) / covered.length) * 100,
    );
    if (percent >= 97) {
      percent = 100;
      complete = true;
      m.clearRect(0, 0, 900, 600);
      next.disabled = false;
      audio.chime(5);
      toast("A clean slate. A fresh perspective.");
    }
    setStat(
      complete
        ? "100% clear · Look at the room you made."
        : `${percent}% clear · A little clarity, one swipe at a time.`,
    );
    if (scene.time - lastSound > 0.15) {
      audio.noise(0.14, 0.025);
      lastSound = scene.time;
    }
  }
  scene.down = () => wipe(p.x, p.y);
  scene.move = () => {
    if (p.down) wipe(p.x, p.y, p.oldX, p.oldY);
  };
  scene.update = () => {
    if (p.down) wipe(p.x, p.y);
  };
  scene.draw = () => {
    const skies = ["#dcebcf", "#e8dbe4", "#cae3e8"];
    ctx.fillStyle = skies[world];
    ctx.fillRect(0, 0, 900, 600);
    circle(ctx, 670, 155, 69, ["#efd58c", "#efd2aa", "#ffdda0"][world]);
    ctx.fillStyle = "#ffffff80";
    for (const [x, y] of [
      [190, 145],
      [470, 95],
    ]) {
      ctx.beginPath();
      ctx.ellipse(x, y, 70, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      circle(ctx, x - 18, y - 9, 19, "#ffffff80");
      circle(ctx, x + 12, y - 11, 24, "#ffffff80");
    }
    const hills = [
      ["#a6bd8c", "#739b79", "#537d68"],
      ["#bfadc1", "#9b8ea8", "#7b728c"],
      ["#a7cabd", "#82b4aa", "#5d9d99"],
    ][world];
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = hills[i];
      ctx.beginPath();
      ctx.moveTo(0, 340 + i * 75);
      ctx.bezierCurveTo(
        180,
        170 + i * 115,
        260,
        480 - i * 30,
        490,
        320 + i * 90,
      );
      ctx.bezierCurveTo(
        700,
        220 + i * 105,
        800,
        360 + i * 70,
        900,
        300 + i * 80,
      );
      ctx.lineTo(900, 600);
      ctx.lineTo(0, 600);
      ctx.fill();
    }
    for (let i = 0; i < 26; i++) {
      const x = 40 + ((i * 137) % 830),
        y = 475 + ((i * 31) % 115);
      ctx.strokeStyle = "#d8e0b1";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y + 11);
      ctx.lineTo(x, y);
      ctx.stroke();
      for (let k = 0; k < 5; k++)
        circle(
          ctx,
          x + Math.cos(k * 1.256) * 4,
          y + Math.sin(k * 1.256) * 4,
          3.5,
          "#fff3d7",
        );
      circle(ctx, x, y, 2.5, "#e1bb69");
    }
    ctx.drawImage(mist, 0, 0);
    if (!complete) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 45, 0, Math.PI * 2);
      ctx.strokeStyle = "#ffffff75";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  };
  reset();
  return scene;
}
