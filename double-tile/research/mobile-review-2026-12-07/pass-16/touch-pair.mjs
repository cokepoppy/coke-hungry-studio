import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const outputDir = dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.CHROME_DEBUG_PORT || 19254);
const baseUrl = process.env.DOUBLE_TILE_BASE_URL || 'http://127.0.0.1:4338/double-tile/';
const targetResponse = await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(baseUrl)}`, { method: 'PUT' });
if (!targetResponse.ok) throw new Error(`Could not create Chrome target: ${targetResponse.status}`);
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
  if (message.method === 'Runtime.exceptionThrown') runtimeErrors.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
  if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') runtimeErrors.push(message.params.args.map((arg) => arg.value || arg.description || '').join(' '));
  if (!message.id || !pending.has(message.id)) return;
  const { resolve, reject, timer } = pending.get(message.id);
  clearTimeout(timer);
  pending.delete(message.id);
  message.error ? reject(new Error(message.error.message)) : resolve(message.result || {});
});

function send(method, params = {}) {
  const id = ++commandId;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => { pending.delete(id); reject(new Error(`Timed out waiting for ${method}`)); }, 10000);
    pending.set(id, { resolve, reject, timer });
    socket.send(JSON.stringify({ id, method, params }));
  });
}

async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  return result.result?.value;
}

async function waitFor(expression, timeoutMs = 10000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (await evaluate(expression)) return;
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  throw new Error(`Timed out waiting for ${expression}`);
}

async function touch(point) {
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...point, id: 1, radiusX: 2, radiusY: 2, force: 1 }] });
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

async function capture(name) {
  const result = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  const png = Buffer.from(result.data, 'base64');
  await writeFile(join(outputDir, name), png);
  return { file: name, sha256: createHash('sha256').update(png).digest('hex') };
}

try {
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true, screenWidth: 390, screenHeight: 844 });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await send('Page.navigate', { url: baseUrl });
  await waitFor("document.readyState === 'complete' && document.querySelector('#playButton')");
  await evaluate("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('hungrystudio-double-tile-v1', JSON.stringify({level:2,music:false,sound:false,voice:false}))");
  await send('Page.reload', { ignoreCache: true });
  await waitFor("document.readyState === 'complete' && document.querySelector('#playButton')");
  const play = await evaluate("(() => { const r=document.querySelector('#playButton').getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; })()");
  await touch(play);
  await waitFor("!document.querySelector('#gameScreen').hidden && document.querySelectorAll('#board .tile').length === 56");

  const newFrameTile = await evaluate("(() => { const button=document.querySelector('#board .tile[data-tile-id=\"0\"]'); const r=button.getBoundingClientRect(); const point={x:r.x+r.width/2,y:r.y+r.height/2}; return {id:button.dataset.tileId,label:button.getAttribute('aria-label'),className:button.className,point,hitId:document.elementFromPoint(point.x,point.y)?.closest('.tile')?.dataset.tileId,backgroundImage:getComputedStyle(button).backgroundImage,frameX:button.style.getPropertyValue('--source-frame-x'),frameY:button.style.getPropertyValue('--source-frame-y')}; })()");
  if (!newFrameTile.className.includes('has-source-frame') || !newFrameTile.label.endsWith(', available') || newFrameTile.hitId !== '0') throw new Error(`New source-frame tile is not a touch target: ${JSON.stringify(newFrameTile)}`);
  await touch(newFrameTile.point);
  await waitFor("document.querySelector('#board .tile[data-tile-id=\"0\"]')?.classList.contains('is-selected')");
  const newFrameSelected = await capture('local-390x844-new-source-frame-tile-selected.png');
  await touch(newFrameTile.point);
  await waitFor("!document.querySelector('#board .tile[data-tile-id=\"0\"]')?.classList.contains('is-selected')");

  const opening = await evaluate("(() => { const button=document.querySelector('#board .tile[data-tile-id=\"31\"]'); const rect=button.getBoundingClientRect(); const centerHit=document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2)?.closest('.tile'); const touchPoint={x:rect.x+rect.width/2,y:rect.y+10}; const hit=document.elementFromPoint(touchPoint.x,touchPoint.y)?.closest('.tile'); return {level:document.querySelector('#levelValue').textContent,tiles:document.querySelectorAll('#board .tile').length,targetId:button.dataset.tileId,label:button.getAttribute('aria-label'),className:button.className,rect:{x:rect.x,y:rect.y,width:rect.width,height:rect.height},centerHitId:centerHit?.dataset.tileId,touchPoint,hitId:hit?.dataset.tileId}; })()");
  if (!opening.className.includes('has-source-sprite') || !opening.label.endsWith(', available') || opening.hitId !== '31') throw new Error(`Source frame tile is not a touch target: ${JSON.stringify(opening)}`);
  await touch(opening.touchPoint);
  await waitFor("document.querySelector('#board .tile[data-tile-id=\"31\"]')?.classList.contains('is-selected')");
  const selected = await capture('local-390x844-source-frame-selected.png');

  const match = await evaluate("(() => { const options=[...document.querySelectorAll('#board .tile:not(.is-covered)')].filter(tile=>tile.dataset.tileId!=='31'&&tile.getAttribute('aria-label').startsWith('H-blue tile')); const button=options.find(tile=>{const r=tile.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('.tile')===tile}); if(!button)return null;const r=button.getBoundingClientRect();return{id:button.dataset.tileId,x:r.x+r.width/2,y:r.y+r.height/2,label:button.getAttribute('aria-label')}; })()");
  if (!match) throw new Error('No exposed H-blue pair available for the source frame target');
  await touch({ x: match.x, y: match.y });
  await waitFor("document.querySelector('#board .tile[data-tile-id=\"31\"]')?.classList.contains('is-clearing')");
  await waitFor("document.querySelectorAll('#board .tile').length === 54 && document.querySelector('#scoreValue').textContent === '240'");
  const cleared = await evaluate("({remaining:document.querySelectorAll('#board .tile').length,score:document.querySelector('#scoreValue').textContent,matches:document.querySelector('#matchesValue').textContent})");
  const after = await capture('local-390x844-source-frame-pair-cleared.png');
  const cache = await evaluate("(async()=>{const keys=await caches.keys();const found={};for(const path of ['tile-40.png','tile-41.png','tile-42.png','tile-43.png','tile-52.png','tile-53.png','tile-54.png','tile-55.png','frame-12.6817s.png']){const url=new URL('./assets/source-level2/'+path,location.href).href;found[path]=false;for(const key of keys){const cache=await caches.open(key);if(await cache.match(url)){found[path]=true;break;}}}return{keys,found};})()");
  const result = { browser: await evaluate('navigator.userAgent'), viewport: { width: 390, height: 844, dpr: await evaluate('devicePixelRatio') }, touchEmulation: true, physicalAndroid: false, cache, newFrameTile, newFrameSelected, opening, selected, matchingTile: match, cleared, after, runtimeErrors };
  await writeFile(join(outputDir, 'touch-pair.json'), JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify(result, null, 2));
} finally {
  socket.close();
}
