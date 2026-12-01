export const $ = (s, root = document) => root.querySelector(s);
export const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
export const rand = (min, max) => min + Math.random() * (max - min);
export const pick = (xs) => xs[Math.floor(Math.random() * xs.length)];
export const palette = [
  "#ef866f",
  "#efbf60",
  "#8abfa0",
  "#82b5cf",
  "#aa9acb",
  "#d68ca9",
];
export function read(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(`soft-reset:${key}`));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}
export function save(key, value) {
  try {
    localStorage.setItem(`soft-reset:${key}`, JSON.stringify(value));
  } catch {}
}
export function el(tag, attrs = {}, children = []) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "text") n.textContent = v;
    else if (k === "class") n.className = v;
    else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v);
  }
  for (const c of children) n.append(c);
  return n;
}
export function action(label, fn, primary = false) {
  return el("button", {
    class: `game-action${primary ? " active" : ""}`,
    text: label,
    onclick: fn,
  });
}
export function controls(host, items) {
  const n = el("div", { class: "game-controls" });
  n.append(...items);
  host.append(n);
  return n;
}
export function stat(host, initial = "") {
  const n = el("div", {
    class: "game-stat",
    role: "status",
    "aria-live": "polite",
    text: initial,
  });
  host.append(n);
  let last = "";
  return (text) => {
    if (text !== last) {
      n.textContent = text;
      last = text;
    }
  };
}
export function toast(message) {
  const n = $("#toast");
  n.textContent = message;
  n.classList.add("visible");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => n.classList.remove("visible"), 2800);
}
export function swatches(host, fn, colors = palette) {
  const group = el("div", {
    class: "swatches",
    "aria-label": "Choose a color",
  });
  colors.forEach((color, i) => {
    const b = el("button", {
      class: `swatch ${i === 0 ? "selected" : ""}`,
      style: `--swatch:${color}`,
      "aria-label": `Color ${i + 1}`,
      "aria-pressed": String(i === 0),
      onclick: () => {
        group.querySelectorAll("button").forEach((x) => {
          x.classList.remove("selected");
          x.setAttribute("aria-pressed", "false");
        });
        b.classList.add("selected");
        b.setAttribute("aria-pressed", "true");
        fn(color, i);
      },
    });
    group.append(b);
  });
  host.append(group);
  return group;
}
export const audio = {
  enabled: read("sound", false) === true,
  ctx: null,
  unlock() {
    if (!this.enabled) return;
    try {
      this.ctx ||= new (window.AudioContext || window.webkitAudioContext)();
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
    } catch {}
  },
  tone(f = 440, length = 0.15, type = "sine", volume = 0.12) {
    if (!this.enabled) return;
    this.unlock();
    const c = this.ctx;
    if (!c) return;
    const o = c.createOscillator(),
      g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, c.currentTime);
    o.frequency.exponentialRampToValueAtTime(
      Math.max(30, f * 0.65),
      c.currentTime + length,
    );
    g.gain.setValueAtTime(volume, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + length);
    o.connect(g).connect(c.destination);
    o.start();
    o.stop(c.currentTime + length);
  },
  pop(i = 0) {
    this.tone(170 + i * 22, 0.1, "sine", 0.2);
  },
  chime(i = 0) {
    this.tone(
      [392, 440, 523.25, 587.33, 659.25, 783.99][i % 6],
      0.45,
      "sine",
      0.09,
    );
  },
  noise(length = 0.12, volume = 0.06) {
    if (!this.enabled) return;
    this.unlock();
    const c = this.ctx;
    if (!c) return;
    const buffer = c.createBuffer(
      1,
      Math.ceil(c.sampleRate * length),
      c.sampleRate,
    );
    const d = buffer.getChannelData(0);
    for (let i = 0; i < d.length; i++)
      d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = c.createBufferSource(),
      g = c.createGain(),
      f = c.createBiquadFilter();
    s.buffer = buffer;
    f.type = "lowpass";
    f.frequency.value = 1800;
    g.gain.value = volume;
    s.connect(f).connect(g).connect(c.destination);
    s.start();
  },
  toggle() {
    this.enabled = !this.enabled;
    save("sound", this.enabled);
    if (this.enabled) {
      this.unlock();
      this.chime();
    }
    return this.enabled;
  },
};
export function roundRect(ctx, x, y, w, h, r, fill, stroke) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}
export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}
export function createCanvas(host, label, background = "#eef3ec") {
  const wrap = el("div", {
    class: "canvas-wrap",
    style: `background:${background}`,
  });
  const canvas = el("canvas", {
    width: "900",
    height: "600",
    tabindex: "0",
    "aria-label": label,
    role: "application",
  });
  wrap.append(canvas);
  host.append(wrap);
  const ctx = canvas.getContext("2d");
  const p = { x: 450, y: 300, down: false, oldX: 450, oldY: 300 };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scene = {
    canvas,
    ctx,
    p,
    width: 900,
    height: 600,
    time: 0,
    reduced,
    update: () => {},
    draw: () => {},
    down: () => {},
    move: () => {},
    up: () => {},
    key: null,
  };
  let raf,
    last = performance.now(),
    active = true,
    keyboard = false;
  const at = (e) => {
    const r = canvas.getBoundingClientRect();
    p.oldX = p.x;
    p.oldY = p.y;
    p.x = clamp(((e.clientX - r.left) / r.width) * 900, 0, 900);
    p.y = clamp(((e.clientY - r.top) / r.height) * 600, 0, 600);
  };
  canvas.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    canvas.focus({ preventScroll: true });
    canvas.setPointerCapture(e.pointerId);
    keyboard = false;
    at(e);
    p.oldX = p.x;
    p.oldY = p.y;
    p.down = true;
    audio.unlock();
    scene.down(p);
  });
  canvas.addEventListener("pointermove", (e) => {
    at(e);
    scene.move(p);
  });
  const up = (e) => {
    if (!p.down) return;
    if (e?.clientX !== undefined) at(e);
    p.down = false;
    scene.up(p);
  };
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("lostpointercapture", up);
  canvas.addEventListener("blur", () => {
    up();
    keyboard = false;
  });
  canvas.addEventListener("keydown", (e) => {
    if (scene.key?.(e) === true) {
      e.preventDefault();
      return;
    }
    if (
      ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)
    ) {
      e.preventDefault();
      keyboard = true;
      p.oldX = p.x;
      p.oldY = p.y;
      if (e.key === " ") {
        if (!p.down) {
          p.down = true;
          scene.down(p);
        }
      } else {
        p.x = clamp(
          p.x + (e.key === "ArrowLeft" ? -24 : e.key === "ArrowRight" ? 24 : 0),
          0,
          900,
        );
        p.y = clamp(
          p.y + (e.key === "ArrowUp" ? -24 : e.key === "ArrowDown" ? 24 : 0),
          0,
          600,
        );
        scene.move(p);
      }
    }
  });
  canvas.addEventListener("keyup", (e) => {
    if (e.key === " ") {
      e.preventDefault();
      up();
    }
  });
  function frame(now) {
    if (!active) return;
    const dt = Math.min((now - last) / 1000, 0.035);
    last = now;
    if (!document.hidden) {
      scene.time += dt;
      scene.update(dt);
      ctx.clearRect(0, 0, 900, 600);
      scene.draw(ctx);
      if (keyboard) {
        ctx.save();
        ctx.strokeStyle = "#243c35";
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
  return Object.assign(scene, {
    destroy() {
      active = false;
      cancelAnimationFrame(raf);
    },
  });
}
export function burst(list, x, y, color, n = 12) {
  for (let i = 0; i < n; i++)
    list.push({
      x,
      y,
      vx: rand(-100, 100),
      vy: rand(-170, -40),
      life: 1,
      r: rand(3, 7),
      color,
    });
  if (list.length > 500) list.splice(0, list.length - 500);
}
export function particles(ctx, list, dt) {
  for (let i = list.length - 1; i >= 0; i--) {
    const p = list[i];
    p.life -= dt * 1.3;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 180 * dt;
    if (p.life <= 0) {
      list.splice(i, 1);
      continue;
    }
    ctx.globalAlpha = p.life;
    circle(ctx, p.x, p.y, p.r * p.life, p.color);
  }
  ctx.globalAlpha = 1;
}
export function downloadCanvas(canvas, name) {
  const a = el("a", {
    download: `soft-reset-${name}.png`,
    href: canvas.toDataURL("image/png"),
  });
  a.click();
  toast("Your little creation is ready to save.");
}
