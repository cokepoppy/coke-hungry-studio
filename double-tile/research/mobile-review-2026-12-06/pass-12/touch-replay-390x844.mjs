import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const outputDir = dirname(fileURLToPath(import.meta.url));
const baseUrl = process.env.DOUBLE_TILE_BASE_URL || 'http://127.0.0.1:4338/double-tile/';
const cdpPort = Number(process.env.CHROME_DEBUG_PORT || 19261);
const targetResponse = await fetch('http://127.0.0.1:' + cdpPort + '/json/new?' + encodeURIComponent(baseUrl), { method: 'PUT' });
if (!targetResponse.ok) throw new Error('Could not create Chrome target: ' + targetResponse.status);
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
  if (message.method === 'Runtime.exceptionThrown') {
    const details = message.params.exceptionDetails;
    runtimeErrors.push(details.exception?.description || details.text);
  }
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
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error('Timed out waiting for ' + method));
    }, 10000);
    pending.set(id, { resolve, reject, timer });
    socket.send(JSON.stringify({ id, method, params }));
  });
}

async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
  return result.result?.value;
}

async function waitFor(expression, timeoutMs = 10000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (await evaluate(expression)) return;
    await new Promise((resolve) => setTimeout(resolve, 80));
  }
  throw new Error('Timed out waiting for page expression: ' + expression);
}

async function tap(x, y, settleMs = 80) {
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1, radiusX: 2, radiusY: 2, force: 1 }] });
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  if (settleMs) await new Promise((resolve) => setTimeout(resolve, settleMs));
}

async function screenshot(name) {
  const image = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  const png = Buffer.from(image.data, 'base64');
  await writeFile(join(outputDir, name), png);
  return { file: name, sha256: createHash('sha256').update(png).digest('hex') };
}

async function inspect() {
  return evaluate("(() => { const box=(e)=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}}; const tiles=[...document.querySelectorAll('#board .tile')].map(e=>({id:e.dataset.tileId,label:e.getAttribute('aria-label'),...box(e)})); return {viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio,maxTouchPoints:navigator.maxTouchPoints}, level:document.querySelector('#levelValue').textContent,score:document.querySelector('#scoreValue').textContent,matches:document.querySelector('#matchesValue').textContent,board:box(document.querySelector('#board')),tileCount:tiles.length,freeCount:tiles.filter(t=>t.label.endsWith(', available')).length,tileUnion:tiles.length?{left:Math.min(...tiles.map(t=>t.x)),top:Math.min(...tiles.map(t=>t.y)),right:Math.max(...tiles.map(t=>t.right)),bottom:Math.max(...tiles.map(t=>t.bottom))}:null,tiles}; })()");
}

