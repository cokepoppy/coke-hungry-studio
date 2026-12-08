import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const outDir = path.dirname(new URL(import.meta.url).pathname);
const port = Number(process.env.MATCH_OUT_DEBUG_PORT || 9233);
const baseUrl = process.env.MATCH_OUT_BASE_URL || 'http://127.0.0.1:4241/match-out/';
const stage = process.env.PASS_STAGE || 'pass09';
const viewportWidth = Number(process.env.MATCH_OUT_VIEWPORT_WIDTH || 390);
const viewportHeight = Number(process.env.MATCH_OUT_VIEWPORT_HEIGHT || 844);
const viewportLabel = `${viewportWidth}x${viewportHeight}`;
const prefix = `${stage}-level-2`;
const files = [];
const trace = [];
const errors = [];
const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const page = targets.find((entry) => entry.type === 'page');
if (!page) throw new Error(`No Chrome target on ${port}`);
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });

let requestId = 0;
const pending = new Map();
ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.text || 'exception');
  if (message.id && pending.has(message.id)) {
    const request = pending.get(message.id);
    pending.delete(message.id);
    message.error ? request.reject(new Error(message.error.message)) : request.resolve(message.result || {});
  }
};
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++requestId;
  pending.set(id, { resolve, reject });
  ws.send(JSON.stringify({ id, method, params }));
});
const evaluate = async (expression) => {
  const response = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.text);
  return response.result?.value;
};
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const until = async (expression, timeout = 10000) => {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    if (await evaluate(expression)) return;
    await wait(50);
  }
  throw new Error(`Timed out waiting for ${expression}`);
};
const sha256 = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');
const capture = async (name) => {
  const response = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  const bytes = Buffer.from(response.data, 'base64');
  const filename = `${prefix}-${name}-${viewportLabel}.png`;
  fs.writeFileSync(path.join(outDir, filename), bytes);
  const record = { file: filename, sha256: sha256(bytes), bytes: bytes.length };
  files.push(record);
  return record;
};
const touch = async (label, point) => {
  const timestamp = new Date().toISOString();
  trace.push({ label, x: point.x, y: point.y, startedAt: timestamp, method: 'CDP Input.dispatchTouchEvent' });
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: point.x, y: point.y, id: 1, radiusX: 2, radiusY: 2, force: 1 }] });
  await wait(45);
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
};
const stateSnapshot = () => evaluate(`(()=>({
  level:document.querySelector('#levelValue').textContent,
  timer:document.querySelector('#timerValue').textContent,
  goals:[...document.querySelectorAll('.goal-chip')].map((e)=>e.getAttribute('aria-label')),
  objectCount:document.querySelectorAll('.object-item').length,
  filledSlots:document.querySelectorAll('.collection-slot.has-item').length,
  arrivingSlots:document.querySelectorAll('.slot-emoji.is-arriving').length,
  flightCount:document.querySelectorAll('.pick-flight').length,
  flightRect:(()=>{const e=document.querySelector('.pick-flight');if(!e)return null;const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height}})(),
  overflow:document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight
}))()`);

await send('Page.enable');
await send('Runtime.enable');
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Network.setBypassServiceWorker', { bypass: true });
await send('Emulation.setDeviceMetricsOverride', { width: viewportWidth, height: viewportHeight, deviceScaleFactor: 1, mobile: true, screenWidth: viewportWidth, screenHeight: viewportHeight });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
await send('Page.navigate', { url: 'about:blank' });
await until("location.href === 'about:blank'");
await send('Page.navigate', { url: `${baseUrl}?review=${stage}-${viewportLabel}` });
await until("document.readyState === 'complete' && document.querySelector('#playButton')");
await evaluate(`localStorage.setItem('coke-hungry-match-out-v1', JSON.stringify({level:2,best:0,hintCount:3,gloveCount:3,shuffleCount:3,timeCount:3,music:false,sound:false,vibration:false,tutorialSeen:true}))`);
await send('Page.reload');
await until("document.readyState === 'complete' && document.querySelector('#playButton')");
const browser = await send('Browser.getVersion');
const viewport = await evaluate('({width:innerWidth,height:innerHeight,scale:devicePixelRatio})');
const play = await evaluate("(()=>{const r=document.querySelector('#playButton').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()");
await touch('start-level-2', play);
await until("!document.querySelector('#gameScreen').hidden && document.querySelectorAll('.object-item').length===63");
await wait(160);
const opening = await capture('opening');
const openingItems = await evaluate(`(()=>[...document.querySelectorAll('.object-item')].map((e)=>{const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,top=document.elementFromPoint(x,y)?.closest('.object-item');return{id:Number(e.dataset.objectId),family:e.getAttribute('aria-label').split(',')[0],availability:e.classList.contains('is-available')?'available':'covered',layer:Number(e.dataset.layer),sourcePoint:e.dataset.sourcePoint?e.dataset.sourcePoint.split(',').map(Number):null,center294x640:[+(x/innerWidth*294).toFixed(2),+(y/innerHeight*640).toFixed(2)],box294x640:[+(r.width/innerWidth*294).toFixed(2),+(r.height/innerHeight*640).toFixed(2)],centerIsTopmost:top===e}}))()`);

const readFirstBunny = () => evaluate(`(()=>{for(const e of document.querySelectorAll('.object-item.is-available')){if(!e.getAttribute('aria-label').startsWith('Bunny,'))continue;const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,top=document.elementFromPoint(x,y)?.closest('.object-item');if(top!==e)continue;return{id:e.dataset.objectId,x,y,centerX:x,centerY:y,width:r.width,height:r.height}}return null})()`);
const first = await readFirstBunny();
if (!first) throw new Error('No exposed Bunny item found');
await touch(`pick-bunny-${first.id}`, first);
await wait(115);
const midAction = await capture('first-pick-mid-action');
const midState = await stateSnapshot();
await wait(390);
const settledState = await stateSnapshot();
const firstSettled = await capture('first-pick-settled');

const nextBunnies = [];
for (let n = 0; n < 2; n += 1) {
  await until("!document.querySelector('#gameScreen').hidden", 2000);
  const item = await readFirstBunny();
  if (!item) throw new Error(`No exposed Bunny for pick ${n + 2}`);
  nextBunnies.push({ id: item.id, x: item.x, y: item.y });
  await touch(`pick-bunny-${item.id}`, item);
  await wait(430);
}
await until("document.querySelectorAll('.collection-slot.has-item').length===0 && document.querySelector('.goal-chip')?.getAttribute('aria-label')==='Bunny: 15 left'", 5000);
const afterTriple = await capture('after-bunny-triple');
const finalState = await stateSnapshot();
if (errors.length) throw new Error(`Browser exceptions: ${errors.join('; ')}`);

const result = {
  date: new Date().toISOString(),
  stage,
  browser: browser.product,
  viewportCssPx: [viewport.width, viewport.height],
  deviceScaleFactor: viewport.scale,
  input: 'Chrome DevTools Protocol touchStart/touchEnd; 45ms contact per tap',
  firstTap: { id: first.id, x: first.x, y: first.y },
  midAction: midState,
  settledAfterFirstTap: settledState,
  nextBunnyTaps: nextBunnies,
  finalState,
  screenshots: [opening, midAction, firstSettled, afterTriple],
  openingItems,
  touchTrace: trace,
  exceptions: errors,
  note: 'Pass 13 checks the source-mapped Level 2 opening after the goal-chip layout change; this touch path verifies the target decrement and collection-bar behavior.'
};
fs.writeFileSync(path.join(outDir, `${prefix}-replay.json`), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
await send('Network.setBypassServiceWorker', { bypass: false });
ws.close();
