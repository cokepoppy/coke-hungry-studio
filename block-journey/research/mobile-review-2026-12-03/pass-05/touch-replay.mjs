import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const outputDirectory = path.dirname(fileURLToPath(import.meta.url));
const baseUrl = 'http://127.0.0.1:4174/block-journey/?fidelityReplay=1';
const debugPort = 19371;
const storageKey = 'hungry-studio-block-journey-v1';
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const targets = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
const page = targets.find((target) => target.type === 'page' && target.url.includes('/block-journey/'))
  || targets.find((target) => target.type === 'page');
if (!page) throw new Error(`No Chrome page target on CDP port ${debugPort}`);

const socket = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.onopen = resolve;
  socket.onerror = reject;
});

let requestId = 0;
const pending = new Map();
const runtimeErrors = [];
socket.onmessage = (event) => {
  const message = JSON.parse(event.data);
  if (message.method === 'Runtime.exceptionThrown') runtimeErrors.push(message.params.exceptionDetails.text);
  if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
    runtimeErrors.push(message.params.args.map((arg) => arg.value || arg.description || '').join(' '));
  }
  if (!message.id || !pending.has(message.id)) return;
  const task = pending.get(message.id);
  pending.delete(message.id);
  message.error ? task.reject(new Error(message.error.message)) : task.resolve(message.result);
};

const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++requestId;
  pending.set(id, { resolve, reject });
  socket.send(JSON.stringify({ id, method, params }));
});
const evaluate = async (expression) => {
  const response = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.exception?.description || response.exceptionDetails.text);
  return response.result.value;
};
const touch = async (type, point) => {
  const touchPoints = point ? [{ id: 1, x: point.x, y: point.y, radiusX: 2, radiusY: 2, force: 1 }] : [];
  await send('Input.dispatchTouchEvent', { type, touchPoints });
  await wait(type === 'touchMove' ? 55 : 80);
};
const tap = async (point) => {
  await touch('touchStart', point);
  await touch('touchEnd', null);
};
const screenshot = async (name) => {
  const result = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  const bytes = Buffer.from(result.data, 'base64');
  fs.writeFileSync(path.join(outputDirectory, name), bytes);
  return crypto.createHash('sha256').update(bytes).digest('hex');
};
const tapButton = async (selector) => {
  const rect = await evaluate(`document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect().toJSON()`);
  await tap({ x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 });
  return rect;
};

