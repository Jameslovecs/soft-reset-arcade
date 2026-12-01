# Release QA

Validated on December 1, 2026.

## Automated checks

- **14/14 logic tests passed:** merge behavior in all directions, no double-merges, conservation of tile values, immutable moves, full-board detection, legal/illegal pours, completion criteria, all five Water Sort puzzles solved by the shipped hint engine, segment hit-testing, and ten complete catalog entries.
- **86 browser checks passed; 1 intentionally skipped:** Chromium at a 1440×1000 desktop viewport, Chromium with a Pixel 7 profile, and WebKit with an iPhone 13 profile. The sole skip is the touch-only test on the desktop profile.
- **15 axe checks passed** as part of the browser total: home, Bubble Pop, Water Sort, Tile Garden, and Ripple Pond on all three profiles, using WCAG 2 A/AA and 2.1 AA tags. Automated checks do not establish full accessibility compliance.
- JavaScript syntax checks and the production build passed.
- Offline test: after an initial online cache fill, all ten playrooms and the Water Sort hint worker loaded and worked with the browser context offline.

## Core flows exercised

- Open every game from a direct URL, verify no horizontal overflow, return to the collection, and remove the old canvas.
- Pop every bubble, flip the board, and use keyboard activation.
- Follow a hint, undo a pour, solve a full Water Sort level, advance, and restore after reload.
- Pour sand, undo, clear; squish jelly and change colors.
- Move merge tiles, undo to the exact previous board, and restore after reload.
- Slice fruit and reset the basket; clear a whole Clean Slate view and start the next.
- Complete a domino chain, reset it, and start a custom trail.
- Make pond ripples, switch to feeding, and change daylight.
- Spin and slow the spinner.
- Filter/search, add/remove favorites, reload saved preferences, toggle sound, open/close privacy information, and use the skip link without leaving a game.
- Actual touch events in both mobile browser profiles for popping, sand, and pond interactions.

## Visual review

Desktop and mobile screenshots are in [screenshots/](screenshots/). The homepage and individual playrooms were also inspected in the in-app browser. Fixes made during QA included variable-font loading, text contrast, canvas aspect-ratio/pointer alignment, grid semantics, skip-link navigation, and more useful keyboard wipe patches.

## Limits

- Browser device profiles are emulation, not tests on physical Android or iOS hardware. Actual mobile Safari audio/fullscreen behavior can vary; fullscreen is offered only when the API exists, and failures fall back to normal play.
- Canvas experiences are visual. Keyboard controls are provided, but the games are not fully playable through screen-reader narration alone.
- Essential game animation remains with reduced motion; decorative transitions and idle jelly wobble are suppressed.
- Offline use needs one successful online asset-cache fill. Private browsing/storage policies can prevent persistence; storage failures are handled without blocking play.
- Water Sort has five distinct base puzzles with palette cycling. Sandbox scenes do not persist between playrooms. Local puzzle progress does not sync across devices.
