import fs from 'node:fs';
import { createHash } from 'node:crypto';

const outputDir = new URL('.', import.meta.url).pathname;
const targets = await (await fetch('http://127.0.0.1:19263/json/list')).json();
const page = targets.find((item) => item.type === 'page');
if (!page) throw new Error('Chrome page target not found');
const socket = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
let id = 0;
const pending = new Map();
socket.onmessage = ({ data }) => {
  const message = JSON.parse(data);
  if (!message.id || !pending.has(message.id)) return;
  const callback = pending.get(message.id);
  pending.delete(message.id);
  message.error ? callback.reject(new Error(message.error.message)) : callback.resolve(message.result);
};
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const commandId = ++id;
  pending.set(commandId, { resolve, reject });
  socket.send(JSON.stringify({ id: commandId, method, params }));
});
const evaluate = async (expression) => {
  const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
  return result.result.value;
};
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const waitUntil = async (expression, timeoutMs = 8000) => {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    if (await evaluate(expression)) return;
    await wait(100);
  }
  throw new Error(`Timed out waiting for ${expression}`);
};

await send('Page.enable');
await send('Runtime.enable');
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Network.setBypassServiceWorker', { bypass: false });
await send('Page.navigate', { url: 'http://127.0.0.1:8123/' });
await send('Emulation.setDeviceMetricsOverride', { width: 392, height: 853, deviceScaleFactor: 1.5, mobile: true, screenWidth: 392, screenHeight: 853 });
await waitUntil("document.readyState === 'complete' && !!document.querySelector('#ringBoard')");
await evaluate('(async()=>{const reg=await navigator.serviceWorker.ready; await reg.update(); return true;})()');
await waitUntil("(async()=>{const keys=await caches.keys(); return keys.filter((key)=>key.startsWith('rotate-rings-')).length===1 && keys.includes('rotate-rings-v13');})()");
await waitUntil("Boolean(navigator.serviceWorker.controller)");
const online = await evaluate(`(async() => {
  const reg = await navigator.serviceWorker.ready;
  const names = await caches.keys();
  return { controller: navigator.serviceWorker.controller?.scriptURL || '', active: reg.active?.scriptURL || '', caches: names, pieces: document.querySelectorAll('.puzzle-piece').length, level: document.querySelector('#levelLabel').textContent };
})()`);
await evaluate("localStorage.removeItem('rotate-rings-progress-v1')");
await send('Page.reload', { ignoreCache: true });
await waitUntil("document.readyState === 'complete' && document.querySelector('#levelLabel')?.textContent === 'Level 1'");

await send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0, connectionType: 'none' });
await send('Page.reload', { ignoreCache: true });
await waitUntil("document.readyState === 'complete' && !!document.querySelector('#ringBoard')", 8000);
await wait(300);
const offline = await evaluate(`({
  href: location.href,
  viewportCssPx: [innerWidth, innerHeight],
  dpr: devicePixelRatio,
  level: document.querySelector('#levelLabel').textContent,
  pieces: document.querySelectorAll('.puzzle-piece').length,
  cssLoaded: Boolean(document.styleSheets.length),
  scriptLoaded: performance.getEntriesByType('resource').some((entry) => entry.name.endsWith('/game.js')),
  controller: navigator.serviceWorker.controller?.scriptURL || ''
})`);
const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
const image = Buffer.from(shot.data, 'base64');
fs.writeFileSync(`${outputDir}local-offline-level-1-588x1280.png`, image);
await send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
await send('Network.setCacheDisabled', { cacheDisabled: false });
const report = { browser: 'Chrome 158.0.8127.91', online, offline: { ...offline, screenshotPx: [Math.round(offline.viewportCssPx[0] * offline.dpr), Math.round(offline.viewportCssPx[1] * offline.dpr)], screenshotSha256: createHash('sha256').update(image).digest('hex') }, offlineNavigationSucceeded: offline.level === 'Level 1' && offline.pieces === 2 && offline.cssLoaded && offline.scriptLoaded };
fs.writeFileSync(`${outputDir}service-worker-replay.json`, `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report, null, 2));
socket.close();
