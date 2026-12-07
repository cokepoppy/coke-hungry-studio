import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const outDir = dirname(fileURLToPath(import.meta.url));
const cdpPort = Number(process.env.MATHCROSS_CDP_PORT || 19254);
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
    const timer = setTimeout(() => { pending.delete(id); reject(new Error(`Timed out waiting for ${method}`)); }, 15000);
    pending.set(id, { resolve, reject, timer });
    socket.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const response = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.text);
  return response.result?.value;
}
async function waitFor(expression) {
  const started = Date.now();
  while (Date.now() - started < 12000) {
    if (await evaluate(expression)) return;
    await new Promise((resolve) => setTimeout(resolve, 80));
  }
  throw new Error(`Timed out waiting for ${expression}`);
}
await send('Page.enable');
await send('Runtime.enable');
await send('Network.enable');
await send('Network.setBypassServiceWorker', { bypass: true });
await send('Emulation.setDeviceMetricsOverride', { width: 294, height: 640, deviceScaleFactor: 1, mobile: true, screenWidth: 294, screenHeight: 640 });
await send('Page.navigate', { url: baseUrl });
await waitFor("document.readyState==='complete'&&document.querySelector('#newGameButton')");
await evaluate("localStorage.setItem('mathcross-master-progress-v1',JSON.stringify({level:10,coins:1900,flowers:0,difficulty:'Easy',mode:'level',tutorialSeen:true,musicEnabled:false,effectsEnabled:false,vibrationEnabled:false}))");
await send('Page.reload', { ignoreCache: true });
await waitFor("document.readyState==='complete'&&document.querySelector('#newGameButton')");
await evaluate("document.querySelector('#newGameButton').click()");
await waitFor("!document.querySelector('#gameScreen').hidden&&document.querySelectorAll('#numberTray .number-tile').length===7");
const result = await evaluate(`(() => {
  const box=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height}};
  return{title:document.querySelector('#gameTitle').textContent,board:box(document.querySelector('#puzzleBoard')),tray:box(document.querySelector('#numberTray')),header:box(document.querySelector('.game-header')),tiles:[...document.querySelectorAll('#numberTray .number-tile')].map(e=>({value:e.textContent.trim(),box:box(e)}))};
})()`);
const shot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: false });
const png = Buffer.from(shot.data, 'base64');
await writeFile(join(outDir, 'local-level10-before-294x640.png'), png);
const report = { date: new Date().toISOString(), source: 'git HEAD baseline (Pass 07 commit, before Pass 08 changes)', browser: 'Chrome mobile emulation, 294x640 CSS px, DPR 1', screenshot: 'local-level10-before-294x640.png', sha256: createHash('sha256').update(png).digest('hex'), ...result };
await writeFile(join(outDir, 'baseline-294x640.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
socket.close();
