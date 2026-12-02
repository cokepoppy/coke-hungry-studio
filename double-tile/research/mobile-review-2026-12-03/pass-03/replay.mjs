import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const outputDir = path.dirname(new URL(import.meta.url).pathname);
fs.mkdirSync(outputDir, { recursive: true });
const pages = await (await fetch('http://127.0.0.1:9233/json/list')).json();
const page = pages.find((entry) => entry.type === 'page');
if (!page) throw new Error('No Chrome page target on port 9233');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
let nextId = 0;
const pending = new Map();
const exceptions = [];
ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  if (message.method === 'Runtime.exceptionThrown') exceptions.push(message.params.exceptionDetails.text || 'exception');
  if (message.id && pending.has(message.id)) {
    const request = pending.get(message.id);
    pending.delete(message.id);
    message.error ? request.reject(new Error(message.error.message)) : request.resolve(message.result);
  }
};
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++nextId;
  pending.set(id, { resolve, reject });
  ws.send(JSON.stringify({ id, method, params }));
});
const evaluate = async (expression) => {
  const response = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.text);
  return response.result.value;
};
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const until = async (expression, timeoutMs = 10000) => {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await evaluate(expression)) return;
    await wait(80);
  }
  throw new Error(`Timed out waiting for ${expression}`);
};
const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const screenshot = async (filename) => {
  const result = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  const bytes = Buffer.from(result.data, 'base64');
  fs.writeFileSync(path.join(outputDir, filename), bytes);
  return { file: filename, sha256: sha256(bytes), bytes: bytes.length };
};
const touch = async (x, y) => {
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1, radiusX: 2, radiusY: 2, force: 1 }] });
  await wait(60);
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
};
const tapSelector = async (selector) => {
  const point = await evaluate(`(() => { const r = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
  await touch(point.x, point.y);
  return [Math.round(point.x), Math.round(point.y)];
};
const tilePoint = async (id) => evaluate(`(() => { const e = document.querySelector('.tile[data-tile-id="${id}"]'); if (!e) throw new Error('missing tile ${id}'); const r=e.getBoundingClientRect(); return { id:'${id}', aria:e.getAttribute('aria-label'), x:r.x+r.width/2, y:r.y+r.height/2 }; })()`);
const tapTile = async (id) => {
  const point = await tilePoint(id);
  if (point.aria.includes('covered')) throw new Error(`Tile ${id} is covered: ${point.aria}`);
  await touch(point.x, point.y);
  return { id, aria: point.aria, point: [Math.round(point.x), Math.round(point.y)] };
};
const inspect = async () => evaluate(`(() => {
  const board = document.querySelector('#board').getBoundingClientRect();
  const tiles = [...document.querySelectorAll('.tile')];
  return {
    level: document.querySelector('#levelValue').textContent,
    score: document.querySelector('#scoreValue').textContent,
    matches: document.querySelector('#matchesValue').textContent,
    board: { x: board.x, y: board.y, width: board.width, height: board.height, right: board.right, bottom: board.bottom },
    tileCount: tiles.length,
    availableCount: tiles.filter((element) => !element.classList.contains('is-covered')).length,
    tiles: tiles.map((element) => ({ id: element.dataset.tileId, aria: element.getAttribute('aria-label'), rect: (() => { const r=element.getBoundingClientRect(); return {x:r.x,y:r.y,width:r.width,height:r.height}; })() }))
  };
})()`);

await send('Page.enable');
await send('Runtime.enable');
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Network.setBypassServiceWorker', { bypass: true });
await send('Emulation.setDeviceMetricsOverride', { width: 346, height: 640, deviceScaleFactor: 1, mobile: true, screenWidth: 346, screenHeight: 640 });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
await send('Page.navigate', { url: 'http://127.0.0.1:4336/double-tile/' });
await until("document.readyState === 'complete' && document.querySelector('#playButton')");
await evaluate(`localStorage.setItem('hungrystudio-double-tile-v1', JSON.stringify({level:1,best:0,coins:0,hints:3,shuffles:3,music:false,sound:false}))`);
await send('Page.reload', { ignoreCache: true });
await until("document.readyState === 'complete' && document.querySelector('#playButton')");
await send('Emulation.setDeviceMetricsOverride', { width: 346, height: 640, deviceScaleFactor: 1, mobile: true, screenWidth: 346, screenHeight: 640 });

const steps = [];
steps.push({ action: 'start Level 1', point: await tapSelector('#playButton') });
await until("!document.querySelector('#gameScreen').hidden && document.querySelectorAll('.tile').length === 6");
for (const pair of [[4, 5], [0, 3], [1, 2]]) {
  const tiles = [];
  for (const id of pair) { tiles.push(await tapTile(id)); await wait(100); }
  await wait(pair[0] === 1 ? 1200 : 900);
  steps.push({ action: 'clear Level 1 pair', tiles, state: await inspect() });
}
await until("!document.querySelector('#resultModal').hidden && document.querySelector('#resultTitle').textContent === 'Well Done'");
const level1Result = await evaluate("({title:document.querySelector('#resultTitle').textContent,score:document.querySelector('#resultScore').textContent,next:document.querySelector('#resultPrimary').textContent})");
steps.push({ action: 'continue to Level 2', result: level1Result, point: await tapSelector('#resultPrimary') });
await until("!document.querySelector('#gameScreen').hidden && document.querySelector('#levelValue').textContent === '2' && document.querySelectorAll('.tile').length === 56");
await wait(120);
const level2Initial = await inspect();
const captures = [await screenshot('level2-initial.png')];

const expectedPairs = [[0, 14], [1, 30], [2, 4]];
for (let index = 0; index < expectedPairs.length; index += 1) {
  const before = await inspect();
  const pair = expectedPairs[index];
  const tiles = [];
  const comboStart = Date.now();
  let lastTouchEndMs = null;
  for (const id of pair) { tiles.push(await tapTile(id)); lastTouchEndMs = Date.now(); await wait(90); }
  const settledDeadline = Date.now() + 1800;
  while (Date.now() < settledDeadline && (await evaluate("document.querySelector('#scoreValue').textContent")) === before.score) await wait(50);
  await wait(index === 2 ? 140 : 180);
  const early = await inspect();
  const comboSamples = [];
  if (index === 0) captures.push(await screenshot('level2-after-pair1.png'));
  if (index === 2) {
    const requestAt = Date.now();
    const frame = await screenshot('level2-combo3-plus-220ms.png');
    const returnedAt = Date.now();
    const visible = await evaluate("document.querySelector('#comboBanner').classList.contains('show') && getComputedStyle(document.querySelector('#comboBanner')).opacity !== '0'");
    captures.push(frame);
    comboSamples.push({ targetOffsetMs: 220, captureRequestOffsetMs: requestAt - lastTouchEndMs, captureReturnOffsetMs: returnedAt - lastTouchEndMs, visible, capture: frame.file });
  }
  if (index === 2) {
    await wait(260);
    const requestAt = Date.now();
    const frame = await screenshot('level2-combo3-plus-600ms.png');
    const returnedAt = Date.now();
    const visible = await evaluate("document.querySelector('#comboBanner').classList.contains('show') && getComputedStyle(document.querySelector('#comboBanner')).opacity !== '0'");
    captures.push(frame);
    comboSamples.push({ targetOffsetMs: 600, captureRequestOffsetMs: requestAt - lastTouchEndMs, captureReturnOffsetMs: returnedAt - lastTouchEndMs, visible, capture: frame.file });
    await wait(295);
    const endRequestAt = Date.now();
    const endFrame = await screenshot('level2-combo3-plus-1000ms.png');
    const endReturnedAt = Date.now();
    const stillVisible = await evaluate("document.querySelector('#comboBanner').classList.contains('show') && getComputedStyle(document.querySelector('#comboBanner')).opacity !== '0'");
    captures.push(endFrame);
    comboSamples.push({ targetOffsetMs: 1000, captureRequestOffsetMs: endRequestAt - lastTouchEndMs, captureReturnOffsetMs: endReturnedAt - lastTouchEndMs, visible: stillVisible, capture: endFrame.file });
  }
  steps.push({ action: `Level 2 pair ${index + 1}`, elapsedMs: Date.now() - comboStart, tiles, before: { score: before.score, matches: before.matches }, after: { score: early.score, matches: early.matches, combo: early.combo, comboVisible: await evaluate("document.querySelector('#comboBanner').classList.contains('show')") }, comboSamples });
}
const browser = await send('Browser.getVersion');
const result = {
  date: new Date().toISOString(),
  browser: browser.product,
  viewport: { width: 346, height: 640, deviceScaleFactor: 1, mobile: true, input: 'CDP Input.dispatchTouchEvent touchStart/touchEnd' },
  localStorage: 'fresh deterministic Level 1 start; music/sound disabled for this visual replay',
  serviceWorker: 'bypassed and HTTP cache disabled so the current local source loaded; offline behavior was not part of this pass',
  level2ReplayFixture: {
    seed: 15729,
    seedStatus: 'local deterministic reconstruction only; not a recovered source seed or board map',
    selectedPairs: [['reindeer', 0, 14], ['snowflake', 1, 30], ['tree', 2, 4]],
    sourceAnchoredTotals: { firstPair: 240, thirdPair: 520 },
    unobservedIntermediateTotal: 360
  },
  level1Result,
  level2Initial,
  steps,
  captures,
  uncaughtExceptions: exceptions
};
fs.writeFileSync(path.join(outputDir, 'touch-trace.json'), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
ws.close();
