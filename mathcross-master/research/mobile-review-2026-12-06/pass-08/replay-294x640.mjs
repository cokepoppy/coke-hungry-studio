import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const outDir = dirname(fileURLToPath(import.meta.url));
const cdpPort = Number(process.env.MATHCROSS_CDP_PORT || 19254);
const baseUrl = process.env.MATHCROSS_BASE_URL || 'http://127.0.0.1:4248/mathcross-master/';
const targetResponse = await fetch(`http://127.0.0.1:${cdpPort}/json/new?${encodeURIComponent(baseUrl)}`, { method: 'PUT' });
if (!targetResponse.ok) throw new Error(`Could not create Chrome page (${targetResponse.status})`);
const target = await targetResponse.json();
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener('open', resolve, { once: true });
  socket.addEventListener('error', reject, { once: true });
});

let commandId = 0;
const pending = new Map();
const runtimeErrors = [];
socket.addEventListener('message', (event) => {
  const message = JSON.parse(String(event.data));
  if (message.method === 'Runtime.exceptionThrown') runtimeErrors.push(message.params.exceptionDetails.text);
  if (message.id && pending.has(message.id)) {
    const { resolve, reject, timer } = pending.get(message.id);
    clearTimeout(timer);
    pending.delete(message.id);
    if (message.error) reject(new Error(message.error.message));
    else resolve(message.result || {});
  }
});

function send(method, params = {}) {
  const id = ++commandId;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error(`Timed out waiting for ${method}`));
    }, 15000);
    pending.set(id, { resolve, reject, timer });
    socket.send(JSON.stringify({ id, method, params }));
  });
}

async function evaluate(expression) {
  const response = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.text);
  return response.result?.value;
}

async function waitFor(expression, timeoutMs = 10000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (await evaluate(expression)) return;
    await new Promise((resolve) => setTimeout(resolve, 80));
  }
  throw new Error(`Timed out waiting for ${expression}`);
}

async function capture(file) {
  const result = await send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: false });
  const png = Buffer.from(result.data, 'base64');
  await writeFile(join(outDir, file), png);
  return { file, sha256: createHash('sha256').update(png).digest('hex') };
}

function contact(point) { return { ...point, id: 1, radiusX: 2, radiusY: 2, force: 1 }; }
async function touch(type, point) {
  await send('Input.dispatchTouchEvent', { type, touchPoints: point ? [contact(point)] : [] });
}

await send('Page.enable');
await send('Runtime.enable');
await send('Network.enable');
await send('Network.setBypassServiceWorker', { bypass: true });
await send('Emulation.setDeviceMetricsOverride', { width: 294, height: 640, deviceScaleFactor: 1, mobile: true, screenWidth: 294, screenHeight: 640 });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
await send('Page.navigate', { url: baseUrl });
await waitFor("document.readyState==='complete'&&document.querySelector('#newGameButton')");
await evaluate("localStorage.setItem('mathcross-master-progress-v1',JSON.stringify({level:10,coins:1900,flowers:0,difficulty:'Easy',mode:'level',tutorialSeen:true,musicEnabled:false,effectsEnabled:false,vibrationEnabled:false}))");
await send('Page.reload', { ignoreCache: true });
await waitFor("document.readyState==='complete'&&document.querySelector('#newGameButton')");
await evaluate("document.querySelector('#newGameButton').click()");
await waitFor("!document.querySelector('#gameScreen').hidden&&document.querySelectorAll('#numberTray .number-tile').length===7");
await new Promise((resolve) => setTimeout(resolve, 150));

const inspect = async () => evaluate(`(() => {
  const box=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}};
  const cells=[...document.querySelectorAll('#puzzleBoard .math-cell')].map(e=>({text:e.textContent.trim(),variable:e.dataset.variable||null,blank:e.classList.contains('is-blank'),filled:e.classList.contains('is-filled'),dragTarget:e.classList.contains('is-drag-target'),...box(e)}));
  const tiles=[...document.querySelectorAll('#numberTray .number-tile')].map(e=>({id:e.dataset.tileId,value:e.textContent.trim(),...box(e)}));
  return{viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio,touch:navigator.maxTouchPoints},gameTitle:document.querySelector('#gameTitle').textContent,board:box(document.querySelector('#puzzleBoard')),tray:box(document.querySelector('#numberTray')),trayRows:[...new Set(tiles.map(t=>Math.round(t.y)))],cells,tiles,header:box(document.querySelector('.game-header')),hearts:box(document.querySelector('.game-hearts')),coin:box(document.querySelector('.game-coin-counter'))};
})()`);

