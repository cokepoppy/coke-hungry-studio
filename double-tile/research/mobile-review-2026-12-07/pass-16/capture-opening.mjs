import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const outputDir = dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.CHROME_DEBUG_PORT || 19254);
const baseUrl = process.env.DOUBLE_TILE_BASE_URL || 'http://127.0.0.1:4338/double-tile/';
const targetResponse = await fetch('http://127.0.0.1:' + port + '/json/new?' + encodeURIComponent(baseUrl), { method: 'PUT' });
if (!targetResponse.ok) throw new Error('Could not create Chrome target: ' + targetResponse.status);
const target = await targetResponse.json();
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener('open', resolve, { once: true });
  socket.addEventListener('error', reject, { once: true });
});
let commandId = 0;
const pending = new Map();
socket.addEventListener('message', (event) => {
  const message = JSON.parse(String(event.data));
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
    const timer = setTimeout(() => reject(new Error('Timed out: ' + method)), 10000);
    pending.set(id, { resolve, reject, timer });
    socket.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
  return result.result?.value;
}
async function waitFor(expression) {
  for (let index = 0; index < 150; index += 1) {
    if (await evaluate(expression)) return;
    await new Promise((resolve) => setTimeout(resolve, 80));
  }
  throw new Error('Timed out waiting: ' + expression);
}
await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 346, height: 640, deviceScaleFactor: 1, mobile: true, screenWidth: 346, screenHeight: 640 });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
await send('Page.navigate', { url: baseUrl });
await waitFor("document.readyState === 'complete' && document.querySelector('#playButton')");
await evaluate("localStorage.clear(); localStorage.setItem('hungrystudio-double-tile-v1', JSON.stringify({level:2,music:false,sound:false,voice:false}))");
await send('Page.reload', { ignoreCache: true });
await waitFor("document.readyState === 'complete' && document.querySelector('#playButton')");
const play = await evaluate("(() => {const r=document.querySelector('#playButton').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()");
await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...play, id: 1, radiusX: 2, radiusY: 2, force: 1 }] });
await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
await waitFor("!document.querySelector('#gameScreen').hidden && document.querySelectorAll('#board .tile').length === 56");
await new Promise((resolve) => setTimeout(resolve, 180));
const image = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
const png = Buffer.from(image.data, 'base64');
const name = 'local-after-346x640.png';
await writeFile(join(outputDir, name), png);
const state = await evaluate("(() => {const box=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}};const tiles=[...document.querySelectorAll('#board .tile')];const tileRects=tiles.map(e=>{const s=getComputedStyle(e);return{id:Number(e.dataset.tileId),label:e.getAttribute('aria-label'),className:e.className,zIndex:s.zIndex,backgroundImage:s.backgroundImage,backgroundPosition:s.backgroundPosition,backgroundSize:s.backgroundSize,frameX:e.style.getPropertyValue('--source-frame-x'),frameY:e.style.getPropertyValue('--source-frame-y'),...box(e)}});return{viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio,maxTouchPoints:navigator.maxTouchPoints},cacheVersion:[...document.querySelectorAll('script[type=module]')].map(e=>e.src),score:document.querySelector('#scoreValue').textContent,matches:document.querySelector('#matchesValue').textContent,tileCount:tiles.length,available:tiles.filter(e=>e.getAttribute('aria-label').endsWith(', available')).length,tileUnion:{left:Math.min(...tiles.map(e=>box(e).x)),top:Math.min(...tiles.map(e=>box(e).y)),right:Math.max(...tiles.map(e=>box(e).right)),bottom:Math.max(...tiles.map(e=>box(e).bottom))},tileRects}})()");
const result = { file: name, sha256: createHash('sha256').update(png).digest('hex'), state };
await writeFile(join(outputDir, 'opening-after-346x640.json'), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
socket.close();
