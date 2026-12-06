import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

const outputDir = new URL('.', import.meta.url).pathname;
const baseUrl = process.env.BLOCK_BLAST_URL || 'http://127.0.0.1:4247/block-blast-lite/';
const port = Number(process.env.CHROME_DEBUG_PORT || 19420);
const viewportHeight = Number(process.env.VIEWPORT_HEIGHT || 640);
const variant = process.env.CAPTURE_VARIANT || 'after';
await mkdir(outputDir, { recursive: true });

const response = await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(baseUrl)}`, { method: 'PUT' });
if (!response.ok) throw new Error(`Chrome target creation failed: ${response.status}`);
const target = await response.json();
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener('open', resolve, { once: true });
  socket.addEventListener('error', reject, { once: true });
});

let nextId = 0;
const pending = new Map();
const runtimeErrors = [];
const consoleErrors = [];
socket.addEventListener('message', ({ data }) => {
  const message = JSON.parse(String(data));
  if (message.method === 'Runtime.exceptionThrown') runtimeErrors.push(message.params.exceptionDetails.text);
  if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
    consoleErrors.push(message.params.args.map((arg) => arg.value || arg.description).join(' '));
  }
  if (!message.id || !pending.has(message.id)) return;
  const item = pending.get(message.id);
  pending.delete(message.id);
  clearTimeout(item.timer);
  message.error ? item.reject(new Error(message.error.message)) : item.resolve(message.result || {});
});

function send(method, params = {}) {
  const id = ++nextId;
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

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function waitFor(expression, timeoutMs = 12000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (await evaluate(expression)) return;
    await sleep(100);
  }
  throw new Error(`Timed out waiting for ${expression}`);
}

async function screenshot(name) {
  const data = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
  const bytes = Buffer.from(data.data, 'base64');
  await writeFile(join(outputDir, name), bytes);
  return { file: name, sha256: createHash('sha256').update(bytes).digest('hex'), bytes: bytes.length };
}

async function touch(x, y, type) {
  return send('Input.dispatchTouchEvent', {
    type,
    touchPoints: type === 'touchEnd' ? [] : [{ id: 1, x, y, radiusX: 2, radiusY: 2, force: 1 }]
  });
}

await send('Page.enable');
await send('Runtime.enable');
await send('Log.enable');
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Network.setBypassServiceWorker', { bypass: true });
await send('Emulation.setDeviceMetricsOverride', {
  width: 390, height: viewportHeight, deviceScaleFactor: 2, mobile: true,
  screenWidth: 390, screenHeight: viewportHeight
});
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
await send('Page.addScriptToEvaluateOnNewDocument', {
  source: "try{localStorage.clear()}catch(e){};let n=0;Math.random=()=>n++%2===0?0:.64;"
});
await send('Page.navigate', { url: baseUrl });
await waitFor("document.readyState==='complete'&&document.querySelector('#boardCanvas')&&document.querySelectorAll('.piece-slot .mini-cube').length===3");
await sleep(120);

const viewport = await evaluate('({width:innerWidth,height:innerHeight,dpr:devicePixelRatio,maxTouchPoints:navigator.maxTouchPoints,userAgent:navigator.userAgent})');
const initial = await evaluate("(()=>{const rect=(el)=>{const r=el.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height}};return{score:Number(document.querySelector('#scoreValue').textContent),best:Number(document.querySelector('#bestScore').textContent),pieces:[...document.querySelectorAll('.piece-slot')].map((el)=>el.getAttribute('aria-label')),board:rect(document.querySelector('#boardCanvas')),tray:rect(document.querySelector('#pieceTray')),traySlots:[...document.querySelectorAll('.piece-slot')].map(rect)}})()");
const prefix = `${variant}-${viewportHeight}x390`;
const startShot = await screenshot(`${prefix}-before-touch.png`);

const point = await evaluate(`(()=>{const mini=document.querySelector('.piece-slot .mini-piece');const p=mini.getBoundingClientRect();const b=document.querySelector('#boardCanvas').getBoundingClientRect();return{start:{x:p.x+p.width/2,y:p.y+p.height/2},end:{x:b.x+b.width/16,y:b.y+b.height/16},board:{x:b.x,y:b.y,width:b.width,height:b.height}}})()`);
await touch(point.start.x, point.start.y, 'touchStart');
for (let step = 1; step <= 5; step += 1) {
  const t = step / 5;
  await touch(point.start.x + (point.end.x - point.start.x) * t, point.start.y + (point.end.y - point.start.y) * t, 'touchMove');
  await sleep(20);
}
await touch(0, 0, 'touchEnd');
await sleep(160);
const state = await evaluate("(()=>({score:Number(document.querySelector('#scoreValue').textContent),best:Number(document.querySelector('#bestScore').textContent),pieces:[...document.querySelectorAll('.piece-slot')].map((el)=>el.getAttribute('aria-label')),placed:(()=>{const c=document.querySelector('#boardCanvas');const ctx=c.getContext('2d');const p=ctx.getImageData(Math.round(c.width/16),Math.round(c.height/16),1,1).data;return[...p]})()}))()");
const placedShot = await screenshot(`${prefix}-after-touch.png`);
const report = {
  capturedAt: new Date().toISOString(),
  source: { officialGooglePlay: 'https://play.google.com/store/apps/details?id=com.blockblast.lite', screenshotUrl: 'https://play-lh.googleusercontent.com/X-Wq5Ium2WcYhPYKYQ6Q82ze4lybbSUYnArFXBNiNZ6j_8YvHqIyM6pP48wWPQvqNnD0XUnER6_FoKeYHYBHYw=w1080-h1920', screenshot: 'google-play-screenshot-02-2026-12-06.png' },
  environment: { browser: 'Chrome headless via CDP', cdpPort: port, viewportCssPx: [viewport.width, viewport.height], dpr: viewport.dpr, touch: 'CDP touchStart/touchMove/touchEnd; mobile viewport emulation, not a physical Android device', userAgent: viewport.userAgent },
  fixture: 'Fresh game seeded to show three yellow single-cell pieces. This makes the tray slots easy to identify and permits one consistent touch placement; the seed is capture-only and does not alter product randomness.',
  initial,
  placement: { targetCell: [0, 0], geometry: point, state, screenshot: placedShot },
  screenshots: [startShot, placedShot],
  runtimeErrors,
  consoleErrors,
  status: state.score === 1 && runtimeErrors.length === 0 && consoleErrors.length === 0 ? 'touch-placement-passed' : 'needs-review'
};
await writeFile(join(outputDir, `${variant}-${viewportHeight}x390-touch-replay.json`), `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify({ viewport, initial, placement: report.placement, status: report.status, runtimeErrors, consoleErrors }, null, 2));
await send('Target.closeTarget', { targetId: target.id });
socket.close();
