import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const outDir = dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.CHROME_DEBUG_PORT || 19294);
const baseUrl = process.env.DOUBLE_TILE_BASE_URL || 'http://127.0.0.1:4338/double-tile/';
const files = ['tile-40.png', 'tile-41.png', 'tile-42.png', 'tile-43.png', 'tile-52.png', 'tile-53.png', 'tile-54.png', 'tile-55.png', 'frame-12.6817s.png'];
const response = await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(baseUrl)}`, { method: 'PUT' });
if (!response.ok) throw new Error(`Could not create target: ${response.status}`);
const target = await response.json();
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });

let id = 0;
const pending = new Map();
const runtimeErrors = [];
socket.addEventListener('message', (event) => {
  const message = JSON.parse(String(event.data));
  if (message.method === 'Runtime.exceptionThrown') runtimeErrors.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
  if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') runtimeErrors.push(message.params.args.map((arg) => arg.value || arg.description || '').join(' '));
  if (!message.id || !pending.has(message.id)) return;
  const { resolve, reject, timer } = pending.get(message.id);
  clearTimeout(timer); pending.delete(message.id);
  message.error ? reject(new Error(message.error.message)) : resolve(message.result || {});
});
function send(method, params = {}) {
  const command = ++id;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => { pending.delete(command); reject(new Error(`Timed out: ${method}`)); }, 10000);
    pending.set(command, { resolve, reject, timer });
    socket.send(JSON.stringify({ id: command, method, params }));
  });
}
async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  return result.result?.value;
}
async function waitFor(expression) {
  const started = Date.now();
  while (Date.now() - started < 15000) {
    if (await evaluate(expression)) return;
    await new Promise((resolve) => setTimeout(resolve, 80));
  }
  throw new Error(`Timed out waiting for ${expression}`);
}
async function touch(point) {
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...point, id: 1, radiusX: 2, radiusY: 2, force: 1 }] });
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}
async function tap(selector, yOffset = 0) {
  const point = await evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2+(${Number(yOffset)})};})()`);
  await touch(point);
}
async function screenshot(name) {
  const result = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  const png = Buffer.from(result.data, 'base64');
  await writeFile(join(outDir, name), png);
  return { file: name, sha256: createHash('sha256').update(png).digest('hex') };
}

try {
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true, screenWidth: 390, screenHeight: 844 });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await send('Page.navigate', { url: baseUrl });
  await waitFor("document.readyState==='complete' && document.querySelector('#playButton')");
  await evaluate("localStorage.clear();sessionStorage.clear();localStorage.setItem('hungrystudio-double-tile-v1',JSON.stringify({level:2,music:false,sound:false,voice:false}))");
  await send('Page.reload', { ignoreCache: true });
  await waitFor("document.readyState==='complete' && document.querySelector('#playButton')");
  await new Promise((resolve) => setTimeout(resolve, 250));
  await tap('#playButton');
  await waitFor("!document.querySelector('#gameScreen').hidden && document.querySelectorAll('#board .tile').length===56");
  await evaluate('navigator.serviceWorker.ready');
  await send('Page.reload', { ignoreCache: true });
  await waitFor("document.readyState==='complete' && document.querySelector('#playButton')");
  if (!(await evaluate('!!navigator.serviceWorker.controller'))) {
    await send('Page.navigate', { url: baseUrl });
    await waitFor("document.readyState==='complete' && document.querySelector('#playButton') && !!navigator.serviceWorker.controller");
  }
  await tap('#playButton');
  await waitFor("!document.querySelector('#gameScreen').hidden && document.querySelectorAll('#board .tile').length===56");
  await waitFor('!!navigator.serviceWorker.controller');
  const online = await evaluate(`(async()=>{const keys=await caches.keys();const urls=${JSON.stringify(files)};const assets={};for(const name of urls){const url=new URL('./assets/source-level2/'+name,location.href).href;assets[name]=await fetch(url).then(r=>r.ok&&r.headers.get('content-type')?.includes('image')).catch(()=>false)}return{keys,controller:!!navigator.serviceWorker.controller,assets}})()`);
  if (!online.keys.includes('double-tile-shell-v45') || Object.values(online.assets).some((value) => !value)) throw new Error(`Online shell missing cached assets: ${JSON.stringify(online)}`);
  await send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0, connectionType: 'none' });
  await send('Page.reload', { ignoreCache: true });
  await waitFor("document.readyState==='complete' && document.querySelector('#playButton')");
  await tap('#playButton');
  await waitFor("!document.querySelector('#gameScreen').hidden && document.querySelectorAll('#board .tile').length===56");
  const offlineState = await evaluate(`(async()=>({level:document.querySelector('#levelValue').textContent,tiles:document.querySelectorAll('#board .tile').length,sourceSprites:[...document.querySelectorAll('#board .tile.has-source-sprite')].map(e=>e.dataset.tileId),sourceFrameSprites:[...document.querySelectorAll('#board .tile.has-source-frame')].map(e=>e.dataset.tileId),loadedAssets:await Promise.all(${JSON.stringify(files)}.map(async name=>{const r=await fetch('./assets/source-level2/'+name);return{name,ok:r.ok}})),cacheKeys:await caches.keys()}))()`);
  const ok = offlineState.sourceSprites.length === 56 && offlineState.sourceFrameSprites.length === 48 && offlineState.loadedAssets.every((asset) => asset.ok) && offlineState.tiles === 56;
  if (!ok) throw new Error(`Offline game/sprites incomplete: ${JSON.stringify(offlineState)}`);
  await tap('#board .tile[data-tile-id="0"]');
  await waitFor("document.querySelector('#board .tile[data-tile-id=\"0\"]')?.classList.contains('is-selected')");
  await tap('#board .tile[data-tile-id="0"]');
  await waitFor("!document.querySelector('#board .tile[data-tile-id=\"0\"]')?.classList.contains('is-selected')");
  // The center of H-blue (31) is overlapped by the lower candy tile; its top
  // edge is exposed and is the source-visible legal touch area.
  await tap('#board .tile[data-tile-id="31"]', -16.5);
  await waitFor("document.querySelector('#board .tile[data-tile-id=\"31\"]')?.classList.contains('is-selected')");
  await tap('#board .tile[data-tile-id="47"]');
  await waitFor("document.querySelectorAll('#board .tile').length===54 && document.querySelector('#scoreValue').textContent==='240'");
  const matchState = await evaluate("({tiles:document.querySelectorAll('#board .tile').length,score:document.querySelector('#scoreValue').textContent,matches:document.querySelector('#matchesValue').textContent})");
  const capture = await screenshot('offline-level2-source-frame-pair-390x844.png');
  await writeFile(join(outDir, 'offline-check.json'), JSON.stringify({ viewport: { width: 390, height: 844, dpr: 1 }, touchEmulation: true, physicalAndroid: false, online, offlineState, offlinePair: matchState, screenshot: capture, runtimeErrors }, null, 2) + '\n');
  if (runtimeErrors.length) throw new Error(`Runtime errors: ${runtimeErrors.join('; ')}`);
  console.log(JSON.stringify({ online, offlineState, offlinePair: matchState, screenshot: capture, runtimeErrors }, null, 2));
} finally {
  await send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  socket.close();
}
