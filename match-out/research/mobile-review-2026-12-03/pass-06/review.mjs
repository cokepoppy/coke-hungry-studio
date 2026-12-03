import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const outputDir = path.dirname(new URL(import.meta.url).pathname);
const port = Number(process.env.MATCH_OUT_DEBUG_PORT || 9233);
const baseUrl = process.env.MATCH_OUT_BASE_URL || 'http://127.0.0.1:4241/match-out/';
fs.mkdirSync(outputDir, { recursive: true });
const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const page = targets.find((entry) => entry.type === 'page' && entry.url.startsWith(baseUrl));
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
  await wait(80);
};

await send('Page.enable');
await send('Runtime.enable');
await send('Network.enable');
await send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
await send('Network.setCacheDisabled', { cacheDisabled: false });
await send('Network.setBypassServiceWorker', { bypass: true });
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true, screenWidth: 390, screenHeight: 844 });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
await send('Page.navigate', { url: 'about:blank' });
await until("location.href === 'about:blank'");
await wait(100);
await send('Page.navigate', { url: baseUrl });
await until("document.readyState === 'complete' && document.querySelector('#playButton')");
await evaluate('navigator.serviceWorker.ready');
await evaluate("navigator.serviceWorker.getRegistration().then((registration)=>registration?.update())");
await until("caches.keys().then((keys)=>keys.includes('match-out-v19'))", 15000);
await until("navigator.serviceWorker.getRegistration().then((registration)=>registration?.active?.state==='activated')", 10000);
await send('Network.setBypassServiceWorker', { bypass: false });
await evaluate(`localStorage.setItem('coke-hungry-match-out-v1', JSON.stringify({level:2,best:0,hintCount:3,gloveCount:3,shuffleCount:3,timeCount:3,music:false,sound:false,vibration:false,tutorialSeen:true}))`);
await send('Page.navigate', { url: 'about:blank' });
await until("location.href === 'about:blank'");
await wait(100);
await send('Page.navigate', { url: baseUrl });
await until("document.readyState === 'complete' && document.querySelector('#playButton')");
await until(`(async()=>{const registration=await navigator.serviceWorker.getRegistration();if(!registration||registration.installing||registration.waiting||registration.active?.state!=='activated')return false;const cache=await caches.open('match-out-v19');const files=['./','./index.html','./styles.css?v=16','./game.js?v=16','./audio.js','./assets/items/bunny.svg','./assets/items/carrot.svg','./assets/items/corn.svg','./assets/items/broccoli.svg','./assets/items/egg.svg'].map((file)=>new URL(file,location.href));return (await Promise.all(files.map((file)=>cache.match(file)))).every(Boolean)})()`, 30000);
await until('navigator.serviceWorker.controller', 10000);
const workerState = await evaluate("navigator.serviceWorker.getRegistration().then((registration)=>({controlled:!!navigator.serviceWorker.controller,state:registration?.active?.state||'none',scriptURL:registration?.active?.scriptURL||null}))");
const assetCache = await evaluate(`(async()=>{const cache=await caches.open('match-out-v19');const urls=['./','./index.html','./styles.css?v=16','./game.js?v=16','./audio.js','./assets/items/bunny.svg','./assets/items/carrot.svg','./assets/items/corn.svg','./assets/items/broccoli.svg','./assets/items/egg.svg'].map((file)=>new URL(file,location.href));const entries=await Promise.all(urls.map(async(url)=>({path:url.pathname+url.search,cached:!!await cache.match(url)})));return {cacheNames:await caches.keys(),requiredEntries:entries,allCached:entries.every((entry)=>entry.cached)}})()`);
if (!workerState.controlled || workerState.state !== 'activated' || !workerState.scriptURL?.endsWith('/sw.js') || !assetCache.allCached) throw new Error('The active v16 worker or required app assets are not ready in CacheStorage');
const playPoint = await evaluate("(()=>{const r=document.querySelector('#playButton').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()");
await touch(playPoint.x, playPoint.y);
await until("!document.querySelector('#gameScreen').hidden && document.querySelectorAll('.object-item').length === 63");
await wait(150);
const levelTwo = await evaluate(`(()=>{const r=document.querySelector('#objectPile').getBoundingClientRect();const stage=document.querySelector('.board-stage').getBoundingClientRect();const booster=document.querySelector('.boosters').getBoundingClientRect();const firstBooster=document.querySelector('.booster-icon').getBoundingClientRect();const images=[...document.querySelectorAll('.object-item img.item-art')];const typeCounts={};for(const e of document.querySelectorAll('.object-item')){const label=e.getAttribute('aria-label').split(',')[0];typeCounts[label]=(typeCounts[label]||0)+1}return {level:document.querySelector('#levelValue').textContent,timer:document.querySelector('#timerValue').textContent,itemCount:document.querySelectorAll('.object-item').length,goals:[...document.querySelectorAll('.goal-chip')].map((e)=>e.getAttribute('aria-label')),board:{x:r.x,y:r.y,width:r.width,height:r.height},stage:{x:stage.x,y:stage.y,width:stage.width,height:stage.height},boosterRegion:{x:booster.x,y:booster.y,width:booster.width,height:booster.height},firstBooster:{x:firstBooster.x,y:firstBooster.y,width:firstBooster.width,height:firstBooster.height},typeCounts,brokenImages:images.filter((image)=>!image.complete||image.naturalWidth===0).map((image)=>image.src)}})()`);
const expectedTypes = { Bunny: 18, Carrot: 12, Corn: 12, Broccoli: 12, Egg: 9 };
const orderedCounts = Object.fromEntries(Object.keys(expectedTypes).map((key) => [key, levelTwo.typeCounts[key]]));
if (JSON.stringify(orderedCounts) !== JSON.stringify(expectedTypes) || Object.keys(levelTwo.typeCounts).length !== 5) throw new Error(`Unexpected Level 2 piece families/counts: ${JSON.stringify(levelTwo.typeCounts)}`);
const boardScreenshot = await screenshot('level-2-opening-geometry-390x844.png');
const group = await evaluate(`(()=>{const items=[];for(const e of document.querySelectorAll('.object-item.is-available')){if(!e.getAttribute('aria-label').startsWith('Bunny,'))continue;const r=e.getBoundingClientRect();items.push({id:e.dataset.objectId,x:r.x+r.width/2,y:r.y+r.height/2})}return items.length>=3?['Bunny',items]:null})()`);
if (!group) throw new Error('The source Bunny triple was not exposed in the Level 2 touch check');
for (const item of group[1].slice(0, 3)) await touch(item.x, item.y);
await until("document.querySelectorAll('.object-item').length === 60 && document.querySelectorAll('.collection-slot.has-item').length === 0 && document.querySelector('.goal-chip')?.getAttribute('aria-label') === 'Bunny: 15 left'", 8000);
const afterTriple = await evaluate("({itemCount:document.querySelectorAll('.object-item').length,filledSlots:document.querySelectorAll('.collection-slot.has-item').length,goals:[...document.querySelectorAll('.goal-chip')].map((e)=>e.getAttribute('aria-label')),overflow:document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight})");
const afterTripleScreenshot = await screenshot('level-2-after-bunny-triple-390x844.png');
await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Page.navigate', { url: 'about:blank' });
await until("location.href === 'about:blank'");
await wait(100);
await send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0, connectionType: 'none' });
await send('Page.navigate', { url: baseUrl });
await until("document.readyState === 'complete' && document.querySelector('#playButton')", 10000);
const offlinePlayPoint = await evaluate("(()=>{const r=document.querySelector('#playButton').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()");
await touch(offlinePlayPoint.x, offlinePlayPoint.y);
await until("!document.querySelector('#gameScreen').hidden && document.querySelectorAll('.object-item').length === 63", 10000);
const offlineAssets = await evaluate(`(()=>{const images=[...document.querySelectorAll('.object-item img.item-art')];const loaded=(name)=>images.some((image)=>image.src.includes('/'+name+'.svg'))&&images.filter((image)=>image.src.includes('/'+name+'.svg')).every((image)=>image.complete&&image.naturalWidth>0);return {controlled:!!navigator.serviceWorker.controller,bunny:loaded('bunny'),carrot:loaded('carrot'),corn:loaded('corn'),broccoli:loaded('broccoli'),egg:loaded('egg'),allImagesLoaded:images.every((image)=>image.complete&&image.naturalWidth>0)}})()`);
if (!offlineAssets.controlled || !offlineAssets.bunny || !offlineAssets.carrot || !offlineAssets.corn || !offlineAssets.broccoli || !offlineAssets.egg || !offlineAssets.allImagesLoaded) throw new Error('Offline reload did not render every source-observed Level 2 item');
const offlineScreenshot = await screenshot('level-2-offline-geometry-390x844.png');
const browser = await send('Browser.getVersion');
if (exceptions.length) throw new Error(`Uncaught browser exceptions: ${exceptions.join('; ')}`);
const result = {
  date: new Date().toISOString(), browser: browser.product,
  viewportCssPx: [390, 844], deviceScaleFactor: 1,
  input: 'CDP Input.dispatchTouchEvent touchStart/touchEnd',
  serviceWorker: workerState, assetCache,
  levelTwo, groupTouched: { label: group[0], ids: group[1].slice(0, 3).map((item) => item.id) }, afterTriple,
  offlineAssets, screenshots: [boardScreenshot, afterTripleScreenshot, offlineScreenshot], exceptions,
  source: { appStore: 'https://apps.apple.com/us/app/match-out/id6503449621', googlePlay: 'https://play.google.com/store/apps/details?id=com.hungrystudio.matchout.match3d', gameplayVideo: 'https://www.youtube.com/watch?v=LTIpQTqAdgE', requestedFrameSeconds: 26, actualDecodedFrameSeconds: 25.9853039412, frameFile: 'source-level-2-25.9853.png', frameSha256: '6c29c2e9bba430f4e3f96c2363fb2309ecd79e98ad6b114fc0f4b982f856f04c' },
  sourcePixelsAvailable: true,
  fidelityStatus: 'not passed; the Level 2 board bounds and lower control scale are calibrated to one source frame, but object placement and 3D art remain approximate'
};
fs.writeFileSync(path.join(outputDir, 'review.json'), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
await send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
await send('Network.setCacheDisabled', { cacheDisabled: false });
ws.close();
