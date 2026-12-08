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
  sourceArrow('l5-coral-east-up', 1, 'up', 12, 28, [231, 98]),
  sourceArrow('l5-green-east-right', 3, 'right', 12, 30, [250, 97]),
  sourceArrow('l5-blue-upper-east-right', 0, 'right', 10, 22, [185, 90])
];

// Direct evidence: the 71.000 s frame reads 0%; at 71.300 s it reads 2% and
// shows a blue downward exit trail. A red upward trail and 4% appear at 78.000 s
// after 2% at 77.700 s; the green right-facing L route departs by 78.300 s at 6%.
// At 79.300 s the blue upper horizontal arrow is still visible at 6%; by 79.400 s
// its head has advanced right and progress reads 8%.
export const SOURCE_LEVEL_FIVE_CLEAR_SEQUENCE = [
  'l5-blue-southeast-down',
  'l5-coral-east-up',
  'l5-green-east-right',
  'l5-blue-upper-east-right'
];

// A 50-arrow total is inferred from the observed 2% then 4% increments. The
// source frames do not expose an explicit arrow count or a complete data list.
export const SOURCE_LEVEL_FIVE_INFERRED_TOTAL = 50;

// Source-frame-derived removal centerlines in image-local pixels. These cover
// the complete visible one-cell/L-shaped routes for the three observed exits,
// rather than erasing only their arrowheads.
export const SOURCE_LEVEL_FIVE_ERASE_ROUTES = [
  { id: 'l5-blue-southeast-down', width: 9, points: [[204, 184], [204, 201], [213, 201], [213, 232], [220, 232], [220, 249]] },
  { id: 'l5-coral-east-up', width: 11, points: [[231, 112], [231, 98]] },
  { id: 'l5-green-east-right', width: 8, hitWidth: 11, points: [[238, 105], [238, 97], [250, 97]] },
  { id: 'l5-blue-upper-east-right', width: 7, hitWidth: 14, points: [[3, 90], [185, 90]] }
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
    },
    {
      id: 'l5-green-east-right', color: 'green', dir: 'right',
      sourceHeadPixel: { x: 266, y: 303 }, gridCenter: { row: 12, col: 30 },
      before: { seconds: 78.2, pts: 1201152, progress: '4%', sha256: '0767aaa403157541611126db5ba9fbf9a4ee019f43e8b24af39b7e21f078fe9c' },
      after: { seconds: 78.3, pts: 1202688, progress: '6%', sha256: 'b0c4dc6f1fd5dc7bf42cebf1fd07378db23bf6d15dd8d73129901d38eedbd48d' }
    },
    {
      id: 'l5-blue-upper-east-right', color: 'blue', dir: 'right',
      sourceHeadPixel: { x: 201, y: 294 },
      sourceCenterlineInBoardImage: [[3, 90], [185, 90]],
      before: { seconds: 79.3, pts: 1218048, progress: '6%', sha256: 'e098ac8b3d5a313177fff112d1d47586a07e55dcde1511c9a5d9bcd8b08b2434' },
      after: { seconds: 79.4, pts: 1219584, progress: '8%', sha256: 'f7aca95bb6b63537d4a6bdf5f9d7d9301b671e5405eb93c293c9c1b2aff9503d' }
    }
  ],
  inferred: { totalArrowCount: 50, basis: 'Observed progress changes by 2 percentage points per clear at 71.3 s, 78.0 s, and 78.3 s; exact total is not shown.' },
  limits: [
    'Static board image shows the full initial 0% maze, but the remaining visible arrow routes are not yet transcribed into collision geometry.',
    'Only the first three source-timed legal exits are represented as gameplay data.',
    'The app tap event cannot be recovered from the edited third-party video; before/after frames bound the exit.'
  ]
};