await send('Page.enable');
await send('Runtime.enable');
await send('Network.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true, screenWidth: 390, screenHeight: 844 });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
await send('Page.navigate', { url: baseUrl });
await waitFor("document.readyState === 'complete' && document.querySelector('#playButton')");
await evaluate('navigator.serviceWorker.ready.then(() => true)');
await waitFor('navigator.serviceWorker.controller !== null', 5000).catch(() => {});
await evaluate("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('hungrystudio-double-tile-v1', JSON.stringify({level:2,music:false,sound:false,voice:false}))");
await send('Page.reload', { ignoreCache: true });
await waitFor("document.readyState === 'complete' && document.querySelector('#playButton')");
const playPoint = await evaluate("(() => {const r=document.querySelector('#playButton').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()");
await tap(playPoint.x, playPoint.y);
await waitFor("!document.querySelector('#gameScreen').hidden && document.querySelectorAll('#board .tile').length === 56");
await new Promise((resolve) => setTimeout(resolve, 200));

const states = [];
let current = await inspect();
current.capture = await screenshot('local-390x844-level2-opening-390x844.png');
states.push(current);

for (let index = 0; index < 3; index += 1) {
  const pair = await evaluate("(() => {const tiles=[...document.querySelectorAll('#board .tile:not(.is-covered)')].map(e=>{const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,hit=document.elementFromPoint(x,y)?.closest('.tile');return{id:e.dataset.tileId,label:e.getAttribute('aria-label').replace(/, available$/,''),x,y,targetable:hit?.dataset.tileId===e.dataset.tileId}}).filter(tile=>tile.targetable);const groups=new Map();for(const tile of tiles){const list=groups.get(tile.label)||[];list.push(tile);groups.set(tile.label,list)}for(const list of groups.values())if(list.length>=2)return list.slice(0,2);return null})()");
  if (!pair) throw new Error('No legal free pair at index ' + index);
  await tap(pair[0].x, pair[0].y);
  await tap(pair[1].x, pair[1].y, 0);
  let effectCaptures;
  if (index < 2) {
    await new Promise((resolve) => setTimeout(resolve, 200));
    effectCaptures = [{ offsetMs: 200, ...await screenshot('local-390x844-match-' + (index + 1) + '-after-200ms-390x844.png') }];
  }
  let comboCaptures;
  if (index === 2) {
    comboCaptures = [];
    for (const offset of [200, 600, 1000]) {
      await new Promise((resolve) => setTimeout(resolve, offset - (comboCaptures.length ? [200, 600, 1000][comboCaptures.length - 1] : 0)));
      comboCaptures.push({ offsetMs: offset, ...await screenshot('local-390x844-combo-after-' + offset + 'ms-390x844.png') });
    }
  }
  await waitFor("document.querySelectorAll('#board .tile.is-clearing').length === 0");
  await new Promise((resolve) => setTimeout(resolve, 80));
  const expectedSettledScore = ['240', '240', '520'][index];
  await waitFor("document.querySelector('#scoreValue').textContent === '" + expectedSettledScore + "'");
  if (index === 0) await new Promise((resolve) => setTimeout(resolve, 350));
  current = await inspect();
  current.clearedPair = {
    ids: pair.map((tile) => tile.id),
    label: pair[0].label,
    touchCentersCss: pair.map((tile) => ({ id: tile.id, x: tile.x, y: tile.y })),
    eventSequence: ['touchStart', 'touchEnd']
  };
  if (effectCaptures) current.effectCaptures = effectCaptures;
  if (comboCaptures) current.comboCaptures = comboCaptures;
  if (index === 0 || index === 1 || index === 2) current.capture = await screenshot('local-390x844-level2-after-pair-' + (index + 1) + '-390x844.png');
  states.push(current);
}

const worker = await evaluate("navigator.serviceWorker.getRegistration().then(async r=>({active:r?.active?.state||null,scope:r?.scope||null,controlled:Boolean(navigator.serviceWorker.controller),caches:await caches.keys()}))");
let offlineReplay = { status: 'not-tested', note: 'Service Worker did not control the page at the gameplay checkpoint.' };
if (worker.controlled) {
  try {
    await send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0, connectionType: 'none' });
    await send('Page.reload', { ignoreCache: true });
    await waitFor("document.readyState === 'complete' && document.querySelector('#playButton') && document.querySelector('#gameScreen').hidden", 8000);
    const offlinePlayPoint = await evaluate("(() => {const r=document.querySelector('#playButton').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()");
    await tap(offlinePlayPoint.x, offlinePlayPoint.y);
    await waitFor("!document.querySelector('#gameScreen').hidden && document.querySelectorAll('#board .tile').length === 56", 8000);
    const offlineState = await inspect();
    offlineState.capture = await screenshot('local-390x844-offline-opening-390x844.png');
    offlineReplay = { status: 'offline-level2-opened-from-v35-cache', state: offlineState };
  } catch (error) {
    offlineReplay = { status: 'offline-replay-failed', error: String(error) };
  } finally {
    await send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1, connectionType: 'wifi' });
  }
}
const expected = states.map((state) => state.score).join(',');
const visibleMatches = states.map((state) => state.matches).join(',');
const result = {
  date: new Date().toISOString(),
  source: { video: 'https://www.youtube.com/watch?v=SMKgqPO_QaE', rendition: 'itag 230 / HLS / 346x640 / 29 fps; five local segments cover 25.3290 seconds', sourceVideoIsThirdParty: true },
  browser: { cdpPort, userAgent: await evaluate('navigator.userAgent'), viewport: states[0].viewport, touchInput: true, physicalHandset: false },
  serviceWorker: worker,
  offlineReplay,
  states,
  runtimeErrors,
  status: runtimeErrors.length === 0 && expected === '0,240,240,520' && visibleMatches === '3,4,5,4' ? 'source-level2-hud-and-score-check-passed' : 'needs-review'
};
await writeFile(join(outputDir, 'touch-replay-390x844.json'), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
socket.close();
