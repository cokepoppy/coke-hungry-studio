import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const outDir = dirname(fileURLToPath(import.meta.url));
const cdpPort = Number(process.env.MATHCROSS_CDP_PORT || 19259);
const baseUrl = process.env.MATHCROSS_BASE_URL || 'http://127.0.0.1:4249/mathcross-master/';
const targetResponse = await fetch(`http://127.0.0.1:${cdpPort}/json/new?${encodeURIComponent(baseUrl)}`, { method: 'PUT' });
if (!targetResponse.ok) throw new Error(`Could not create Chrome page (${targetResponse.status})`);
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
    }, 45000);
    pending.set(id, { resolve, reject, timer });
    socket.send(JSON.stringify({ id, method, params }));
  });
}

async function evaluate(expression) {
  const response = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.text);
  return response.result?.value;
}

async function waitFor(expression, timeoutMs = 10000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (await evaluate(expression)) return;
    await new Promise((resolve) => setTimeout(resolve, 80));
  }
  throw new Error(`Timed out waiting for ${expression}`);
}

async function capture(file) {
  const result = await send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: false });
  const png = Buffer.from(result.data, 'base64');
  await writeFile(join(outDir, file), png);
  return { file, sha256: createHash('sha256').update(png).digest('hex') };
}

function contact(point) { return { ...point, id: 1, radiusX: 2, radiusY: 2, force: 1 }; }
async function tap(point) {
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [contact(point)] });
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

await send('Page.enable');
await send('Runtime.enable');
await send('Network.enable');
await send('Network.setBypassServiceWorker', { bypass: true });
await send('Emulation.setDeviceMetricsOverride', { width: 294, height: 640, deviceScaleFactor: 1, mobile: true, screenWidth: 294, screenHeight: 640 });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
await send('Page.navigate', { url: baseUrl });
await send('Page.bringToFront');
await waitFor("document.readyState==='complete'&&document.querySelector('#galleryNav')");
await evaluate("localStorage.setItem('mathcross-master-progress-v1',JSON.stringify({level:10,coins:1900,flowers:0,difficulty:'Easy',mode:'level',tutorialSeen:true,musicEnabled:false,effectsEnabled:false,vibrationEnabled:false}))");
await send('Page.reload', { ignoreCache: true });
await waitFor("document.readyState==='complete'&&document.querySelector('#galleryNav')");

const entry = await evaluate(`(() => { const e=document.querySelector('#galleryNav'),r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2,label:e.getAttribute('aria-label')} })()`);
await tap({ x: entry.x, y: entry.y });
await waitFor("!document.querySelector('#galleryModal').hidden&&document.querySelector('#modalLayer').getAttribute('aria-hidden')==='false'");
await waitFor("[...document.querySelectorAll('.trophy-cell img')].every(i=>i.complete&&i.naturalWidth>0)");
await new Promise((resolve) => setTimeout(resolve, 150));
const opening = await capture('collection-opening-294x640.png');
const visualState = await evaluate(`(() => {
  const box=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}};
  const images=[...document.querySelectorAll('.trophy-cell img')].map(e=>({alt:e.alt,naturalWidth:e.naturalWidth,box:box(e)}));
  const rows=[...document.querySelectorAll('.trophy-shelf-row')].map(box);
  const card=document.querySelector('#galleryModal');
  return{viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio,touch:navigator.maxTouchPoints},title:document.querySelector('#galleryTitle').textContent,card:box(card),background:getComputedStyle(card).backgroundImage,images,rows,back:box(document.querySelector('.collection-back')),modalVisible:!card.hidden};
})()`);

const back = await evaluate(`(() => {const r=document.querySelector('.collection-back').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);
await tap({ x: back.x, y: back.y });
await waitFor("document.querySelector('#modalLayer').getAttribute('aria-hidden')==='true'");
const afterBack = await capture('collection-after-back-294x640.png');

const report = {
  date: new Date().toISOString(),
  source: { url: 'https://apps.apple.com/us/app/mathcross-master/id6752387377', screenshot: 'store-screenshot-05-original.png', viewportEquivalent: '294×640; source original 1320×2868' },
  browser: { userAgent: await evaluate('navigator.userAgent'), viewport: visualState.viewport, emulatedTouch: true, physicalPhone: false, serviceWorkerBypassed: true },
  entry: { action: 'CDP mobile touch tap on home flower collection button', label: entry.label },
  visualState,
  backInteraction: { action: 'CDP mobile touch tap on collection back button', closed: await evaluate("document.querySelector('#modalLayer').getAttribute('aria-hidden')==='true'") },
  captures: { opening, afterBack },
  runtimeErrors,
  status: visualState.images.length === 9 && visualState.images.every((image) => image.naturalWidth > 0) && runtimeErrors.length === 0 ? 'mobile-collection-and-back-verified' : 'needs-review',
};
await writeFile(join(outDir, 'mobile-touch-294x640.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify({ status: report.status, viewport: report.browser.viewport, title: visualState.title, images: visualState.images.map((image) => image.naturalWidth), rows: visualState.rows, touchEntry: entry, back: report.backInteraction, captures: report.captures, errors: runtimeErrors }, null, 2));
await send('Target.closeTarget', { targetId: target.id });
socket.close();
