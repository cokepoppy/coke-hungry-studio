// Pass 10 transcribes the unoccluded Level 5 board at source PTS 1029120.
// The image is retained as the static maze layer; only source-visible exits
// with before/after progress evidence are wired as playable arrow objects.
const sourceArrow = (id, color, dir, row, col, headPixel) => ({
  id,
  color,
  dir,
  cells: [[row, col]],
  headPixel,
  cleared: false
});

export const SOURCE_LEVEL_FIVE = [
  sourceArrow('l5-blue-southeast-down', 0, 'down', 30, 26, [219, 249]),
  sourceArrow('l5-coral-east-up', 1, 'up', 12, 28, [231, 98])
];

// Direct evidence: the 71.000 s frame reads 0%; at 71.300 s it reads 2% and
// shows a blue downward exit trail. A second red upward trail and 4% are
// visible at 78.000 s after 2% is still visible at 77.700 s.
export const SOURCE_LEVEL_FIVE_CLEAR_SEQUENCE = [
  'l5-blue-southeast-down',
  'l5-coral-east-up'
];

// A 50-arrow total is inferred from the observed 2% then 4% increments. The
// source frames do not expose an explicit arrow count or a complete data list.
export const SOURCE_LEVEL_FIVE_INFERRED_TOTAL = 50;

// Source-frame-derived removal centerlines in image-local pixels. These cover
// the complete visible one-cell/L-shaped routes for the two observed exits,
// rather than erasing only their arrowheads.
export const SOURCE_LEVEL_FIVE_ERASE_ROUTES = [
  { id: 'l5-blue-southeast-down', width: 9, points: [[204, 184], [204, 201], [213, 201], [213, 232], [220, 232], [220, 249]] },
  { id: 'l5-coral-east-up', width: 11, points: [[231, 112], [231, 98]] }
];

export const SOURCE_LEVEL_FIVE_BOARD = {
  sourceFrame: { seconds: 67, pts: 1029120, sha256: '81e8dc9c05c750ac31c25fbbdd779ff522319344cc240359a349c5533b022ce0' },
  sourceRect: { x: 16, y: 206, width: 257, height: 257 },
  imageFile: './assets/level-five-source-board.png',
  imageSize: { width: 257, height: 257 },
  viewBox: { width: 284, height: 284 },
  imageOffset: { x: 12.5, y: 12.5 },
  grid: { columns: 32, rows: 32, pitchX: 256 / 31, pitchY: 254 / 31 },
  directMoveEvidence: [
    {
      id: 'l5-blue-southeast-down', color: 'blue', dir: 'down',
      sourceHeadPixel: { x: 235, y: 455 }, gridCenter: { row: 30, col: 26.5 },
      before: { seconds: 71, pts: 1090560, progress: '0%' },
      after: { seconds: 71.3, pts: 1095168, progress: '2%', sha256: 'e9b6d28c4292271f6cbca143b5704a42a3619d0ae80eb53457db0ba945bc0383' }
    },
    {
      id: 'l5-coral-east-up', color: 'coral', dir: 'up',
      sourceHeadPixel: { x: 247, y: 304 }, gridCenter: { row: 12, col: 28 },
      before: { seconds: 77.7, pts: 1193472, progress: '2%' },
      after: { seconds: 78, pts: 1198080, progress: '4%', sha256: '22640565d55466f2d67f9ef79d08dab43b1047a1d0ad107449fc421df8822b2d' }
    }
  ],
  inferred: { totalArrowCount: 50, basis: 'Observed progress changes by 2 percentage points per clear at 71.3 s and 78.0 s; exact total is not shown.' },
  limits: [
    'Static board image shows the full initial 0% maze, but the remaining visible arrow routes are not yet transcribed into collision geometry.',
    'Only the first two source-timed legal exits are represented as gameplay data.',
    'The app tap event cannot be recovered from the edited third-party video; before/after frames bound the exit.'
  ]
};
