import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

const baseUrl = process.env.BLOCK_BLAST_URL || 'http://127.0.0.1:4246/block-blast-lite/';
const port = Number(process.env.CHROME_DEBUG_PORT || 19254);
const outputDir = new URL('.', import.meta.url).pathname;
await mkdir(outputDir, { recursive: true });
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
const consoleErrors = [];
socket.addEventListener('message', (event) => {
  const message = JSON.parse(String(event.data));
  if (message.method === 'Runtime.exceptionThrown') runtimeErrors.push(message.params.exceptionDetails.text);
  if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') consoleErrors.push(message.params.args.map((arg) => arg.value || arg.description).join(' '));
  if (message.id && pending.has(message.id)) {
    const item = pending.get(message.id);
    pending.delete(message.id);
    clearTimeout(item.timer);
    message.error ? item.reject(new Error(message.error.message)) : item.resolve(message.result || {});
  }
});
function send(method, params = {}) {
  const id = ++commandId;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => { pending.delete(id); reject(new Error(`Timed out: ${method}`)); }, 12000);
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
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await evaluate(expression)) return;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error(`Timed out waiting for ${expression}`);
}
async function screenshot(name) {
  const image = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
  const bytes = Buffer.from(image.data, 'base64');
  await writeFile(join(outputDir, name), bytes);
  return { file: name, sha256: createHash('sha256').update(bytes).digest('hex') };
}
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function dragSingleTo(row, col) {
  const point = await evaluate(`(()=>{const slot=[...document.querySelectorAll('.piece-slot')].find((el)=>el.querySelector('.mini-piece'));const r=slot.querySelector('.mini-piece').getBoundingClientRect();const b=document.querySelector('#boardCanvas').getBoundingClientRect();const cell=b.width/8;return{slot:Number(slot.dataset.slot),start:{x:r.x+r.width/2,y:r.y+r.height/2},end:{x:b.x+((${col})+.5)*cell,y:b.y+((${row})+.5)*cell},board:{x:b.x,y:b.y,width:b.width,height:b.height}}})()`);
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ id: 1, x: point.start.x, y: point.start.y, radiusX: 1, radiusY: 1, force: 1 }] });
  for (let step = 1; step <= 5; step += 1) {
    const t = step / 5;
    await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ id: 1, x: point.start.x + (point.end.x - point.start.x) * t, y: point.start.y + (point.end.y - point.start.y) * t, radiusX: 1, radiusY: 1, force: 1 }] });
    await sleep(18);
  }
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await sleep(75);
  const state = await evaluate("(()=>{const c=document.querySelector('#boardCanvas');const ctx=c.getContext('2d');const colors=[];for(let col=0;col<8;col++){const p=ctx.getImageData(Math.round((col+.5)*c.width/8),Math.round(7.5*c.height/8),1,1).data;colors.push([p[0],p[1],p[2],p[3]])}return{score:Number(document.querySelector('#scoreValue').textContent),best:Number(document.querySelector('#bestScore').textContent),tray:[...document.querySelectorAll('.piece-slot')].map((el)=>el.disabled),lastRowColors:colors}})()");
  return { row, col, slot: point.slot, geometry: point, state };
}
await send('Page.enable');
await send('Runtime.enable');
await send('Log.enable');
await send('Network.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 640, deviceScaleFactor: 2, mobile: true });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
await send('Page.addScriptToEvaluateOnNewDocument', { source: "try{localStorage.clear()}catch(e){};Math.random=()=>0;" });
await send('Page.navigate', { url: baseUrl });
await waitFor("document.readyState==='complete'&&document.querySelector('#boardCanvas')&&document.querySelectorAll('.piece-slot .mini-cube').length===3");
await waitFor("navigator.serviceWorker.getRegistration().then((r)=>r?.active?.state==='activated'&&caches.keys().then((keys)=>keys.includes('block-blast-lite-shell-v13')))", 10000);
await send('Page.reload', { ignoreCache: true });
await waitFor("document.readyState==='complete'&&document.querySelector('#boardCanvas')&&document.querySelectorAll('.piece-slot .mini-cube').length===3");
await sleep(120);
const viewport = await evaluate('({width:innerWidth,height:innerHeight,dpr:devicePixelRatio,maxTouchPoints:navigator.maxTouchPoints,ua:navigator.userAgent})');
const opening = await evaluate("(()=>{const rect=(sel)=>{const r=document.querySelector(sel).getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height}};return{score:Number(document.querySelector('#scoreValue').textContent),best:Number(document.querySelector('#bestScore').textContent),board:rect('#boardFrame'),boardCanvas:rect('#boardCanvas'),topbar:rect('.topbar'),scorePanel:rect('.score-panel'),tray:rect('#pieceTray'),pieces:[...document.querySelectorAll('.piece-slot')].map((el)=>el.getAttribute('aria-label'))}})()");
opening.screenshot = await screenshot('local-after-opening-390x640-dpr2.png');
const placements = [];
let preClear = null;
for (let col = 0; col < 8; col += 1) {
  placements.push(await dragSingleTo(7, col));
  if (col === 6) {
    await sleep(900);
    preClear = await evaluate("(()=>{const c=document.querySelector('#boardCanvas');const ctx=c.getContext('2d');const row=[];for(let col=0;col<8;col++){const p=ctx.getImageData(Math.round((col+.5)*c.width/8),Math.round(7.5*c.height/8),1,1).data;row.push([p[0],p[1],p[2],p[3]])}return{score:Number(document.querySelector('#scoreValue').textContent),best:Number(document.querySelector('#bestScore').textContent),rowColors:row}})()");
    preClear.screenshot = await screenshot('local-before-clear-390x640-dpr2.png');
  }
}
await sleep(120);
const clearPhase = await evaluate("(()=>{const c=document.querySelector('#boardCanvas');const ctx=c.getContext('2d');const row=[];for(let col=0;col<8;col++){const p=ctx.getImageData(Math.round((col+.5)*c.width/8),Math.round(7.5*c.height/8),1,1).data;row.push([p[0],p[1],p[2],p[3]])}return{score:Number(document.querySelector('#scoreValue').textContent),best:Number(document.querySelector('#bestScore').textContent),rowColors:row}})()");
clearPhase.screenshot = await screenshot('local-after-clear-120ms-390x640-dpr2.png');
await sleep(500);
const settled = await evaluate("(()=>{const c=document.querySelector('#boardCanvas');const ctx=c.getContext('2d');const row=[];for(let col=0;col<8;col++){const p=ctx.getImageData(Math.round((col+.5)*c.width/8),Math.round(7.5*c.height/8),1,1).data;row.push([p[0],p[1],p[2],p[3]])}return{score:Number(document.querySelector('#scoreValue').textContent),best:Number(document.querySelector('#bestScore').textContent),rowColors:row,tray:[...document.querySelectorAll('.piece-slot')].map((el)=>el.getAttribute('aria-label'))}})()");
settled.screenshot = await screenshot('local-after-clear-settled-390x640-dpr2.png');
await waitFor("navigator.serviceWorker.getRegistration().then((r)=>r?.active?.state==='activated')", 10000);
await send('Page.reload', { ignoreCache: true });
await waitFor("document.readyState==='complete'&&document.querySelector('#boardCanvas')", 10000);
const serviceWorker = await evaluate("navigator.serviceWorker.getRegistration().then(async(r)=>({controlled:!!navigator.serviceWorker.controller,state:r?.active?.state||'none',scriptURL:r?.active?.scriptURL||null,cacheNames:await caches.keys()}))");
let offline = { controlled: serviceWorker.controlled, verified: false, reason: serviceWorker.controlled ? 'not attempted' : 'headless Chrome did not report a service worker controller' };
if (serviceWorker.controlled) {
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Page.navigate', { url: 'about:blank' });
  await waitFor("location.href==='about:blank'");
  await send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0, connectionType: 'none' });
  await send('Page.navigate', { url: baseUrl });
  await waitFor("document.readyState==='complete'&&document.querySelector('#boardCanvas')", 10000);
  offline = await evaluate("({controlled:!!navigator.serviceWorker.controller,verified:true,board:!!document.querySelector('#boardCanvas'),score:document.querySelector('#scoreValue').textContent,cacheNames:await caches.keys()})");
  if (!offline.controlled || !offline.board || !offline.cacheNames.includes('block-blast-lite-shell-v13')) throw new Error(`Offline board reopen failed: ${JSON.stringify(offline)}`);
  await send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  await send('Network.setCacheDisabled', { cacheDisabled: false });
}
const result = {
  date: new Date().toISOString(), url: baseUrl, browser: { userAgent: viewport.ua, cdpPort: port, viewport, physicalHandset: false }, opening,
  trace: { placements, preClear, clearPhase, settled }, serviceWorker, offline,
  runtimeErrors, consoleErrors,
  status: runtimeErrors.length===0 && settled.score===18 && settled.rowColors.every(([r,g,b,a])=>a===255&&r===36&&g===44&&b===84) ? offline.verified ? 'mobile-touch-row-clear-and-offline-passed' : 'mobile-touch-row-clear-passed-offline-unverified' : 'needs-review'
};
await writeFile(join(outputDir,'native-touch-replay.json'),`${JSON.stringify(result,null,2)}\n`);
console.log(JSON.stringify(result,null,2));
socket.close();
