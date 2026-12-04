import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const outDir = dirname(fileURLToPath(import.meta.url));
const cdpPort = Number(process.env.MATHCROSS_CDP_PORT || 19254);
const baseUrl = process.env.MATHCROSS_BASE_URL || 'http://127.0.0.1:4248/mathcross-master/';
const targetResponse = await fetch(`http://127.0.0.1:${cdpPort}/json/new?${encodeURIComponent(baseUrl)}`, { method: 'PUT' });
if (!targetResponse.ok) throw new Error('Could not create a Chrome page: ' + targetResponse.status);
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
      reject(new Error('Timed out waiting for ' + method));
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
  throw new Error('Timed out waiting for ' + expression);
}

async function tapPoint(point) {
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...point, id: 1, radiusX: 2, radiusY: 2, force: 1 }] });
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await new Promise((resolve) => setTimeout(resolve, 110));
}

async function tapSelector(selector) {
  const point = await evaluate(`(() => { const e=document.querySelector(${JSON.stringify(selector)}); if(!e)return null;const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}; })()`);
  if (!point) throw new Error('Missing touch selector ' + selector);
  await tapPoint(point);
}

async function dragPoint(from, to) {
  const contact = (point) => ({ ...point, id: 1, radiusX: 2, radiusY: 2, force: 1 });
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [contact(from)] });
  for (let step = 1; step <= 6; step += 1) {
    const progress = step / 6;
    const point = {
      x: from.x + (to.x - from.x) * progress,
      y: from.y + (to.y - from.y) * progress,
    };
    await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [contact(point)] });
    await new Promise((resolve) => setTimeout(resolve, 24));
  }
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await new Promise((resolve) => setTimeout(resolve, 260));
}

async function capture(file) {
  const result = await send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: false });
  const png = Buffer.from(result.data, 'base64');
  await writeFile(join(outDir, file), png);
  return { file, sha256: createHash('sha256').update(png).digest('hex') };
}

await send('Page.enable');
await send('Runtime.enable');
await send('Network.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 294, height: 640, deviceScaleFactor: 1, mobile: true, screenWidth: 294, screenHeight: 640 });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
await send('Page.navigate', { url: baseUrl });
await waitFor("document.readyState==='complete'&&document.querySelector('#newGameButton')");
await evaluate("localStorage.clear();sessionStorage.clear();localStorage.setItem('mathcross-master-progress-v1',JSON.stringify({level:5,coins:125,flowers:0,difficulty:'Easy',mode:'level',tutorialSeen:true,musicEnabled:false,effectsEnabled:false,vibrationEnabled:false}))");
await evaluate('navigator.serviceWorker.ready.then((registration) => registration.active?.state === "activated")');
await send('Page.reload', { ignoreCache: true });
await waitFor("document.readyState==='complete'&&document.querySelector('#newGameButton')");
if (!await evaluate('Boolean(navigator.serviceWorker.controller)')) {
  await send('Page.navigate', { url: baseUrl });
}
await waitFor("document.readyState==='complete'&&document.querySelector('#newGameButton')&&Boolean(navigator.serviceWorker.controller)");
await send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1, connectionType: 'none' });
await send('Page.reload', { ignoreCache: false });
await waitFor("document.readyState==='complete'&&document.querySelector('#newGameButton')&&Boolean(navigator.serviceWorker.controller)");
await tapSelector('#newGameButton');
await waitFor("!document.querySelector('#gameScreen').hidden&&document.querySelectorAll('#numberTray .number-tile').length===9");
await new Promise((resolve) => setTimeout(resolve, 180));

const inspect = async () => evaluate(`(() => {
  const box=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}};
  const cells=[...document.querySelectorAll('#puzzleBoard .math-cell')].map(e=>({text:e.textContent.trim(),variable:e.dataset.variable||null,blank:e.classList.contains('is-blank'),filled:e.classList.contains('is-filled'),...box(e)}));
  const tiles=[...document.querySelectorAll('#numberTray .number-tile')].map(e=>({id:e.dataset.tileId,value:e.textContent.trim(),...box(e)}));
  return{viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio,touch:navigator.maxTouchPoints},gameTitle:document.querySelector('#gameTitle').textContent,difficulty:document.querySelector('#difficultyButton')?.textContent||document.querySelector('.difficulty-tag')?.textContent,score:document.querySelector('#coinValue')?.textContent||document.querySelector('.game-coin-counter')?.textContent,board:box(document.querySelector('#puzzleBoard')),tray:box(document.querySelector('#numberTray')),tileRowY:[...new Set(tiles.map(t=>Math.round(t.y)))],cells,tiles};
})()`);

const before = await inspect();
const beforeCapture = await capture('level-5-opening-294x640.png');
const tile19 = before.tiles.find((tile) => tile.value === '19');
const bottomRight = before.cells.find((cell) => cell.variable === 'bottomRight');
if (!tile19 || !bottomRight) throw new Error('Expected source first move targets were not rendered');
const drag = {
  from: { x: tile19.x + tile19.width / 2, y: tile19.y + tile19.height / 2 },
  to: { x: bottomRight.x + bottomRight.width / 2, y: bottomRight.y + bottomRight.height / 2 },
  tileValue: tile19.value,
  targetVariable: bottomRight.variable,
  input: 'emulated touch drag with 6 move samples',
};
await dragPoint(drag.from, drag.to);
await waitFor("document.querySelector('#puzzleBoard [data-variable=bottomRight]').classList.contains('is-filled')");
const after = await inspect();
const afterCapture = await capture('level-5-after-bottom-right-19-294x640.png');
const serviceWorker = await evaluate("navigator.serviceWorker.getRegistration().then(async r=>({state:r?.active?.state||null,controlled:Boolean(navigator.serviceWorker.controller),origin:r?.active?.scriptURL?new URL(r.active.scriptURL).origin:null,cacheNames:await caches.keys(),offlineLaunch:true}))");

const report = {
  date: new Date().toISOString(),
  source: { url: 'https://www.youtube.com/watch?v=ytm2llCmpsk', frame: '294x640 at PTS 88.521855 s / 29.97 fps, third-party recording' },
  browser: { userAgent: await evaluate('navigator.userAgent'), viewport: before.viewport, emulatedTouch: true, physicalPhone: false },
  before, after,
  touchReplay: { ...drag, resultingCellText: after.cells.find((cell) => cell.variable === 'bottomRight')?.text },
  captures: { before: beforeCapture, after: afterCapture },
  serviceWorker, runtimeErrors,
  status: before.tiles.length === 9 && after.tiles.length === 8 && after.cells.find((cell) => cell.variable === 'bottomRight')?.text === '19' && serviceWorker.controlled && serviceWorker.offlineLaunch && runtimeErrors.length === 0 ? 'source-resolution-touch-verified-offline' : 'needs-review'
};
await writeFile(join(outDir, 'replay-294x640.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify({ status: report.status, browser: report.browser, board: before.board, tray: before.tray, tileRowY: before.tileRowY, before: beforeCapture, after: afterCapture, serviceWorker, errors: runtimeErrors }, null, 2));
await send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1, connectionType: 'none' });
socket.close();
