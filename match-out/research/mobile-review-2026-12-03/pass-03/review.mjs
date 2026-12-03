import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const outputDir = path.dirname(new URL(import.meta.url).pathname);
const port = Number(process.env.MATCH_OUT_DEBUG_PORT || 9233);
const baseUrl = process.env.MATCH_OUT_BASE_URL || 'http://127.0.0.1:4241/match-out/';
fs.mkdirSync(outputDir, { recursive: true });
const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const page = targets.find((entry) => entry.type === 'page');
if (!page) throw new Error(`No Chrome page target on port ${port}`);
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
    message.error ? request.reject(new Error(message.error.message)) : request.resolve(message.result || {});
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
  return response.result?.value;
};
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const until = async (expression, timeoutMs = 8000) => {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await evaluate(expression)) return;
    await wait(60);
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
  await wait(50);
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
};
const touchSelector = async (selector) => {
  const point = await evaluate(`(() => {const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);
  await touch(point.x, point.y);
  return [Math.round(point.x), Math.round(point.y)];
};
const touchObject = async (id) => {
  const point = await evaluate(`(() => {const e=document.querySelector('.object-item[data-object-id="${id}"]');if(!e)throw new Error('missing object ${id}');const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2,aria:e.getAttribute('aria-label')}})()`);
  if (point.aria?.includes('covered')) throw new Error(`Object ${id} is covered`);
  await touch(point.x, point.y);
  await wait(80);
  return { id, point: [Math.round(point.x), Math.round(point.y)], aria: point.aria };
};

await send('Page.enable');
await send('Runtime.enable');
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Network.setBypassServiceWorker', { bypass: true });
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true, screenWidth: 390, screenHeight: 844 });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
await send('Page.navigate', { url: baseUrl });
await until("document.readyState === 'complete' && document.querySelector('#playButton')");
await evaluate(`localStorage.setItem('coke-hungry-match-out-v1', JSON.stringify({level:1,best:0,hints:3,shuffles:3,music:false,sound:false,vibration:false,tutorialSeen:false}))`);
await send('Page.reload', { ignoreCache: true });
await until("document.readyState === 'complete' && document.querySelector('#playButton')");
const splash = await screenshot('match-out-splash-390x844.png');
const splashState = await evaluate("({visible:!document.querySelector('#homeScreen').hidden,gameHidden:document.querySelector('#gameScreen').hidden})");
const startPoint = await touchSelector('#playButton');
await until("!document.querySelector('#gameScreen').hidden && document.querySelectorAll('.object-item').length >= 9");
await wait(120);
const tutorial = await evaluate(`(() => ({level:document.querySelector('#levelValue').textContent,timer:document.querySelector('#timerValue').textContent,coach:document.querySelector('#tutorialCoach').textContent.trim(),goals:[...document.querySelectorAll('.goal-chip')].map(e=>e.getAttribute('aria-label')),items:document.querySelectorAll('.object-item').length,fieldOverlay:getComputedStyle(document.querySelector('#boardStage'),'::after').backgroundColor,fieldBounds:(()=>{const r=document.querySelector('#boardStage').getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height}})()}))()`);
const tutorialScreenshot = await screenshot('match-out-level1-tutorial-390x844.png');
const touches = [];
for (const id of [0, 1, 2]) touches.push(await touchObject(id));
await until("document.querySelector('.goal-chip[aria-label^=\"Strawberry\"]')?.getAttribute('aria-label') === 'Strawberry: 0 left'", 5000);
const afterTriple = await evaluate("({goals:[...document.querySelectorAll('.goal-chip')].map(e=>e.getAttribute('aria-label')),filledSlots:document.querySelectorAll('.collection-slot.has-item').length,remainingItems:document.querySelectorAll('.object-item').length,coach:document.querySelector('#tutorialCoach').textContent.trim(),overflow:document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight})");
const tripleScreenshot = await screenshot('match-out-after-triple-390x844.png');
const browser = await send('Browser.getVersion');
const result = {
  date: new Date().toISOString(), browser: browser.product,
  viewportCssPx: [390, 844], deviceScaleFactor: 1,
  input: 'CDP Input.dispatchTouchEvent touchStart/touchEnd',
  sourceProbe: { video: 'YouTube source at 6.98 s', recordedSourceRgb: [32, 33, 50], priorLocalRgb: [44, 47, 83], probePointCssPx: [195, 352], probePointStatus: 'selected as the reproducible blank-field point corresponding to the prior color note; original source pixel coordinates/PNG are unavailable' },
  splashState, startPoint, tutorial, touches, afterTriple, exceptions,
  screenshots: [splash, tutorialScreenshot, tripleScreenshot],
  sourceFramePixelsAvailable: false,
  offlineCacheTested: false,
  fidelityStatus: 'not passed; one tutorial-overlay color probe and a first-triple touch path are not whole-game fidelity'
};
fs.writeFileSync(path.join(outputDir, 'mobile-touch-review.json'), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
ws.close();
