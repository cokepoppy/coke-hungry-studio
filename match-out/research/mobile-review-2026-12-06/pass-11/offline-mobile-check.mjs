import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const port = Number(process.env.MATCH_OUT_DEBUG_PORT || 9233);
const baseUrl = process.env.MATCH_OUT_BASE_URL || 'http://127.0.0.1:4241/match-out/';
const outDir = path.dirname(new URL(import.meta.url).pathname);
const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const page = targets.find((entry) => entry.type === 'page');
if (!page) throw new Error(`No Chrome target on ${port}`);
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
let id = 0;
const pending = new Map();
ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  if (message.id && pending.has(message.id)) {
    const request = pending.get(message.id);
    pending.delete(message.id);
    message.error ? request.reject(new Error(message.error.message)) : request.resolve(message.result || {});
  }
};
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const current = ++id;
  pending.set(current, { resolve, reject });
  ws.send(JSON.stringify({ id: current, method, params }));
});
const evaluate = async (expression) => {
  const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
  return result.result?.value;
};
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const until = async (expression, timeout = 20000) => {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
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
await send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true, screenWidth: 390, screenHeight: 844 });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
await send('Page.navigate', { url: `${baseUrl}?review=pass11-offline-setup` });
await until("document.readyState === 'complete' && document.querySelector('#playButton')");
await until("navigator.serviceWorker.getRegistration().then((r)=>r?.active?.state==='activated')", 30000);
await evaluate("navigator.serviceWorker.getRegistration().then((r)=>r.update())");
await until("(async()=>{const r=await navigator.serviceWorker.getRegistration();const names=await caches.keys();if(r?.active?.state!=='activated'||!r.active.scriptURL.endsWith('/match-out/sw.js')||!names.includes('match-out-v27')||names.includes('match-out-v26'))return false;const cache=await caches.open('match-out-v27');const paths=['./','./index.html','./styles.css?v=23','./game.js?v=23','./audio.js','./assets/items/bunny.svg','./assets/items/carrot.svg','./assets/items/corn.svg','./assets/items/broccoli.svg','./assets/items/egg.svg'].map(p=>new URL(p,location.href));return (await Promise.all(paths.map(p=>cache.match(p)))).every(Boolean)})()", 30000);
await until('navigator.serviceWorker.controller', 10000);
const cacheCheck = await evaluate(`(async()=>{const names=await caches.keys();const cache=await caches.open('match-out-v27');const urls=['./','./index.html','./styles.css?v=23','./game.js?v=23','./audio.js','./assets/items/bunny.svg','./assets/items/carrot.svg','./assets/items/corn.svg','./assets/items/broccoli.svg','./assets/items/egg.svg'].map((p)=>new URL(p,location.href));const entries=await Promise.all(urls.map(async(url)=>({path:url.pathname+url.search,cached:!!await cache.match(url)})));return {cacheNames:names,controlled:!!navigator.serviceWorker.controller,entries,allCached:entries.every((e)=>e.cached)}})()`);
if (!cacheCheck.allCached) throw new Error(`Required v27 entries are missing: ${JSON.stringify(cacheCheck)}`);

await send('Network.setBypassServiceWorker', { bypass: false });
await send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0, connectionType: 'none' });
await send('Page.navigate', { url: 'about:blank' });
await until("location.href === 'about:blank'");
await send('Page.navigate', { url: `${baseUrl}?review=pass11-offline` });
await until("document.readyState === 'complete' && document.querySelector('#playButton')", 12000);
const play = await evaluate("(()=>{const r=document.querySelector('#playButton').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()");
await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: play.x, y: play.y, id: 1, radiusX: 2, radiusY: 2, force: 1 }] });
await wait(40);
await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
await until("!document.querySelector('#gameScreen').hidden&&document.querySelectorAll('.object-item').length===63", 8000);
await until("(()=>{const images=[...document.querySelectorAll('.object-item img.item-art')];return images.length>0&&images.every((e)=>e.complete)})()", 8000);
const offline = await evaluate(`(()=>{const images=[...document.querySelectorAll('.object-item img.item-art')];return {controlled:!!navigator.serviceWorker.controller,level:document.querySelector('#levelValue').textContent,goal:document.querySelector('.goal-chip')?.getAttribute('aria-label'),itemCount:document.querySelectorAll('.object-item').length,allImagesLoaded:images.every((e)=>e.complete&&e.naturalWidth>0),broken:images.filter((e)=>!e.complete||e.naturalWidth===0).map((e)=>e.src),overflow:document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight}})()`);
if (!offline.controlled || !offline.allImagesLoaded || offline.itemCount !== 63 || offline.overflow) throw new Error(`Offline mobile launch failed: ${JSON.stringify(offline)}`);
const screenshotResponse = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
const screenshotBytes = Buffer.from(screenshotResponse.data, 'base64');
const screenshotPath = path.join(outDir, 'pass11-offline-level-2-390x844.png');
fs.writeFileSync(screenshotPath, screenshotBytes);
const viewportCssPx = await evaluate('({width:innerWidth,height:innerHeight,dpr:devicePixelRatio})');
const result = { serviceWorker: cacheCheck, offlineMobileReplay: offline, viewportCssPx, screenshot: { file: path.basename(screenshotPath), bytes: screenshotBytes.length, sha256: crypto.createHash('sha256').update(screenshotBytes).digest('hex') } };
fs.writeFileSync(path.join(outDir, 'pass11-offline-mobile-check.json'), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
await send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
await send('Network.setCacheDisabled', { cacheDisabled: false });
ws.close();
