export const games = [
  {
    id: "bubble-pop",
    name: "Bubble Pop",
    tag: "Tactile",
    color: "#f8dcd3",
    accent: "#d87058",
    description: "A little pop. A lot of satisfaction.",
    instruction:
      "Tap a bubble, or glide across the board. Pop them all, then flip it and do it again.",
    keyboard:
      "Tab to a bubble and press Space or Enter. Use Flip board for a fresh start.",
    badge: "START HERE",
    module: "bubble",
  },
  {
    id: "water-sort",
    name: "Water Sort",
    tag: "Slow focus",
    color: "#e0eae8",
    accent: "#5c9484",
    description: "Find a little order in the color.",
    instruction:
      "Choose a tube, then another to pour. Match the top colors and sort each color into its own full tube.",
    keyboard: "Tab between tubes and press Enter. Undo is always free.",
    module: "water",
  },
  {
    id: "sand-garden",
    name: "Sand Garden",
    tag: "Creative",
    color: "#f2e4c9",
    accent: "#ab8959",
    description: "Let your thoughts fall into place.",
    instruction:
      "Hold to pour colorful sand. Build little hills, draw a wall, or let it all settle.",
    keyboard:
      "Focus the canvas. Arrow keys move the cursor; hold Space to pour or draw.",
    module: "sand",
  },
  {
    id: "jelly-squish",
    name: "Jelly Squish",
    tag: "Tactile",
    color: "#e9e1f3",
    accent: "#9580b3",
    description: "All the squish. None of the mess.",
    instruction:
      "Press, stretch, and release your little blob. It always finds its way back.",
    keyboard:
      "Focus the canvas. Arrow keys move the cursor; hold Space to grab and stretch.",
    module: "jelly",
  },
  {
    id: "tile-garden",
    name: "Tile Garden",
    tag: "Slow focus",
    color: "#e3ead3",
    accent: "#7e965b",
    description: "Small moves. Lovely little merges.",
    instruction:
      "Slide the tiles. Matching numbers grow together. Make 2048, or simply enjoy the rhythm.",
    keyboard:
      "Use arrow keys, WASD, swipe, or the on-screen direction buttons. Undo any move.",
    module: "merge",
  },
  {
    id: "fruit-slice",
    name: "Fruit Slice",
    tag: "Tactile",
    color: "#fae4c5",
    accent: "#d2994a",
    description: "A fresh slice of the good stuff.",
    instruction:
      "Swipe through the fruit for a juicy little moment. No bombs. No penalties. Just slices.",
    keyboard:
      "Focus the canvas and press Space to slice the fruit on screen, or use the Slice button.",
    module: "fruit",
  },
  {
    id: "clean-slate",
    name: "Clean Slate",
    tag: "Tactile",
    color: "#dce9f0",
    accent: "#6e9baa",
    description: "Make a little space for clarity.",
    instruction:
      "Wipe away the mist to uncover a colorful little world. Clear the canvas at your own pace.",
    keyboard:
      "Focus the canvas. Move with arrow keys; hold Space to wipe. Wipe a patch also works.",
    module: "clean",
  },
  {
    id: "domino-flow",
    name: "Domino Flow",
    tag: "Creative",
    color: "#eaded4",
    accent: "#ac8268",
    description: "Set it up. Let it all go.",
    instruction:
      "Draw a trail of dominoes, then start the ripple. Or try a ready-made spiral and watch it unfold.",
    keyboard:
      "Focus the canvas. Arrows move; Space places dominoes. Use Let it flow to topple them.",
    module: "domino",
  },
  {
    id: "ripple-pond",
    name: "Ripple Pond",
    tag: "Creative",
    color: "#d8eae1",
    accent: "#699c8b",
    description: "A quiet moment, making waves.",
    instruction:
      "Tap the water. Follow the ripples. Feed the koi and watch them wander over.",
    keyboard:
      "Focus the canvas. Arrow keys move the cursor; Space makes a ripple or drops food.",
    module: "pond",
  },
  {
    id: "soft-spin",
    name: "Soft Spin",
    tag: "Tactile",
    color: "#e2e3f1",
    accent: "#898eb0",
    description: "Give the day a different spin.",
    instruction:
      "Flick the spinner and let it drift. Try a different color, find your rhythm, and slow down.",
    keyboard:
      "Focus the canvas and press Space to spin, or use Give it a spin. Slow down gently stops it.",
    module: "spinner",
  },
];
export const icon = (name, size = 20) => {
  const paths = {
    heart:
      '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
    sound:
      '<path d="m11 5-6 4H2v6h3l6 4V5Z"/><path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
    mute: '<path d="m11 5-6 4H2v6h3l6 4V5Z"/><path d="m17 9 5 6m0-6-5 6"/>',
    shuffle:
      '<path d="M3 6h3c5 0 7 12 12 12h3M3 18h3c5 0 7-12 12-12h3"/><path d="m18 3 3 3-3 3m0 6 3 3-3 3"/>',
    play: '<path d="m8 5 11 7-11 7V5Z"/>',
    refresh:
      '<path d="M20 7v5h-5M4 17v-5h5"/><path d="M6 6a8 8 0 0 1 13 2M5 16a8 8 0 0 0 13 2"/>',
    expand: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>',
    leaf: '<path d="M20 4C8 2 2 10 6 16c6 5 14-1 14-12Z"/><path d="m4 20 10-10"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.leaf}</svg>`;
};
