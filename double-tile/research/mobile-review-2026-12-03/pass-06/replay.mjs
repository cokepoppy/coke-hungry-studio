import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const outputDirectory = path.dirname(fileURLToPath(import.meta.url));
const baseUrl = process.env.DOUBLE_TILE_BASE_URL || 'http://127.0.0.1:4337/double-tile/';
const debugPort = Number(process.env.CHROME_DEBUG_PORT || 9236);
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const deadline = Date.now() + 8000;
let targets;
while (Date.now() < deadline) {
  try {
    targets = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
    if (targets.some((target) => target.type === 'page')) break;
  } catch {}
  await wait(80);
}
const page = targets?.find((target) => target.type === 'page');
if (!page) throw new Error(`No Chrome page target on CDP port ${debugPort}`);

const socket = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
let requestId = 0;
const pending = new Map();
const runtimeErrors = [];
socket.onmessage = (event) => {
  const message = JSON.parse(event.data);
  if (message.method === 'Runtime.exceptionThrown') runtimeErrors.push(message.params.exceptionDetails.text || 'exception');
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
const until = async (expression, timeoutMs = 10000) => {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    if (await evaluate(expression)) return;
    await wait(70);
  }
  throw new Error(`Timed out waiting for ${expression}`);
};
const setViewport = (width, height) => send('Emulation.setDeviceMetricsOverride', {
  width, height, deviceScaleFactor: 1, mobile: true, screenWidth: width, screenHeight: height
});
const setOffline = (offline) => send('Network.emulateNetworkConditions', {
  offline, latency: 0, downloadThroughput: offline ? 0 : -1, uploadThroughput: offline ? 0 : -1,
  connectionType: offline ? 'none' : 'wifi'
});
const touch = async (type, x, y) => {
  const touchPoints = type === 'touchEnd' ? [] : [{ id: 1, x, y, radiusX: 2, radiusY: 2, force: 1 }];
  await send('Input.dispatchTouchEvent', { type, touchPoints });
  await wait(type === 'touchStart' ? 60 : 75);
};
const tapSelector = async (selector) => {
  const point = await evaluate(`(() => { const r = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; })()`);
  await touch('touchStart', point.x, point.y);
  await touch('touchEnd', point.x, point.y);
  return [Math.round(point.x), Math.round(point.y)];
};
const tapTile = async (id) => {
  const point = await evaluate(`(() => { const e=document.querySelector('.tile[data-tile-id="${id}"]'); if(!e) throw new Error('missing tile ${id}'); const r=e.getBoundingClientRect(); return {label:e.getAttribute('aria-label'),x:r.x+r.width/2,y:r.y+r.height/2}; })()`);
  if (point.label.includes('covered')) throw new Error(`Tile ${id} is covered: ${point.label}`);
  await touch('touchStart', point.x, point.y);
  await touch('touchEnd', point.x, point.y);
  return { id, label: point.label, point: [Math.round(point.x), Math.round(point.y)] };
};
const screenshot = async (file) => {
  const result = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  const bytes = Buffer.from(result.data, 'base64');
  fs.writeFileSync(path.join(outputDirectory, file), bytes);
  return { file, sha256: crypto.createHash('sha256').update(bytes).digest('hex'), bytes: bytes.length };
};
const inspect = async () => evaluate(`(() => {
  const box=(element)=>{const r=element.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom};};
  const tiles=[...document.querySelectorAll('.tile')].map((element)=>({id:element.dataset.tileId,label:element.getAttribute('aria-label'),...box(element)}));
  return {
    viewport:{width:innerWidth,height:innerHeight},
    homeHidden:document.querySelector('#homeScreen').hidden,
    gameHidden:document.querySelector('#gameScreen').hidden,
    level:document.querySelector('#levelValue').textContent,
    score:document.querySelector('#scoreValue').textContent,
    matches:document.querySelector('#matchesValue').textContent,
    resultVisible:!document.querySelector('#resultModal').hidden,
    board:box(document.querySelector('#board')),
    stage:box(document.querySelector('#boardStage')),
    tileCount:tiles.length,
    tileUnion:tiles.length?{left:Math.min(...tiles.map(t=>t.x)),top:Math.min(...tiles.map(t=>t.y)),right:Math.max(...tiles.map(t=>t.right)),bottom:Math.max(...tiles.map(t=>t.bottom))}:null,
    tiles,
    boosters:[...document.querySelectorAll('.booster-button')].map(box),
    controller:navigator.serviceWorker.controller?.scriptURL||null
  };
})()`);

