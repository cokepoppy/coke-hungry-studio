import fs from 'node:fs';
import path from 'node:path';

const outputDir = path.dirname(new URL(import.meta.url).pathname);
const port = Number(process.env.MATCH_OUT_DEBUG_PORT || 9233);
const baseUrl = process.env.MATCH_OUT_BASE_URL || 'http://127.0.0.1:4241/match-out/';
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
const until = async (expression, timeoutMs = 10000) => {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await evaluate(expression)) return;
    await wait(80);
  }
  throw new Error(`Timed out waiting for ${expression}`);
};
const touch = async (x, y) => {
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1, radiusX: 2, radiusY: 2, force: 1 }] });
  await wait(50);
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
};

await send('Page.enable');
await send('Runtime.enable');
await send('Network.enable');
await send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1, connectionType: 'wifi' });
await send('Network.setCacheDisabled', { cacheDisabled: false });
await send('Network.setBypassServiceWorker', { bypass: false });
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true, screenWidth: 390, screenHeight: 844 });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
await send('Page.navigate', { url: baseUrl });
await until("document.readyState === 'complete' && document.querySelector('#playButton')");
await evaluate('navigator.serviceWorker.ready');
await evaluate(`localStorage.setItem('coke-hungry-match-out-v1', JSON.stringify({level:1,best:0,hints:3,shuffles:3,music:false,sound:false,vibration:false,tutorialSeen:false}))`);
await send('Page.reload', { ignoreCache: true });
await until("document.readyState === 'complete' && document.querySelector('#playButton')");
const beforeOffline = await evaluate(`(async()=>({controller:!!navigator.serviceWorker.controller,caches:await caches.keys(),cachedStylesheet:!!await(await caches.open('match-out-v11')).match(new URL('./styles.css?v=11',location.href)),cachedHtml:!!await(await caches.open('match-out-v11')).match(new URL('./index.html',location.href))}))()`);
if (!beforeOffline.cachedStylesheet || !beforeOffline.cachedHtml) throw new Error('Current app shell is not fully cached in match-out-v11');

await send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1, connectionType: 'none' });
await send('Page.reload', { ignoreCache: true });
await until("document.readyState === 'complete' && document.querySelector('#playButton')");
const splash = await evaluate("(async()=>({title:document.title,home:!document.querySelector('#homeScreen').hidden,gameHidden:document.querySelector('#gameScreen').hidden,controller:!!navigator.serviceWorker.controller,cache:await caches.keys()}))()");
const start = await evaluate(`(()=>{const r=document.querySelector('#playButton').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);
await touch(start.x, start.y);
await until("!document.querySelector('#gameScreen').hidden && document.querySelectorAll('.object-item').length >= 9");
const offlineGame = await evaluate("({level:document.querySelector('#levelValue').textContent,timer:document.querySelector('#timerValue').textContent,goals:[...document.querySelectorAll('.goal-chip')].map(e=>e.getAttribute('aria-label')),overlay:getComputedStyle(document.querySelector('#boardStage'),'::after').backgroundColor,controller:!!navigator.serviceWorker.controller})");
const objectTouches = [];
for (const id of [0, 1, 2]) {
  const point = await evaluate(`(()=>{const e=document.querySelector('.object-item[data-object-id="${id}"]');const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2,aria:e.getAttribute('aria-label')}})()`);
  if (point.aria.includes('covered')) throw new Error(`Offline object ${id} is covered`);
  await touch(point.x, point.y);
  await wait(80);
  objectTouches.push({ id, aria: point.aria });
}
await until("document.querySelector('.goal-chip[aria-label^=\"Strawberry\"]')?.getAttribute('aria-label') === 'Strawberry: 0 left'", 5000);
const offlineTriple = await evaluate("({goals:[...document.querySelectorAll('.goal-chip')].map(e=>e.getAttribute('aria-label')),slots:document.querySelectorAll('.collection-slot.has-item').length,remaining:document.querySelectorAll('.object-item').length})");
await send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1, connectionType: 'wifi' });
const result = { date: new Date().toISOString(), browser: (await send('Browser.getVersion')).product, viewportCssPx: [390,844], beforeOffline, splash, offlineGame, objectTouches, offlineTriple, exceptions, method: 'service-worker-controlled reload, game start, and first triple after Chrome network offline emulation' };
fs.writeFileSync(path.join(outputDir, 'offline-v11-check.json'), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
ws.close();
