import test from "node:test";
import assert from "node:assert/strict";
import {
  mergeLine,
  moveGrid,
  canMove,
  pour,
  sorted,
  waterPuzzles,
  waterHint,
  segmentDistance,
} from "../src/mechanics.js";
import { games } from "../src/catalog.js";
test("a tile merges once per move, including chains and gaps", () => {
  assert.deepEqual(mergeLine([2, 2, 2, 2]), { line: [4, 4, 0, 0], gained: 8 });
  assert.deepEqual(mergeLine([2, 0, 2, 4]), { line: [4, 4, 0, 0], gained: 4 });
  assert.deepEqual(mergeLine([4, 4, 8, 0]), { line: [8, 8, 0, 0], gained: 8 });
});
test("all four directions produce the correct board", () => {
  const g = [2, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 2];
  assert.deepEqual(
    moveGrid(g, "left").grid,
    [4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0],
  );
  assert.deepEqual(
    moveGrid(g, "right").grid,
    [0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4],
  );
  assert.deepEqual(
    moveGrid(g, "up").grid,
    [4, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  );
  assert.deepEqual(
    moveGrid(g, "down").grid,
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 4],
  );
  assert.equal(moveGrid(Array(16).fill(0), "left").changed, false);
});
test("merge preserves tile sum and does not mutate its input", () => {
  for (let n = 0; n < 200; n++) {
    const grid = Array.from(
      { length: 16 },
      () => [0, 2, 4, 8, 16][Math.floor(Math.random() * 5)],
    );
    const before = [...grid];
    for (const d of ["left", "right", "up", "down"]) {
      const r = moveGrid(grid, d);
      assert.equal(
        r.grid.reduce((a, b) => a + b, 0),
        grid.reduce((a, b) => a + b, 0),
      );
      assert.equal(r.grid.length, 16);
    }
    assert.deepEqual(grid, before);
  }
});
test("blocked boards end gracefully, but matching neighbors remain playable", () => {
  assert.equal(
    canMove([2, 4, 2, 4, 4, 2, 4, 2, 2, 4, 2, 4, 4, 2, 4, 2]),
    false,
  );
  assert.equal(canMove([2, 2, 2, 4, 4, 2, 4, 2, 2, 4, 2, 4, 4, 2, 4, 2]), true);
});
test("pour transfers contiguous matching layers up to capacity without mutation", () => {
  const input = [[0, 1, 1], [1, 1, 1], []];
  assert.deepEqual(pour(input, 0, 1), {
    tubes: [[0, 1], [1, 1, 1, 1], []],
    count: 1,
    color: 1,
  });
  assert.deepEqual(input, [[0, 1, 1], [1, 1, 1], []]);
  assert.deepEqual(pour(input, 0, 2), {
    tubes: [[0], [1, 1, 1], [1, 1]],
    count: 2,
    color: 1,
  });
});
test("invalid pours are rejected", () => {
  const input = [[0], [1], [1, 1, 1, 1], []];
  for (const [a, b] of [
    [0, 0],
    [0, 1],
    [1, 2],
    [3, 0],
    [-1, 0],
    [0, 8],
  ])
    assert.equal(pour(input, a, b), null);
});
test("water completion requires full uniform tubes, not partial colors", () => {
  assert.equal(sorted([[0, 0, 0, 0], [1, 1, 1, 1], []]), true);
  assert.equal(sorted([[0], [0, 0, 0], [1, 1, 1, 1], []]), false);
  assert.equal(sorted(waterPuzzles[0]), false);
});
for (const [i, puzzle] of waterPuzzles.entries())
  test(
    `water layout ${i + 1} is solvable with the shipped hint engine`,
    { timeout: 20000 },
    () => {
      let state = puzzle.map((t) => [...t]),
        steps = 0;
      const counts = state.flat().sort();
      while (!sorted(state) && steps < 60) {
        const hint = waterHint(state);
        assert.ok(hint, `No solution found at step ${steps}`);
        const result = pour(state, ...hint);
        assert.ok(result);
        state = result.tubes;
        assert.deepEqual(state.flat().sort(), counts);
        steps++;
      }
      assert.ok(sorted(state));
    },
  );
test("fast swipes intersect fruit between pointer samples", () => {
  assert.equal(segmentDistance(50, 50, 0, 50, 100, 50), 0);
  assert.equal(segmentDistance(50, 75, 0, 50, 100, 50), 25);
  assert.equal(segmentDistance(50, 50, 50, 50, 50, 50), 0);
});
test("catalog has exactly ten distinct complete playrooms", () => {
  assert.equal(games.length, 10);
  assert.equal(new Set(games.map((g) => g.id)).size, 10);
  for (const g of games) {
    assert.ok(
      g.name && g.description && g.instruction && g.keyboard && g.module,
    );
    assert.match(g.id, /^[a-z]+(-[a-z]+)*$/);
  }
});
