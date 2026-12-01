export function mergeLine(line) {
  const input = line.filter(Boolean),
    out = [];
  let gained = 0;
  for (let i = 0; i < input.length; i++) {
    if (input[i] === input[i + 1]) {
      const value = input[i] * 2;
      out.push(value);
      gained += value;
      i++;
    } else out.push(input[i]);
  }
  while (out.length < line.length) out.push(0);
  return { line: out, gained };
}
export function moveGrid(grid, direction) {
  const out = [...grid];
  let gained = 0;
  for (let lane = 0; lane < 4; lane++) {
    const ids = Array.from({ length: 4 }, (_, i) =>
      direction === "left"
        ? lane * 4 + i
        : direction === "right"
          ? lane * 4 + 3 - i
          : direction === "up"
            ? i * 4 + lane
            : (3 - i) * 4 + lane,
    );
    const merged = mergeLine(ids.map((i) => grid[i]));
    gained += merged.gained;
    ids.forEach((id, i) => (out[id] = merged.line[i]));
  }
  return { grid: out, gained, changed: out.some((x, i) => x !== grid[i]) };
}
export function canMove(grid) {
  return ["left", "right", "up", "down"].some((d) => moveGrid(grid, d).changed);
}
export function pour(tubes, from, to, capacity = 4) {
  if (
    from === to ||
    !tubes[from]?.length ||
    !tubes[to] ||
    tubes[to].length >= capacity
  )
    return null;
  const color = tubes[from].at(-1);
  if (tubes[to].length && tubes[to].at(-1) !== color) return null;
  const next = tubes.map((t) => [...t]);
  let count = 0;
  while (
    next[from].at(-1) === color &&
    next[from].length &&
    next[to].length < capacity
  ) {
    next[to].push(next[from].pop());
    count++;
  }
  return { tubes: next, count, color };
}
export function sorted(tubes, capacity = 4) {
  return tubes.every(
    (t) => !t.length || (t.length === capacity && t.every((v) => v === t[0])),
  );
}
// Three handcrafted, verified puzzles; later levels rotate the palette and layouts.
export const waterPuzzles = [
  [[0, 1, 0, 1], [1, 0, 1, 0], [], []],
  [[0, 1, 2, 0], [1, 2, 0, 1], [2, 0, 1, 2], [], []],
  [[0, 1, 2, 3], [3, 2, 1, 0], [1, 0, 3, 2], [2, 3, 0, 1], [], []],
  [[0, 2, 1, 3], [1, 3, 2, 0], [3, 1, 0, 2], [2, 0, 3, 1], [], []],
  [[2, 0, 3, 1], [0, 3, 1, 2], [3, 1, 2, 0], [1, 2, 0, 3], [], []],
];
export function waterHint(tubes, limit = 40000) {
  const key = (t) =>
    t
      .map((x) => x.join(","))
      .sort()
      .join("|");
  const visited = new Set([key(tubes)]),
    queue = [{ t: tubes, first: null }];
  let cursor = 0;
  while (cursor < queue.length && cursor < limit) {
    const { t, first } = queue[cursor++];
    if (sorted(t)) return first;
    for (let a = 0; a < t.length; a++) {
      if (
        !t[a].length ||
        (t[a].length === 4 && t[a].every((x) => x === t[a][0]))
      )
        continue;
      let triedEmpty = false;
      for (let b = 0; b < t.length; b++) {
        if (!t[b].length) {
          if (triedEmpty) continue;
          triedEmpty = true;
          if (t[a].every((x) => x === t[a][0])) continue;
        }
        const p = pour(t, a, b);
        if (!p) continue;
        const k = key(p.tubes);
        if (visited.has(k)) continue;
        visited.add(k);
        queue.push({ t: p.tubes, first: first || [a, b] });
      }
    }
  }
  return null;
}
export function segmentDistance(px, py, ax, ay, bx, by) {
  const dx = bx - ax,
    dy = by - ay;
  const t = Math.max(
    0,
    Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)),
  );
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}
