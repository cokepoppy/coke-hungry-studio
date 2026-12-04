import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const outputDirectory = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(outputDirectory, '../../../..');
const appRoot = path.join(repoRoot, 'block-journey');
const baseUrl = 'http://127.0.0.1:4175/block-journey/?fidelityReplay=1';
const debugPort = 19375;
const storageKey = 'hungry-studio-block-journey-v1';
const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'block-journey-pass06-'));
const prefix = process.env.BJ_PASS06_PREFIX || 'baseline';
const expectSourceHand = process.env.BJ_PASS06_EXPECT_SOURCE_HAND === '1';
const useServiceWorker = process.env.BJ_PASS06_USE_SERVICE_WORKER === '1';
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mime = { '.css': 'text/css; charset=utf-8', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2' };

const server = http.createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, baseUrl).pathname);
  const relativePath = pathname.replace(/^\/block-journey\/?/, '');
  const filePath = path.resolve(appRoot, relativePath || 'index.html');
  if (!filePath.startsWith(appRoot + path.sep) && filePath !== path.join(appRoot, 'index.html')) {
    response.writeHead(403).end('Forbidden');
    return;
  }
  fs.readFile(filePath, (error, content) => {
    if (error) {
      response.writeHead(404).end('Not found');
      return;
    }
    if (path.basename(filePath) === 'journey.js' && process.env.BJ_PASS06_JOURNEY_PATH) content = fs.readFileSync(process.env.BJ_PASS06_JOURNEY_PATH);
    response.writeHead(200, { 'Content-Type': mime[path.extname(filePath)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    response.end(content);
  });
});

let chrome;
let socket;
let requestId = 0;
let targetId;
const pending = new Map();
const runtimeErrors = [];
const touchTrace = [];
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++requestId;
  pending.set(id, { resolve, reject });
  socket.send(JSON.stringify({ id, method, params }));
});
const evaluate = async (expression) => {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  return result.result.value;
};
const waitForTarget = async () => {
  for (let attempt = 0; attempt < 120; attempt += 1) {
    try {
      const targets = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
      const target = targets.find((item) => item.id === targetId);
      if (target?.webSocketDebuggerUrl) return target.webSocketDebuggerUrl;
    } catch {}
    await wait(100);
  }
  throw new Error('Timed out waiting for Chrome DevTools target');
};
const touch = async (type, point) => {
  const touchPoints = point ? [{ id: 1, x: point.x, y: point.y, radiusX: 2, radiusY: 2, force: 1 }] : [];
  await send('Input.dispatchTouchEvent', { type, touchPoints });
  await wait(type === 'touchMove' ? 50 : 65);
};
const tap = async (selector) => {
  const rect = await evaluate(`document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect().toJSON()`);
  const point = { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  await touch('touchStart', point);
  await touch('touchEnd', null);
  await wait(120);
  return point;
};
const screenshot = async (filename) => {
  const result = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  const bytes = Buffer.from(result.data, 'base64');
  fs.writeFileSync(path.join(outputDirectory, filename), bytes);
  return crypto.createHash('sha256').update(bytes).digest('hex');
};
const readState = () => evaluate(`(()=>{
  const mode=window.__journeyModeForReview;
  const rect=mode.boardElement.getBoundingClientRect();
  const piece=({shape,color,heart,collectible})=>({name:shape.name,cells:shape.cells,color,heart:heart||null,collectible:collectible||null});
  return {
    level:mode.level,
    boardRect:{x:rect.x,y:rect.y,width:rect.width,height:rect.height},
    goals:mode.goals.map(({type,remaining})=>({type,remaining})),
    board:mode.board.map(row=>row.map(cell=>cell?{color:cell.color,collectible:cell.collectible||null}:null)),
    pieces:mode.pieces.map(item=>item?piece(item):null),
    filledCells:mode.board.flat().filter(Boolean).length,
    pointerTrace:window.__bjPass06PointerTrace
  };
})()`);
const drop = async (slotIndex, row, col, boardRect) => {
  const firstCell = await evaluate(`document.querySelector('#journeyPieceTray .journey-piece-slot:nth-child(${slotIndex + 1}) .journey-piece-cell').getBoundingClientRect().toJSON()`);
  const cellSize = boardRect.width / 8;
  const from = { x: firstCell.x + firstCell.width / 2, y: firstCell.y + firstCell.height / 2 };
  const to = { x: boardRect.x + (col + .5) * cellSize, y: boardRect.y + (row + .5) * cellSize };
  await touch('touchStart', from);
  await touch('touchMove', { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 });
  await touch('touchMove', to);
  await touch('touchEnd', null);
  await wait(145);
  return { slot: slotIndex, from, to, row, col };
};

try {
  await fs.promises.mkdir(outputDirectory, { recursive: true });
  await new Promise((resolve) => server.listen(4175, '127.0.0.1', resolve));
  chrome = spawn(chromePath, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--remote-allow-origins=*', `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profilePath}`, 'about:blank'], { stdio: 'ignore' });
  for (let attempt = 0; attempt < 120 && !targetId; attempt += 1) {
    try {
      targetId = (await (await fetch(`http://127.0.0.1:${debugPort}/json/new?about:blank`, { method: 'PUT' })).json()).id;
    } catch { await wait(100); }
  }
  if (!targetId) throw new Error('Timed out creating Chrome page');
  socket = new WebSocket(await waitForTarget());
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  socket.onmessage = (event) => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.exceptionThrown') runtimeErrors.push(message.params.exceptionDetails.text);
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') runtimeErrors.push(message.params.args.map((arg) => arg.value || arg.description || '').join(' '));
    if (!message.id || !pending.has(message.id)) return;
    const task = pending.get(message.id);
    pending.delete(message.id);
    message.error ? task.reject(new Error(message.error.message)) : task.resolve(message.result);
  };
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  if (!useServiceWorker) await send('Network.setBypassServiceWorker', { bypass: true });
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true, screenWidth: 390, screenHeight: 844 });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await send('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36', platform: 'Android' });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: 'Math.random=()=>0.25;' });
  await send('Page.navigate', { url: baseUrl });
  await wait(650);
  await evaluate('localStorage.clear();sessionStorage.clear()');
  await send('Page.reload', { ignoreCache: true });
  await wait(650);
  await evaluate(`localStorage.setItem(${JSON.stringify(storageKey)}, ${JSON.stringify(JSON.stringify({ best: 0, journeyLevel: 2, journeyCoins: 0, music: false, sound: false, vibration: false }))})`);
  await send('Page.reload', { ignoreCache: true });
  await wait(650);
  await evaluate(`window.__bjPass06PointerTrace=[];for(const type of ['pointerdown','pointermove','pointerup','pointercancel'])window.addEventListener(type,event=>window.__bjPass06PointerTrace.push({type,pointerType:event.pointerType,x:+event.clientX.toFixed(2),y:+event.clientY.toFixed(2)}),true)`);

  await tap('#startJourneyButton');
  await tap('#journeyLevelButton');
  await wait(180);
  const opening = await readState();
  const openingScreenshot = await screenshot(`${prefix}-level3-opening-390x844.png`);
  if (opening.level !== 3 || opening.goals.map((goal) => goal.remaining).join('/') !== '28/27') throw new Error(`Unexpected Level 3 opening: ${JSON.stringify(opening)}`);

  const moves = [];
  moves.push(await drop(1, 3, 4, opening.boardRect));
  const afterBlueRectangle = await readState();
  const firstPlacementScreenshot = await screenshot(`${prefix}-level3-after-blue-rectangle-390x844.png`);
  moves.push(await drop(2, 6, 4, opening.boardRect));
  const afterMarkedLine = await readState();
  const secondPlacementScreenshot = await screenshot(`${prefix}-level3-after-heart-line-390x844.png`);
  moves.push(await drop(0, 6, 3, opening.boardRect));
  const afterOpeningHand = await readState();
  await wait(220);
  const afterOpeningHandScreenshot = await screenshot(`${prefix}-level3-after-opening-hand-390x844.png`);

  const expectedBoard = Array.from({ length: 8 }, () => Array(8).fill(null));
  [[3, 1, 'heart'], [3, 6, 'heart'], [7, 2, 'leaf'], [7, 5, 'leaf']].forEach(([r, c, collectible]) => { expectedBoard[r][c] = { color: null, collectible }; });
  for (let r = 3; r <= 5; r += 1) for (let c = 4; c <= 5; c += 1) expectedBoard[r][c] = { color: 'blue', collectible: null };
  expectedBoard[6][4] = { color: 'blue', collectible: 'heart' };
  for (let c = 5; c <= 7; c += 1) expectedBoard[6][c] = { color: 'blue', collectible: null };
  expectedBoard[6][3] = { color: 'red', collectible: null };
  expectedBoard[7][3] = { color: 'red', collectible: null };
  const boardMatchesSource = JSON.stringify(afterOpeningHand.board) === JSON.stringify(expectedBoard);
  const sourceHand = [
    { name: 'diagonal pair', cells: [[0, 0], [1, 1]], color: 'yellow', heart: null, collectible: null },
    { name: 'L block', cells: [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]], color: 'blue', heart: null, collectible: { cell: [0, 0], type: 'leaf' } },
    { name: 'vertical four', cells: [[0, 0], [1, 0], [2, 0], [3, 0]], color: 'red', heart: null, collectible: null }
  ];
  const handMatchesSource = JSON.stringify(afterOpeningHand.pieces) === JSON.stringify(sourceHand);
  if (!boardMatchesSource) throw new Error(`The placed board differs from the source state: ${JSON.stringify(afterOpeningHand.board)}`);
  if (expectSourceHand && !handMatchesSource) throw new Error(`The next hand differs from the source frame: ${JSON.stringify(afterOpeningHand.pieces)}`);
  let workerState = await evaluate(`(async()=>({controller:Boolean(navigator.serviceWorker?.controller),controllerScriptURL:navigator.serviceWorker?.controller?.scriptURL||null,registrations:(await navigator.serviceWorker?.getRegistrations()||[]).map(r=>({scope:r.scope,activeState:r.active?.state||null,waitingState:r.waiting?.state||null,installingState:r.installing?.state||null})),cacheNames:await caches.keys()}))()`);
  for (let attempt = 0; useServiceWorker && !workerState.controller && attempt < 2; attempt += 1) {
    await send('Page.reload', { ignoreCache: true });
    await wait(500);
    workerState = await evaluate(`(async()=>({controller:Boolean(navigator.serviceWorker?.controller),controllerScriptURL:navigator.serviceWorker?.controller?.scriptURL||null,registrations:(await navigator.serviceWorker?.getRegistrations()||[]).map(r=>({scope:r.scope,activeState:r.active?.state||null,waitingState:r.waiting?.state||null,installingState:r.installing?.state||null})),cacheNames:await caches.keys()}))()`);
  }
  if (useServiceWorker && !workerState.cacheNames.includes('block-journey-shell-v24')) throw new Error(`The v24 service-worker cache was not installed: ${JSON.stringify(workerState)}`);

  const report = {
    capturedAt: new Date().toISOString(),
    prefix,
    runtime: { browser: (await send('Browser.getVersion')).product, userAgent: await evaluate('navigator.userAgent'), viewportCssPx: [390, 844], deviceScaleFactor: 1, touchEmulation: true, physicalAndroidChrome: false, serviceWorkerBypassed: !useServiceWorker, deterministicRandom: 'Math.random returns 0.25 for reproducible baseline; source RNG is unknown.' },
    serviceWorker: workerState,
    source: { video: 'https://www.youtube.com/watch?v=H10hwYY9xy0', videoSha256: 'b5438280f1fbb9400510ecbcc8c56b459527cb4e4fc30ba40af57f4c9e9bbc45', sourceFrameLedger: 'source-level3-continuation-frames.json', sourceObservation: 'The video shows the initial Level 3 hand placed in this order: blue 2x3 at row 3 col 4; marked blue four-line at row 6 col 4; red vertical pair at row 6 col 3. After those three placements, the next tray is a yellow diagonal pair, a blue L with a leaf at its first cell, and a red vertical four.' },
    opening: { ...opening, screenshot: { file: `${prefix}-level3-opening-390x844.png`, sha256: openingScreenshot } },
    moves,
    afterBlueRectangle: { ...afterBlueRectangle, screenshot: { file: `${prefix}-level3-after-blue-rectangle-390x844.png`, sha256: firstPlacementScreenshot } },
    afterMarkedLine: { ...afterMarkedLine, screenshot: { file: `${prefix}-level3-after-heart-line-390x844.png`, sha256: secondPlacementScreenshot } },
    afterOpeningHand: { ...afterOpeningHand, boardMatchesSource, handMatchesSource, expectedSourceHand: sourceHand, screenshot: { file: `${prefix}-level3-after-opening-hand-390x844.png`, sha256: afterOpeningHandScreenshot } },
    runtimeErrors
  };
  fs.writeFileSync(path.join(outputDirectory, `${prefix}-touch-replay.json`), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify({ prefix, opening: { level: opening.level, goals: opening.goals, filledCells: opening.filledCells }, moves, afterOpeningHand: { filledCells: afterOpeningHand.filledCells, goals: afterOpeningHand.goals, pieces: afterOpeningHand.pieces, boardMatchesSource, handMatchesSource }, runtimeErrors }, null, 2));
} finally {
  if (socket) socket.close();
  if (chrome) chrome.kill('SIGKILL');
  await new Promise((resolve) => server.close(resolve));
  await wait(250);
  try { fs.rmSync(profilePath, { recursive: true, force: true, maxRetries: 8, retryDelay: 150 }); } catch {}
}