try {
  fs.mkdirSync(outputDirectory, { recursive: true });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await setViewport(346, 640);
  await send('Page.navigate', { url: baseUrl });
  await until("document.readyState==='complete' && document.querySelector('#playButton')");
  await evaluate("localStorage.clear(); sessionStorage.clear()");
  await send('Page.reload', { ignoreCache: true });
  await until("document.readyState==='complete' && document.querySelector('#playButton')");
  await until("navigator.serviceWorker?.getRegistration().then(registration=>Boolean(registration?.active))", 12000);
  let serviceWorker = await evaluate("navigator.serviceWorker.getRegistration().then(registration=>({active:registration?.active?.state||null,scope:registration?.scope||null,controlled:Boolean(navigator.serviceWorker.controller)}))");
  if (!serviceWorker.controlled) {
    await send('Page.navigate', { url: baseUrl });
    await until("document.readyState==='complete' && document.querySelector('#playButton')");
    await setViewport(346, 640);
    await until('Boolean(navigator.serviceWorker.controller)', 8000);
    serviceWorker = await evaluate("navigator.serviceWorker.getRegistration().then(registration=>({active:registration?.active?.state||null,scope:registration?.scope||null,controlled:Boolean(navigator.serviceWorker.controller)}))");
  }
  const shellCaches = await evaluate('caches.keys()');
  if (!shellCaches.includes('double-tile-shell-v23')) throw new Error(`Expected v23 shell cache; found ${JSON.stringify(shellCaches)}`);

  await setOffline(true);
  await send('Page.navigate', { url: baseUrl });
  await until("document.readyState==='complete' && document.querySelector('#playButton')");
  await setViewport(346, 640);
  await until('Boolean(navigator.serviceWorker.controller)');
  await wait(160);
  const offlineHome = await inspect();
  const screenshots = [await screenshot('offline-home-346x640.png')];
  const homeTap = await tapSelector('#playButton');
  await until("!document.querySelector('#gameScreen').hidden && document.querySelectorAll('.tile').length===6");
  await setViewport(346, 640);
  await wait(140);
  const initialLevel1 = await inspect();
  screenshots.push(await screenshot('level1-opening-offline-346x640.png'));

  const firstPair = [await tapTile(4), await tapTile(5)];
  await until("document.querySelectorAll('#board .tile.is-clearing').length===0");
  await until("document.querySelector('#scoreValue').textContent==='240'", 5000);
  const firstPairAtSourceViewport = await inspect();
  screenshots.push(await screenshot('level1-unlocked-row-346x640.png'));
  await setViewport(320, 568);
  await wait(250);
  const firstPairAtCompactViewport = await inspect();
  screenshots.push(await screenshot('level1-unlocked-row-320x568.png'));
  const compactUnlockedTilesInsideViewport = firstPairAtCompactViewport.tiles.every((tile) => tile.x >= 0 && tile.right <= 320 && tile.y >= 0 && tile.bottom <= 568);
  if (!compactUnlockedTilesInsideViewport) throw new Error(`Compact viewport clips an unlocked tutorial tile: ${JSON.stringify(firstPairAtCompactViewport.tiles)}`);
  await setViewport(346, 640);
  await wait(180);
  const secondPair = [await tapTile(0), await tapTile(3)];
  await until("document.querySelectorAll('#board .tile.is-clearing').length===0");
  await until("document.querySelector('#scoreValue').textContent==='398'", 5000);
  await wait(100);
  const finalPairAtSourceViewport = await inspect();
  screenshots.push(await screenshot('level1-final-pair-346x640.png'));

  await setViewport(320, 568);
  await wait(250);
  const finalPairAtCompactViewport = await inspect();
  screenshots.push(await screenshot('level1-final-pair-320x568.png'));
  const compactTilesInsideViewport = finalPairAtCompactViewport.tiles.every((tile) => tile.x >= 0 && tile.right <= 320 && tile.y >= 0 && tile.bottom <= 568);
  const compactBoostersInsideViewport = finalPairAtCompactViewport.boosters.every((rect) => rect.x >= 0 && rect.right <= 320 && rect.y >= 0 && rect.bottom <= 568);
  if (!compactTilesInsideViewport) throw new Error(`Compact viewport clips a tutorial tile: ${JSON.stringify(finalPairAtCompactViewport.tiles)}`);
  if (!compactBoostersInsideViewport) throw new Error(`Compact viewport clips a booster: ${JSON.stringify(finalPairAtCompactViewport.boosters)}`);

  const finalPair = [await tapTile(1), await tapTile(2)];
  await until("!document.querySelector('#resultModal').hidden && document.querySelector('#resultScore').textContent==='720'", 7000);
  const result = await inspect();
  screenshots.push(await screenshot('level1-result-offline-320x568.png'));
  if (runtimeErrors.length) throw new Error(`Runtime errors: ${runtimeErrors.join(' | ')}`);

  const report = {
    date: new Date().toISOString(),
    chrome: (await send('Browser.getVersion')).product,
    environment: { sourceReferenceViewport: [346, 640], viewports: [[346,640],[320,568]], dpr: 1, input: 'CDP touchStart/touchEnd at live button/tile centers; mobile emulation, not a physical Android handset' },
    sourceBasis: { firstParty: 'Google Play description says matching identical pairs, Hint/Shuffle and offline play; source screenshots are not available as pixels. Existing KHG recording is 346x640 and third-party, not official footage.' },
    offlineReplay: { networkMode: 'offline through CDP Network.emulateNetworkConditions', serviceWorker, shellCaches, offlineHome, homeTap, initialLevel1, firstPair, firstPairAtSourceViewport, firstPairAtCompactViewport, compactUnlockedTilesInsideViewport, secondPair, finalPairAtSourceViewport, finalPairAtCompactViewport, compactTilesInsideViewport, compactBoostersInsideViewport, finalPair, result },
    screenshots,
    uncaughtRuntimeErrors: runtimeErrors
  };
  fs.writeFileSync(path.join(outputDirectory, 'replay.json'), JSON.stringify(report, null, 2) + '\n');
  fs.writeFileSync(path.join(outputDirectory, 'SHA256SUMS.txt'), screenshots.map((shot) => `${shot.sha256}  ${shot.file}`).join('\n') + '\n');
  console.log(JSON.stringify(report, null, 2));
} finally {
  await setOffline(false).catch(() => {});
  socket.close();
}
