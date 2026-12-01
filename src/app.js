import { games, icon } from "./catalog.js";
import { artwork } from "./art.js";
import { $, el, read, save, audio, toast } from "./core.js";
const main = $("#main");
$(".skip-link").addEventListener("click", (event) => {
  event.preventDefault();
  main.focus();
  main.scrollIntoView({ block: "start" });
});
let favoriteIds = read("favorites", []);
if (!Array.isArray(favoriteIds)) favoriteIds = [];
let favorites = new Set(
  favoriteIds.filter((id) => games.some((g) => g.id === id)),
);
let filter = "All games",
  query = "",
  current = null,
  routeVersion = 0,
  heroTimer = null;
function updateSound() {
  const b = $("#sound-toggle");
  b.innerHTML = `${icon(audio.enabled ? "sound" : "mute", 17)}<span class="sound-label">Sound ${audio.enabled ? "on" : "off"}</span>`;
  b.setAttribute("aria-label", `Turn sound ${audio.enabled ? "off" : "on"}`);
  b.setAttribute("aria-pressed", String(audio.enabled));
}
$("#sound-toggle").addEventListener("click", () => {
  audio.toggle();
  updateSound();
});
updateSound();
function updateFavorites() {
  save("favorites", [...favorites]);
  $("#favorites-count").textContent = favorites.size;
  document.querySelectorAll("[data-favorite]").forEach((b) => {
    const g = games.find((g) => g.id === b.dataset.favorite);
    b.setAttribute("aria-pressed", String(favorites.has(g.id)));
    b.setAttribute(
      "aria-label",
      `${favorites.has(g.id) ? "Remove" : "Add"} ${g.name} ${favorites.has(g.id) ? "from" : "to"} favorites`,
    );
  });
}
function favoriteButton(game) {
  const b = el("button", {
    class: "favorite-button",
    "data-favorite": game.id,
    "aria-pressed": String(favorites.has(game.id)),
    "aria-label": `${favorites.has(game.id) ? "Remove" : "Add"} ${game.name} ${favorites.has(game.id) ? "from" : "to"} favorites`,
    onclick: () => {
      if (favorites.has(game.id)) favorites.delete(game.id);
      else favorites.add(game.id);
      updateFavorites();
      if (
        filter === "Favorites" &&
        !document.body.classList.contains("playing")
      )
        renderCards();
    },
  });
  b.innerHTML = icon("heart");
  return b;
}
function randomGame() {
  const available = games.filter((g) => !location.hash.endsWith(g.id));
  location.hash = `play/${available[Math.floor(Math.random() * available.length)].id}`;
}
$("#favorites-nav").addEventListener("click", () => {
  filter = "Favorites";
  query = "";
  if (location.hash === "#games") {
    renderHome();
    $("#games")?.scrollIntoView({ behavior: "smooth" });
  } else location.hash = "games";
});
const dialog = $("#about-dialog");
$("#about-button").addEventListener("click", () => dialog.showModal());
$(".dialog-close").addEventListener("click", () => dialog.close());
$(".dialog-done").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (e) => {
  if (e.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      dialog.close();
  }
});
function renderHome() {
  document.body.classList.remove("playing");
  document.title = "Soft Reset — A little play. A lighter day.";
  main.innerHTML = `<div class="home"><section class="hero" aria-labelledby="hero-title"><div class="hero-copy"><div class="eyebrow">${icon("leaf", 16)} YOUR LITTLE CORNER OF CALM</div><h1 id="hero-title">A little play.<br>A <em>lighter day.</em></h1><p>Quiet your mind. Keep your hands happy.<br>A collection of tiny, satisfying games for a well-deserved pause.</p><div class="hero-actions"><a class="button primary" href="#games">Find your happy place ${icon("play", 16)}</a><button class="button secondary" id="surprise">${icon("shuffle", 16)} Surprise me</button></div><div class="hero-notes"><span>${icon("check")} Free to play</span><span>${icon("check")} No signups</span><span>${icon("check")} No rush</span></div></div><div class="hero-art"><div class="hero-sticker">${icon("leaf", 14)} A little less scroll. A little more soul.</div><span class="little-spark spark-one" aria-hidden="true">✳</span><span class="little-spark spark-two" aria-hidden="true">✧</span><div class="hero-bubbles" aria-label="Try popping these bubbles"></div><div class="hero-caption"><span>Go on. Give it a little pop.</span>Yes, you can play with this one.</div></div></section><div class="benefit-strip"><span>${icon("play")} Open. Play. Exhale.</span><span>${icon("sound")} Sound on, world off</span><span>${icon("leaf")} Made for your own pace</span><span>${icon("heart")} No ads. Just good feelings.</span></div><section class="collection" id="games" aria-labelledby="collection-title"><div class="collection-top"><div><h2 id="collection-title">What feels good today?</h2><p>Pick a little escape. Stay as long as you like.</p></div><span class="collection-count">10 little ways to unwind</span></div><div id="resume"></div><div class="collection-tools"><div class="filters" aria-label="Filter games"></div><label class="search">${icon("search", 17)}<input type="search" placeholder="Find your kind of calm" aria-label="Search games" maxlength="80"></label></div><div class="games-grid" id="games-grid"></div></section><aside class="pause-banner"><div class="pause-banner-left"><span class="flower" aria-hidden="true">✳</span><div><h3>You don’t have to be productive here.</h3><p>No high-pressure timers. No daily streaks. Just a little room to breathe.</p></div></div><button class="button" id="pause-surprise">Find me something lovely ${icon("shuffle", 15)}</button></aside></div>`;
  const hero = $(".hero-bubbles");
  let popped = 0;
  for (let i = 0; i < 16; i++) {
    const b = el("button", {
      class: "hero-bubble",
      "aria-label": `Try bubble ${i + 1}`,
      "aria-pressed": "false",
      onclick: () => {
        if (b.classList.contains("popped")) return;
        b.classList.add("popped");
        b.setAttribute("aria-pressed", "true");
        popped++;
        audio.pop(i % 5);
        if (popped === 16) {
          toast("A little better already. Find your next happy place below.");
          clearTimeout(heroTimer);
          heroTimer = setTimeout(() => {
            hero.querySelectorAll("button").forEach((b) => {
              b.classList.remove("popped");
              b.setAttribute("aria-pressed", "false");
            });
            popped = 0;
          }, 1700);
        }
      },
    });
    hero.append(b);
  }
  $("#surprise").onclick = randomGame;
  $("#pause-surprise").onclick = randomGame;
  const last = games.find((g) => g.id === read("last-game", ""));
  if (last) {
    const n = $("#resume");
    n.className = "resume-note";
    n.innerHTML = `${icon("clock", 15)} A little more ${last.name}?`;
    n.append(
      el("button", {
        text: "Pick up where you left off",
        onclick: () => (location.hash = `play/${last.id}`),
      }),
    );
  }
  const input = $(".search input");
  input.value = query;
  input.oninput = () => {
    query = input.value;
    renderCards();
  };
  renderFilters();
  renderCards();
  updateFavorites();
}
function renderFilters() {
  const n = $(".filters");
  n.replaceChildren();
  for (const f of [
    "All games",
    "Tactile",
    "Creative",
    "Slow focus",
    ...(filter === "Favorites" ? ["Favorites"] : []),
  ])
    n.append(
      el("button", {
        class: `filter ${filter === f ? "active" : ""}`,
        "aria-pressed": String(filter === f),
        text: f,
        onclick: () => {
          filter = f;
          renderFilters();
          renderCards();
        },
      }),
    );
}
function renderCards() {
  const container = $("#games-grid");
  if (!container) return;
  container.replaceChildren();
  const visible = games.filter(
    (g) =>
      (filter === "All games" ||
        filter === g.tag ||
        (filter === "Favorites" && favorites.has(g.id))) &&
      `${g.name} ${g.description} ${g.tag}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  $(".collection-count").textContent =
    filter === "All games" && !query
      ? "10 little ways to unwind"
      : `${visible.length} ${visible.length === 1 ? "little escape" : "little escapes"}`;
  for (const game of visible) {
    const card = el("article", {
        class: "game-card",
        style: `--card-color:${game.color}`,
      }),
      art = el("a", {
        class: "card-art",
        href: `#play/${game.id}`,
        "aria-label": `Play ${game.name}`,
      });
    art.innerHTML =
      artwork(game.id, game.color) +
      `<span class="card-play">${icon("play")}</span>`;
    card.append(
      art,
      favoriteButton(game),
      el("a", {
        class: "card-title",
        href: `#play/${game.id}`,
        text: game.name,
      }),
      el("p", { class: "card-description", text: game.description }),
      el("span", { class: "card-tag", text: game.tag }),
    );
    container.append(card);
  }
  if (!visible.length) {
    const n = el("div", { class: "empty-state" });
    n.append(
      el("h3", {
        text:
          filter === "Favorites" && !query
            ? "Keep a little calm close."
            : "A different kind of calm?",
      }),
      el("p", {
        text:
          filter === "Favorites" && !query
            ? "Tap the heart on a game to save it here."
            : "Try another search, or explore all ten games.",
      }),
      el("button", {
        class: "button primary",
        text: "Explore all games",
        onclick: () => {
          filter = "All games";
          query = "";
          $(".search input").value = "";
          renderFilters();
          renderCards();
        },
      }),
    );
    container.append(n);
  }
}
async function route() {
  const token = ++routeVersion;
  current?.destroy?.();
  current = null;
  clearTimeout(heroTimer);
  if (document.fullscreenElement)
    await document.exitFullscreen().catch(() => {});
  const match = location.hash.match(/^#play\/([a-z-]+)$/),
    game = games.find((g) => g.id === match?.[1]);
  if (!game) {
    renderHome();
    if (location.hash === "#games")
      requestAnimationFrame(() => $("#games")?.scrollIntoView());
    else window.scrollTo(0, 0);
    return;
  }
  save("last-game", game.id);
  document.body.classList.add("playing");
  document.title = `${game.name} — Soft Reset`;
  main.innerHTML = `<section class="playroom"><div class="playroom-top"><a class="back-link" href="#games">${icon("close", 16)} Back to the playroom</a><div class="playroom-tools"></div></div><div class="playroom-heading"><h1 tabindex="-1">${game.name}</h1><p>${game.instruction}</p></div><div class="game-host" style="--game-bg:${game.color}"><div class="game-loading">Making a little room for you…</div></div><div class="game-bottom"><p>${icon("leaf", 14)} No rush. This moment is yours.</p><button id="next-game"></button></div><details class="keyboard-help"><summary>How to play with a keyboard</summary><p>${game.keyboard}</p></details></section>`;
  const host = $(".game-host"),
    tools = $(".playroom-tools");
  tools.append(favoriteButton(game));
  const share = el("button", {
    class: "game-action",
    text: "Share",
    "aria-label": `Share ${game.name}`,
    onclick: async () => {
      try {
        await navigator.clipboard.writeText(location.href);
        toast("Game link copied. Share a little calm.");
      } catch {
        toast("Copy the link from your browser’s address bar to share.");
      }
    },
  });
  tools.append(share);
  if (host.requestFullscreen) {
    const full = el("button", {
      class: "icon-button",
      "aria-label": "Enter fullscreen",
      onclick: () =>
        host
          .requestFullscreen()
          .catch(() =>
            toast("Fullscreen isn’t available here. You can keep playing."),
          ),
    });
    full.innerHTML = icon("expand", 17);
    tools.append(full);
  }
  const next = games[(games.indexOf(game) + 1) % games.length];
  $("#next-game").textContent = `Try ${next.name}`;
  $("#next-game").onclick = () => (location.hash = `play/${next.id}`);
  window.scrollTo(0, 0);
  try {
    const mod = await import(`./games/${game.module}.js`);
    if (token !== routeVersion) return;
    host.replaceChildren();
    current = mod.mount(host);
    const exit = el("button", {
      class: "game-action fullscreen-exit",
      text: "Exit fullscreen",
      onclick: () => document.exitFullscreen().catch(() => {}),
    });
    host.append(exit);
    $(".playroom-heading h1").focus({ preventScroll: true });
  } catch (e) {
    if (token !== routeVersion) return;
    host.replaceChildren(
      el("div", {
        class: "empty-state",
        text: "This playroom couldn’t load. Please refresh and try again.",
      }),
    );
    console.error(e);
  }
  updateFavorites();
}
window.addEventListener("hashchange", route);
window.addEventListener("pagehide", () => current?.destroy?.());
window.addEventListener("pageshow", (e) => {
  if (e.persisted) route();
});
route();
updateFavorites();
if (
  "serviceWorker" in navigator &&
  !["localhost", "127.0.0.1"].includes(location.hostname)
)
  navigator.serviceWorker.register("./sw.js").catch(() => {});