const before = await inspect();
const opening = await capture('level-10-opening-294x640.png');
const tile = before.tiles.find((entry) => entry.value === '2') || before.tiles[0];
const boardCenter = { x: before.board.x + before.board.width / 2, y: before.board.y + before.board.height / 2 };
const targetCell = before.cells.filter((entry) => entry.blank && !entry.filled)
  .sort((left, right) => Math.hypot(left.x + left.width / 2 - boardCenter.x, left.y + left.height / 2 - boardCenter.y)
    - Math.hypot(right.x + right.width / 2 - boardCenter.x, right.y + right.height / 2 - boardCenter.y))[0];
if (!tile || !targetCell) throw new Error('Level 10 did not render a movable tile and blank target');
const from = { x: tile.x + tile.width / 2, y: tile.y + tile.height / 2 };
const to = { x: targetCell.x + targetCell.width / 2, y: targetCell.y + targetCell.height / 2 };
await touch('touchStart', from);
for (let step = 1; step <= 6; step += 1) {
  const progress = step / 6;
  await touch('touchMove', { x: from.x + (to.x - from.x) * progress, y: from.y + (to.y - from.y) * progress });
  await new Promise((resolve) => setTimeout(resolve, 25));
}
await waitFor(`document.querySelector('.math-cell[data-variable="${targetCell.variable}"]').classList.contains('is-drag-target')`);
const midDrag = await capture('level-10-drag-target-294x640.png');
const midDragState = await evaluate(`(() => {const c=document.querySelector('.math-cell[data-variable="${targetCell.variable}"]');return{targetClass:c.className,floating:document.querySelector('#floatingNumber').textContent,visible:document.querySelector('#floatingNumber').classList.contains('is-visible'),tileValue:${JSON.stringify(tile.value)}}})()`);
await touch('touchEnd');
await waitFor(`document.querySelector('.math-cell[data-variable="${targetCell.variable}"]').classList.contains('is-filled')`);
await new Promise((resolve) => setTimeout(resolve, 260));
const after = await inspect();
const placed = after.cells.find((entry) => entry.variable === targetCell.variable);
const resultCapture = await capture('level-10-after-drop-294x640.png');
const report = {
  date: new Date().toISOString(),
  source: { url: 'https://apps.apple.com/us/app/mathcross-master/id6752387377', appVersion: '1.0.7', storeScreenshot: 'store-screenshot-01.jpg (official Apple CDN)', state: 'Level 10, 1900 coins, two red hearts and one grey heart; number 2 in drag state with a green highlighted blank' },
  browser: { userAgent: await evaluate('navigator.userAgent'), viewport: before.viewport, emulatedTouch: true, physicalPhone: false, serviceWorkerBypassed: true },
  before, midDragState, after,
  touchReplay: { from, to, tileValue: tile.value, targetVariable: targetCell.variable, targetValueAfterDrop: placed?.text, tileCountBefore: before.tiles.length, tileCountAfter: after.tiles.length },
  captures: { opening, midDrag, after: resultCapture },
  runtimeErrors,
  status: midDragState.visible && midDragState.targetClass.includes('is-drag-target') && placed?.text === tile.value && after.tiles.length === before.tiles.length - 1 && runtimeErrors.length === 0 ? 'mobile-touch-drag-target-and-drop-verified' : 'needs-review',
};
await writeFile(join(outDir, 'replay-294x640.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify({ status: report.status, viewport: report.browser.viewport, title: before.gameTitle, board: before.board, tray: before.tray, trayRows: before.trayRows, tile: { value: tile.value, from }, target: { variable: targetCell.variable, to, hovered: midDragState.targetClass }, placed: { text: placed?.text, tilesAfter: after.tiles.length }, captures: report.captures, errors: runtimeErrors }, null, 2));
socket.close();
