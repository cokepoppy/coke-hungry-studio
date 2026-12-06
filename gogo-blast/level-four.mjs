function route(id, color, dir, waypoints) {
  const cells = [waypoints[0]];
  for (let index = 1; index < waypoints.length; index += 1) {
    const [row, col] = waypoints[index - 1];
    const [nextRow, nextCol] = waypoints[index];
    const distance = Math.abs(nextRow - row) + Math.abs(nextCol - col);
    if ((nextRow !== row && nextCol !== col) || distance === 0) {
      throw new Error('Level 4 routes must use distinct, axis-aligned waypoints.');
    }
    const stepRow = Math.sign(nextRow - row);
    const stepCol = Math.sign(nextCol - col);
    for (let step = 1; step <= distance; step += 1) {
      cells.push([row + stepRow * step, col + stepCol * step]);
    }
  }
  return { id, color, dir, cells, cleared: false };
}

// The 23 path count is visible in the colored Level 4 source frame at 31 s:
// clearing five paths produces the 22% HUD value seen again at 38 s.
// Colors: blue=0, red=1, orange=2, green=3.
export const SOURCE_LEVEL_FOUR = [
  route('l4-b1', 0, 'left', [[1, 11], [1, 13], [0, 13], [0, 12]]),
  route('l4-b2', 0, 'right', [[0, 11], [0, 10], [2, 10], [2, 14]]),
  route('l4-b3', 0, 'left', [[2, 2], [2, 6], [3, 6], [3, 1], [1, 1], [1, 7], [5, 7], [5, 3]]),
  route('l4-b4', 0, 'right', [[3, 13], [4, 13], [4, 14]]),
  route('l4-b5', 0, 'up', [[7, 14], [5, 14]]),
  route('l4-b6', 0, 'right', [[7, 6], [7, 5], [8, 5], [8, 6]]),
  route('l4-b7', 0, 'left', [[11, 0], [9, 0], [9, 1], [12, 1], [12, 0]]),
  route('l4-b8', 0, 'right', [[12, 6], [13, 6], [13, 4], [11, 4], [11, 6]]),

  route('l4-r1', 1, 'down', [[0, 1], [0, 9], [4, 9]]),
  route('l4-r2', 1, 'up', [[8, 11], [7, 11], [7, 12], [6, 12], [6, 11], [5, 11], [5, 10], [3, 10]]),
  route('l4-r3', 1, 'down', [[4, 6], [4, 2], [13, 2]]),
  route('l4-r4', 1, 'down', [[4, 8], [5, 8], [5, 9], [6, 9], [6, 10], [7, 10], [7, 9], [8, 9], [9, 9]]),
  route('l4-r5', 1, 'left', [[7, 7], [8, 7], [9, 7], [9, 6], [9, 5]]),
  route('l4-r6', 1, 'down', [[12, 11], [13, 11], [13, 10], [11, 10], [11, 12], [14, 12], [14, 9], [10, 9], [10, 13], [14, 13]]),
  route('l4-r7', 1, 'down', [[11, 14], [13, 14]]),

  route('l4-o1', 2, 'down', [[1, 8], [3, 8]]),
  route('l4-o2', 2, 'up', [[3, 11], [4, 11], [4, 12], [5, 12], [5, 13], [6, 13], [7, 13], [8, 13], [9, 13], [9, 12], [9, 11], [9, 10], [8, 10]]),
  route('l4-o3', 2, 'right', [[6, 1], [6, 0], [8, 0], [8, 1]]),
  route('l4-o4', 2, 'down', [[6, 3], [6, 8], [10, 8], [10, 3], [14, 3]]),
  route('l4-o5', 2, 'up', [[10, 14], [8, 14]]),
  route('l4-o6', 2, 'left', [[11, 8], [14, 8], [14, 4]]),
  route('l4-o7', 2, 'down', [[14, 1], [13, 1], [13, 0], [14, 0]]),

  route('l4-g1', 3, 'right', [[0, 0], [4, 0], [4, 1]])
];

// A 30 fps audit of source frames 31–38 confirms these five exits in order.
export const SOURCE_LEVEL_FOUR_OPENING_EXITS = ['l4-r7', 'l4-o7', 'l4-b7', 'l4-r3', 'l4-o4'];

// The same third-party source video shows the rest of this board clearing from
// 38–62 s. IDs were read from one-second source frames; paired exits below were
// separated with 30 fps samples where both happen between adjacent seconds.
export const SOURCE_LEVEL_FOUR_CLEAR_SEQUENCE = [
  'l4-r7', 'l4-o7', 'l4-b7', 'l4-r3', 'l4-o4',
  'l4-o6', 'l4-r6', 'l4-r4', 'l4-r5', 'l4-b8',
  'l4-r1', 'l4-o1', 'l4-b3', 'l4-b2', 'l4-b4',
  'l4-r2', 'l4-o2', 'l4-g1', 'l4-b1', 'l4-b5',
  'l4-o5', 'l4-b6', 'l4-o3'
];
