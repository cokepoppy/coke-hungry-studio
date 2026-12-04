import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const baseUrl = 'http://127.0.0.1:4246/block-blast-lite/';
const port = 19254;
const outputDir = new URL('.', import.meta.url).pathname;
await mkdir(outputDir, { recursive: true });
const response = await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(baseUrl)}`, { method: 'PUT' });
if (!response.ok) throw new Error(`Could not create Chrome target: ${response.status}`);
const target = await response.json();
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
await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 640, deviceScaleFactor: 2, mobile: true });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
await send('Page.addScriptToEvaluateOnNewDocument', { source: "try{localStorage.clear()}catch(e){};Math.random=()=>0;" });
await send('Page.navigate', { url: baseUrl });
const started = Date.now();
while (Date.now() - started < 10000) {
  const state = await evaluate("document.readyState==='complete'&&document.querySelector('#boardCanvas')&&document.querySelectorAll('.piece-slot .mini-cube').length===3");
  if (state) break;
  await new Promise((resolve) => setTimeout(resolve, 100));
}
const snapshot = await evaluate("(()=>{const rect=(sel)=>{const r=document.querySelector(sel).getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height}};return{viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio,touch:navigator.maxTouchPoints},board:rect('#boardFrame'),score:rect('#scoreValue'),best:rect('#bestScore'),tray:rect('#pieceTray'),scoreText:document.querySelector('#scoreValue').textContent,bestText:document.querySelector('#bestScore').textContent,pieces:[...document.querySelectorAll('.piece-slot')].map((el)=>el.getAttribute('aria-label'))}})()");
const image = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
const file = join(outputDir, 'local-before-390x640-dpr2.png');
await writeFile(file, Buffer.from(image.data, 'base64'));
console.log(JSON.stringify({ date: new Date().toISOString(), url: baseUrl, snapshot, screenshot: file, runtimeErrors }, null, 2));
socket.close();
