import assert from 'node:assert/strict';
import { SOURCE_LEVEL_FOUR, SOURCE_LEVEL_FOUR_CLEAR_SEQUENCE, SOURCE_LEVEL_FOUR_OPENING_EXITS } from '../level-four.mjs';

const GRID_SIZE = 15;
const DIRECTION = {
  up: [-1, 0],
  right: [0, 1],
  down: [1, 0],
  left: [0, -1]
};
const ids = new Set();
const cellOwners = new Map();
const colorCounts = new Map();

for (const arrow of SOURCE_LEVEL_FOUR) {
  assert(!ids.has(arrow.id), `duplicate arrow id: ${arrow.id}`);
  ids.add(arrow.id);
  colorCounts.set(arrow.color, (colorCounts.get(arrow.color) || 0) + 1);
  const ownCells = new Set();
  for (const [row, col] of arrow.cells) {
    assert(Number.isInteger(row) && Number.isInteger(col), `${arrow.id} has a non-grid cell`);
    assert(row >= 0 && row < GRID_SIZE && col >= 0 && col < GRID_SIZE, `${arrow.id} leaves the 15×15 grid`);
    const cell = `${row},${col}`;
    assert(!ownCells.has(cell), `${arrow.id} crosses itself at ${cell}`);
    ownCells.add(cell);
    assert(!cellOwners.has(cell), `${arrow.id} overlaps ${cellOwners.get(cell)} at ${cell}`);
    cellOwners.set(cell, arrow.id);
  }
}

assert.equal(SOURCE_LEVEL_FOUR.length, 23, 'source frame has 23 Level 4 arrows');
assert.deepEqual([...colorCounts.entries()].sort((a, b) => a[0] - b[0]), [[0, 8], [1, 7], [2, 7], [3, 1]]);

assert.deepEqual(SOURCE_LEVEL_FOUR_CLEAR_SEQUENCE.slice(0, 5), SOURCE_LEVEL_FOUR_OPENING_EXITS, 'the full source route keeps the previously frame-confirmed opening');
assert.equal(SOURCE_LEVEL_FOUR_CLEAR_SEQUENCE.length, SOURCE_LEVEL_FOUR.length, 'source route covers every Level 4 arrow');
assert.equal(new Set(SOURCE_LEVEL_FOUR_CLEAR_SEQUENCE).size, SOURCE_LEVEL_FOUR.length, 'source route has no duplicate exits');

const sourceActive = new Set(ids);
const sourceProgressCheckpoints = [4, 9, 13, 17, 22, 26, 30, 35, 39, 43, 48, 52, 57, 61, 65, 70, 74, 78, 83, 87, 91, 96, 100];
for (const [index, id] of SOURCE_LEVEL_FOUR_CLEAR_SEQUENCE.entries()) {
  const arrow = SOURCE_LEVEL_FOUR.find((entry) => entry.id === id);
  assert(arrow && sourceActive.has(id), `unknown or repeated source exit: ${id}`);
  const [dr, dc] = DIRECTION[arrow.dir];
  const [row, col] = arrow.cells.at(-1);
  const occupied = new Set(SOURCE_LEVEL_FOUR
    .filter((other) => sourceActive.has(other.id) && other.id !== id)
    .flatMap((other) => other.cells.map(([r, c]) => `${r},${c}`)));
  for (let step = 1; step <= GRID_SIZE + 2; step += 1) {
    const nextRow = row + dr * step;
    const nextCol = col + dc * step;
    if (nextRow < 0 || nextRow >= GRID_SIZE || nextCol < 0 || nextCol >= GRID_SIZE) continue;
    assert(!occupied.has(`${nextRow},${nextCol}`), `source sequence arrow ${id} is blocked at step ${index + 1}`);
  }
  sourceActive.delete(id);
  assert.equal(Math.round(((index + 1) / SOURCE_LEVEL_FOUR.length) * 100), sourceProgressCheckpoints[index], `source HUD checkpoint after ${id}`);
}
assert.equal(sourceActive.size, 0, 'full source sequence clears the board');

const active = new Set(ids);
const clearSequence = [];
while (active.size) {
  const clearable = SOURCE_LEVEL_FOUR.find((arrow) => {
    if (!active.has(arrow.id)) return false;
    const occupied = new Set(SOURCE_LEVEL_FOUR
      .filter((other) => active.has(other.id) && other.id !== arrow.id)
      .flatMap((other) => other.cells.map(([row, col]) => `${row},${col}`)));
    const [dr, dc] = DIRECTION[arrow.dir];
    const [row, col] = arrow.cells.at(-1);
    for (let step = 1; step <= GRID_SIZE + 2; step += 1) {
      const nextRow = row + dr * step;
      const nextCol = col + dc * step;
      if (nextRow < 0 || nextRow >= GRID_SIZE || nextCol < 0 || nextCol >= GRID_SIZE) continue;
      if (occupied.has(`${nextRow},${nextCol}`)) return false;
    }
    return true;
  });
  assert(clearable, `board is stuck with ${active.size} arrows remaining`);
  active.delete(clearable.id);
  clearSequence.push(clearable.id);
}

assert.equal(Math.round((5 / SOURCE_LEVEL_FOUR.length) * 100), 22, 'five exits render as 22%');
console.log(`Level 4 data OK: ${SOURCE_LEVEL_FOUR.length} paths, colors 8/7/7/1, no overlaps, source clear sequence is playable (${SOURCE_LEVEL_FOUR_CLEAR_SEQUENCE.join(' → ')}), ${clearSequence.length}-arrow legal clear route, 22% after five exits.`);
