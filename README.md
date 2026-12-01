# Soft Reset

**A little play. A lighter day.** Ten original, satisfying browser games with a shared, calm visual identity. No accounts, ads, paid APIs, or runtime dependencies.

**Play:** https://soft-reset-arcade.jamesbonds520.chatgpt.site  
**GitHub Pages mirror:** https://jameslovecs.github.io/soft-reset-arcade/

![Soft Reset playroom](docs/screenshots/home-desktop.png)

## The collection

| Game         | What you do                              | Included features                                                                                  |
| ------------ | ---------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Bubble Pop   | Pop a tactile silicone board             | Drag-to-pop, keyboard input, three palettes, flip/reset                                            |
| Water Sort   | Sort layered colors into full tubes      | Five verified puzzle layouts, palette cycles, worker-based hints, undo, saved progress, shape cues |
| Sand Garden  | Pour and arrange falling sand            | Cellular simulation, six colors, walls, eraser, pause, undo, PNG export                            |
| Jelly Squish | Stretch a springy little blob            | Spring/damping simulation, expressive face, five colors                                            |
| Tile Garden  | Slide and merge matching numbers         | 2048 rules, arrow keys/WASD/swipe/buttons, undo, local best and saved board                        |
| Fruit Slice  | Slice fruit as it floats through the air | Segment collision detection, particles, gentle/lively pace, no bombs or penalties                  |
| Clean Slate  | Wipe mist away from little landscapes    | Three original scenes, completion feedback, keyboard patch control                                 |
| Domino Flow  | Draw a trail and watch it fall           | Spiral and wave presets, custom trails, reset, rhythmic sound                                      |
| Ripple Pond  | Make ripples and feed the koi            | Steering fish, food seeking, lily pads, daylight/dusk                                              |
| Soft Spin    | Flick a spinner and let it coast         | Angular momentum and damping, color choices, gentle stop                                           |

The landing page also includes playable bubble art, category filters, search, favorites, random discovery, resume links, and individual game-sharing links.

## Run locally

Requires **Node.js 22 or newer**. No environment variables or secrets are needed.

```sh
git clone https://github.com/Jameslovecs/soft-reset-arcade.git
cd soft-reset-arcade
npm ci
npm run dev
```

Open http://127.0.0.1:4173. `PORT=5000 npm run dev` selects a different port. The app can run without installing dependencies; `npm ci` is needed for browser tests and development tools.

## Validate

```sh
npm run check                 # JavaScript syntax and document checks
npm test                      # 14 logic and puzzle-solvability tests
npx playwright install chromium webkit
npm run test:e2e               # Chromium desktop/mobile + WebKit mobile core flows
npm run build                 # static dist/ plus versioned offline cache
```

The browser suite covers all ten games, complete Water Sort and Clean Slate rounds, undo, saved progress, favorites/search, sound settings, and responsive overflow. It uses fresh browser profiles and does not touch a visitor's saved games. Accessibility checks use axe-core. See [QA notes](docs/QA.md) for the tested scope and limits.

To inspect the production build locally:

```sh
SERVE_DIST=1 PORT=4174 node scripts/serve.mjs
```

Offline caching activates on public hosts. For localhost testing, register `./sw.js` from the production build using your browser's developer tools. After one online visit has finished caching the assets, the entire collection can load offline. A first-ever offline visit cannot work.

## Deploy for free

`npm run build` creates a portable **static site** in `dist/`. Upload this directory to any static HTTPS host. All paths are relative, including game modules and fonts; subdirectory hosting works. No server, database, build-time credentials, or paid services are required.

### GitHub Pages

The included [Pages workflow](.github/workflows/pages.yml) builds and deploys on pushes to `main`. Syntax and logic checks run before publishing. The separate [browser checks workflow](.github/workflows/browser-checks.yml) runs the complete desktop/mobile suite on pull requests or manual dispatch, so static publishing does not depend on downloading browser runtimes. In repository **Settings → Pages → Build and deployment**, choose **GitHub Actions**. Public repository Pages hosting is free. Forks should change the social metadata, repository links, and public URLs in `index.html`, `src/app.js`, and this README.

### Sites

The deployment is also registered with Sites. `.openai/hosting.json` contains its public project identifier and `dist` output directory, **not credentials**. Future updates should reuse that project identifier. Build and package the exact pushed source commit, save the version, then deploy it with public access. Site repository write credentials are short-lived and must never be committed.

## Architecture

- `index.html` — document shell, metadata, privacy dialog, CSP.
- `src/app.js` — hash routing, discovery UI, favorites, sharing, lifecycle cleanup.
- `src/catalog.js` — the ten game definitions and control instructions.
- `src/art.js` — original SVG card illustrations; no borrowed game assets.
- `src/core.js` — canvas lifecycle, pointer/keyboard input, optional Web Audio, safe local storage.
- `src/mechanics.js` — independently tested 2048 and Water Sort rules/solver.
- `src/hint-worker.js` — computes hints off the main thread.
- `src/games/` — ten independent game modules with `mount(host)` / `destroy()`.
- `scripts/build.mjs` — dependency-free build and content-versioned offline service worker.
- `public/fonts/` — self-hosted DM Sans and Manrope, with their OFL licenses.

Canvas games use a logical 900×600 world. CSS maintains the same aspect ratio so pointer coordinates stay correct on smaller screens. Each game releases its animation loop when navigation changes, and background tabs skip simulation work. Pointer cancellation and keyboard focus loss release held input. Browser bfcache restoration remounts the current game.

## Privacy, sound, and accessibility

- No analytics, advertising, cookies, account, remote API, or tracking pixels in the application. Hosting providers may retain standard request logs.
- Favorites, sound preference, last game, two puzzle states, and the merge best score live in this browser's `localStorage`. Clearing site data erases them. Nothing syncs across devices.
- Audio is synthesized locally and starts off. A player gesture enables it. Hiding a tab stops game-driven sound generation.
- DOM games use named buttons and visible keyboard focus. Water Sort adds symbols to its colors. Every canvas game offers a keyboard route; specific instructions are beneath its play area.
- System reduced-motion preference suppresses decorative transitions and jelly idle wobble. Essential game motion remains. Canvas games are primarily visual; keyboard support does not make them equivalent to a fully nonvisual screen-reader experience.

## Research and scope

[Research notes](docs/RESEARCH.md) link the existing products used to choose the mechanics. These are original implementations inspired by established genres, not embedded commercial games or a claim to be the ten highest-ranked games worldwide.

Version 1 is immediately playable. Water Sort has five distinct layouts with palette cycling, not an infinite level generator. Sandbox scenes reset when you leave; use Sand Garden's image export to keep a creation. There is no multiplayer, cloud sync, analytics, payment flow, or account system. Those are outside this release.

## License

Original application code and illustrations: [MIT](LICENSE). Bundled fonts retain their [SIL Open Font License](public/fonts/) notices. References to other games in research are for attribution and market context only.