try {
  fs.mkdirSync(outputDirectory, { recursive: true });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  await send('Network.setBypassServiceWorker', { bypass: true });
  await send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: true,
    screenWidth: 390,
    screenHeight: 844
  });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await send('Page.navigate', { url: baseUrl });
  await wait(650);
  await evaluate('localStorage.clear(); sessionStorage.clear()');
  await send('Page.reload', { ignoreCache: true });
  await wait(650);
  await evaluate(`localStorage.setItem(${JSON.stringify(storageKey)}, ${JSON.stringify(JSON.stringify({ best: 0, journeyLevel: 1, journeyCoins: 0, music: false, sound: false, vibration: true }))})`);
  await send('Page.reload', { ignoreCache: true });
  await wait(650);

  await tapButton('#startJourneyButton');
  await wait(120);
  const hubTitle = await evaluate('document.querySelector(".journey-hub-title").textContent');
  await tapButton('#journeyLevelButton');
  await wait(180);
  const levelTwoOpening = await evaluate(`(()=>{const b=document.querySelector('#journeyBoard').getBoundingClientRect();return {level:window.__journeyModeForReview.level,board:{x:b.x,y:b.y,width:b.width,height:b.height},target:document.querySelector('#journeyTargetCount').textContent,heartCells:document.querySelectorAll('.journey-cell .journey-heart-block').length,pieces:[...document.querySelectorAll('.journey-piece-slot')].map((s)=>s.getAttribute('aria-label'))}})()`);
  const openingScreenshot = await screenshot('level2-opening-390x844.png');

  const seededState = await evaluate(`(()=>{
    const mode=window.__journeyModeForReview;
    const board=Array.from({length:8},()=>Array(8).fill(null));
    const put=(row,col,color,type=null)=>{board[row][col]=type?{color:null,heart:type==='heart',collectible:type}:{color,heart:false,collectible:null};};
    [[0,0],[2,0],[3,0],[4,0],[5,1]].forEach(([row,col])=>put(row,col,null,'heart'));
    [[0,7,'blue'],[1,0,'red'],[1,3,'blue'],[1,4,'red'],[1,6,'red'],[2,4,'yellow'],[3,1,'red'],[3,3,'blue'],[3,6,'red'],[4,1,'red'],[4,2,'red'],[5,0,'red'],[5,2,'red'],[5,3,'red'],[5,4,'red'],[5,5,'yellow'],[7,1,'red'],[7,3,'red'],[7,4,'red'],[7,6,'red'],[7,7,'red']].forEach(([row,col,color])=>put(row,col,color));
    mode.level=2;
    mode.screen.classList.remove('journey-level-three');
    mode.board=board;
    mode.goals=[{type:'heart',remaining:1}];
    mode.remaining=1;
    mode.pieces=[
      {shape:{name:'three block line',cells:[[0,0],[0,1],[0,2]]},color:'blue',heart:[0,2]},
      {shape:{name:'L block',cells:[[0,0],[1,0],[2,0],[2,1],[2,2]]},color:'red',heart:null},
      {shape:{name:'T block',cells:[[0,0],[0,1],[1,0]]},color:'red',heart:null}
    ];
    mode.locked=false;
    mode.selectedSlot=null;
    mode.updateTarget();
    mode.render();
    const b=mode.boardElement.getBoundingClientRect();
    return {target:document.querySelector('#journeyTargetCount').textContent,filled:mode.board.flat().filter(Boolean).length,board:{x:b.x,y:b.y,width:b.width,height:b.height},rows:mode.board.map((row)=>row.map((cell)=>cell?cell.collectible||cell.color:'-').join(','))};
  })()`);
  const beforeFinalMoveScreenshot = await screenshot('level2-final-column-before-touch-390x844.png');

  const cellSize = seededState.board.width / 8;
  const sourcePiece = await evaluate("document.querySelector('#journeyPieceTray .journey-piece-slot:nth-child(3) .journey-piece-cell').getBoundingClientRect().toJSON()");
  const from = { x: sourcePiece.x + sourcePiece.width / 2, y: sourcePiece.y + sourcePiece.height / 2 };
  const to = { x: seededState.board.x + cellSize / 2, y: seededState.board.y + 6.5 * cellSize };
  await touch('touchStart', from);
  await touch('touchMove', { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 });
  await touch('touchMove', to);
  await touch('touchEnd', null);
  const interactionStarted = await evaluate('performance.now()');
  const touchPlacement = { from, to, sourceBoardCell: [6, 0], sourceInference: 'The seeded board is the 92.0 s source state with the final red T placement cells (6,0), (6,1), (7,0) left open.' };

  const captures = [];
  const captureAt = async (name, targetOffsetMs) => {
    const now = await evaluate('performance.now()');
    await wait(Math.max(0, interactionStarted + targetOffsetMs - now));
    const state = await evaluate(`(()=>({offsetMs:performance.now()-${interactionStarted},target:document.querySelector('#journeyTargetCount')?.textContent||null,targetLabel:document.querySelector('#journeyGoals').getAttribute('aria-label'),flyers:document.querySelectorAll('.journey-heart-flyer').length,clearingCells:document.querySelectorAll('.journey-cell.is-clearing').length,resultHidden:document.querySelector('#journeyResultShade').hidden,resultClasses:document.querySelector('#journeyResultShade').className,introHidden:document.querySelector('#journeyWinIntro').hidden,completionHidden:document.querySelector('#journeyResultCard').hidden,confettiPieces:document.querySelectorAll('.journey-confetti-piece').length,rewardMarkHidden:document.querySelector('#journeyWinRewardMark').hidden,nextHidden:document.querySelector('#journeyClaimButton').hidden}))()`);
    const sha256 = await screenshot(name);
    const entry = { file: name, sha256, state };
    captures.push(entry);
    return entry;
  };
  await captureAt('final-column-clearing-390x844.png', 120);
  await captureAt('heart-flight-390x844.png', 850);
  await captureAt('goal-check-390x844.png', 2250);
  await captureAt('well-done-intro-390x844.png', 2750);
  await captureAt('well-done-full-390x844.png', 3100);
  await captureAt('level-flash-390x844.png', 4450);
  await captureAt('level-completed-390x844.png', 4900);
  await captureAt('level-completed-source-97-5-390x844.png', 5700);
  await captureAt('next-button-390x844.png', 7350);
  const nextButton = await tapButton('#journeyClaimButton');
  await wait(180);
  const levelThreeOpening = await evaluate(`(()=>{const b=document.querySelector('#journeyBoard').getBoundingClientRect();return {level:window.__journeyModeForReview.level,board:{x:b.x,y:b.y,width:b.width,height:b.height},goals:[...document.querySelectorAll('.journey-goal-item strong')].map((n)=>n.textContent),heartCells:document.querySelectorAll('.journey-cell .journey-heart-block').length,leafCells:document.querySelectorAll('.journey-cell .journey-leaf-block').length,pieces:[...document.querySelectorAll('.journey-piece-slot')].map((s)=>s.getAttribute('aria-label'))}})()`);
  const levelThreeScreenshot = await screenshot('level3-next-390x844.png');

  const sourceFrameLedger = JSON.parse(fs.readFileSync(path.join(outputDirectory, 'source-frame-anchors.json'), 'utf8'));

  const report = {
    runtime: {
      chrome: 'Headless Chrome 158.0.8127.91',
      userAgent: await evaluate('navigator.userAgent'),
      viewportCss: [390, 844],
      deviceScaleFactor: 1,
      maxTouchPoints: 1,
      note: 'Chromium touch emulation on macOS; this is not a physical Android Chrome device.'
    },
    sourceAnchor: {
      video: 'https://www.youtube.com/watch?v=H10hwYY9xy0',
      videoSha256: 'b5438280f1fbb9400510ecbcc8c56b459527cb4e4fc30ba40af57f4c9e9bbc45',
      frameSize: [720, 1280],
      boardAtSourceFrame64: { x: 69, y: 339, width: 582, height: 582 },
      sourceFrames: sourceFrameLedger.frames,
      note: 'The final-column replay seeds the source-informed 92.0 s board immediately before the last red T placement; it is not a complete replay of all preceding moves.'
    },
    journeyHubTitle: hubTitle,
    levelTwoOpening,
    seededState,
    touchPlacement,
    captures,
    nextButton,
    levelThreeOpening,
    screenshots: {
      levelTwoOpening: { file: 'level2-opening-390x844.png', sha256: openingScreenshot },
      beforeFinalMove: { file: 'level2-final-column-before-touch-390x844.png', sha256: beforeFinalMoveScreenshot },
      captures,
      levelThree: { file: 'level3-next-390x844.png', sha256: levelThreeScreenshot }
    },
    runtimeErrors
  };
  fs.writeFileSync(path.join(outputDirectory, 'touch-replay.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report, null, 2));
} finally {
  socket.close();
}
