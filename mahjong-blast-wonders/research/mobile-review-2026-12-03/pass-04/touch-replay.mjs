import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';

const baseUrl = process.env.MAHJONG_BASE_URL || 'http://127.0.0.1:4244/mahjong-blast-wonders/';
const cdpPort = Number(process.env.CHROME_DEBUG_PORT || 19254);
const outputDir = dirname(new URL(import.meta.url).pathname);
await mkdir(outputDir, { recursive: true });

const targetResponse = await fetch(`http://127.0.0.1:${cdpPort}/json/new?${encodeURIComponent(baseUrl)}`, { method: 'PUT' });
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
  if (message.method === 'Runtime.exceptionThrown') runtimeErrors.push(message.params.exceptionDetails.text);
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
      reject(new Error(`Timed out waiting for ${method}`));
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

async function waitFor(expression, timeoutMs = 6000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    const value = await evaluate(expression);
    if (value) return value;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error(`Timed out waiting for page expression: ${expression}`);
}

async function screenshot(name) {
  const image = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
  const png = Buffer.from(image.data, 'base64');
  await writeFile(join(outputDir, name), png);
  return { file: name, sha256: createHash('sha256').update(png).digest('hex') };
}

async function tap(x, y) {
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1, radiusX: 1, radiusY: 1, force: 1 }] });
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await new Promise((resolve) => setTimeout(resolve, 65));
}

await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
await send('Page.navigate', { url: baseUrl });
await waitFor("document.readyState === 'complete'");
await evaluate("localStorage.setItem('coke-hungry-mahjong-blast-wonders-v1', JSON.stringify({level:2, music:false, sound:false, tutorialDone:true}))");
await send('Page.reload', { ignoreCache: true });
await waitFor("document.querySelector('#playButton') && !document.querySelector('#homeScreen').hidden");
const userAgent = await evaluate('navigator.userAgent');
const viewport = await evaluate('({width:innerWidth,height:innerHeight,dpr:devicePixelRatio,maxTouchPoints:navigator.maxTouchPoints})');
const playRect = await evaluate("(()=>{const r=document.querySelector('#playButton').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()");
await tap(playRect.x, playRect.y);
await waitFor("!document.querySelector('#gameScreen').hidden && document.querySelectorAll('#board .tile').length === 96");

const opening = await evaluate("({level:document.querySelector('#levelValue').textContent,score:document.querySelector('#scoreValue').textContent,matches:document.querySelector('#matchesValue').textContent,tileCount:document.querySelectorAll('#board .tile').length,freeCount:document.querySelectorAll('#board .tile.is-open').length,board:(()=>{const r=document.querySelector('#board').getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height}})()})");
opening.screenshot = await screenshot('level-2-opening-390x844.png');

const pairs = [];
for (let index = 0; index < 3; index += 1) {
  const candidate = await evaluate(`(()=>{const tiles=[...document.querySelectorAll('#board .tile.is-open')].map((el)=>{const r=el.getBoundingClientRect();return{id:el.dataset.tileId,label:el.getAttribute('aria-label').replace(/, free to match$/,''),x:r.x+r.width/2,y:r.y+r.height/2}});const groups=new Map();for(const tile of tiles){const list=groups.get(tile.label)||[];list.push(tile);groups.set(tile.label,list)}for(const list of groups.values())if(list.length>=2)return list.slice(0,2);return null})()`);
  if (!candidate) throw new Error(`No free identical pair at sequence index ${index + 1}`);
  await tap(candidate[0].x, candidate[0].y);
  await tap(candidate[1].x, candidate[1].y);
  let tweenScreenshot;
  let tweenCaptureWaitMs;
  if (index === 2) {
    tweenCaptureWaitMs = 555;
    await new Promise((resolve) => setTimeout(resolve, tweenCaptureWaitMs));
    tweenScreenshot = await screenshot('level-2-third-pair-score-tween-390x844.png');
    await new Promise((resolve) => setTimeout(resolve, 625));
  } else {
    await new Promise((resolve) => setTimeout(resolve, 1030));
  }
  const state = await evaluate("(()=>{const open=[...document.querySelectorAll('#board .tile.is-open')];const faces=new Map();for(const tile of open){const name=tile.getAttribute('aria-label').replace(/, free to match$/,'');faces.set(name,(faces.get(name)||0)+1)}const combo=document.querySelector('#comboBanner');return {score:Number(document.querySelector('#scoreValue').textContent),matches:Number(document.querySelector('#matchesValue').textContent),remainingTiles:document.querySelectorAll('#board .tile').length,combo:combo.textContent.trim(),comboVisible:combo.classList.contains('show'),openTiles:open.length,availablePairs:[...faces.values()].reduce((sum,count)=>sum+Math.floor(count/2),0)}})()");
  const pair = { tileIds: candidate.map((tile) => tile.id), face: candidate[0].label, ...state };
  if (tweenScreenshot) {
    pair.tweenScreenshot = tweenScreenshot;
    pair.tweenCaptureWaitMs = tweenCaptureWaitMs;
  }
  pairs.push(pair);
  if (index === 0) pair.screenshot = await screenshot('level-2-after-first-pair-390x844.png');
  if (index === 1) pair.screenshot = await screenshot('level-2-after-second-pair-390x844.png');
  if (index === 2) pair.screenshot = await screenshot('level-2-after-third-pair-390x844.png');
}

const result = {
  date: new Date().toISOString(),
  url: baseUrl,
  browser: { userAgent, cdpPort, viewport, touchInput: true, physicalHandset: false },
  opening,
  pairs,
  runtimeErrors,
  status: runtimeErrors.length === 0 && pairs.map((pair) => pair.score).join(',') === '30,70,120' ? 'score-check-passed' : 'needs-review'
};
await writeFile(join(outputDir, 'touch-replay.json'), `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify(result, null, 2));
socket.close();
