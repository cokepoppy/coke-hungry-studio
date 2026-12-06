import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const reviewDirectory = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(reviewDirectory, '../../../..');
const appRoot = path.join(repoRoot, 'gogo-blast');
const baseUrl = 'http://127.0.0.1:4257/gogo-blast/';
const debugPort = 19261;
const width = 290;
const height = 640;
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'gogo-blast-pass10-'));
const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mime = {
  '.css': 'text/css; charset=utf-8', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.webmanifest': 'application/manifest+json'
};
const fixture = `
window.__pass10Snapshot = () => ({
  level: state.level, progress: ui.progressValue.textContent, cleared: state.cleared, total: state.total,
  busy: state.busy, resultVisible: !ui.result.hidden, hints: state.hints, boardBounds: ui.board.getBoundingClientRect().toJSON(),
  boardImageBounds: document.querySelector('#puzzleBoard image')?.getBoundingClientRect().toJSON(),
  arrows: state.arrows.map(entry => ({id:entry.id,dir:entry.dir,color:entry.color,cleared:entry.cleared,
    buttonBounds:document.querySelector('[data-arrow-id="'+entry.id+'"] .arrow-hit')?.getBoundingClientRect().toJSON(),
    hinted:document.querySelector('[data-arrow-id="'+entry.id+'"]')?.classList.contains('hinted')}))
});
window.__pass10SetHints = count => { state.hints = count; updateHUD(); };
window.__pass10PointerTrace = [];
for (const type of ['pointerdown','pointerup','pointercancel']) window.addEventListener(type,event=>{
  window.__pass10PointerTrace.push({type,pointerType:event.pointerType,x:+event.clientX.toFixed(2),y:+event.clientY.toFixed(2)});
},true);
`;
const server = http.createServer((request, response) => {
  const relativePath = decodeURIComponent(new URL(request.url, baseUrl).pathname).replace(/^\/gogo-blast\/?/, '');
  const filePath = path.resolve(appRoot, relativePath || 'index.html');
  if (!filePath.startsWith(appRoot + path.sep) && filePath !== path.join(appRoot, 'index.html')) { response.writeHead(403).end(); return; }
  fs.readFile(filePath, (error, content) => {
    if (error) { response.writeHead(404).end('Not found'); return; }
    if (path.basename(filePath) === 'game.js') content = Buffer.concat([content, Buffer.from(fixture)]);
    response.writeHead(200, { 'Content-Type': mime[path.extname(filePath)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    response.end(content);
  });
});

let chrome;
let socket;
let requestId = 0;
let targetId;
const pending = new Map();
const runtimeErrors = [];
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++requestId; pending.set(id, { resolve, reject }); socket.send(JSON.stringify({ id, method, params }));
});
const evaluate = async (expression) => {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  return result.result.value;
};
const snapshot = () => evaluate('window.__pass10Snapshot()');
const touch = async (type, point) => send('Input.dispatchTouchEvent', {
  type, touchPoints: point ? [{ id: 1, x: point.x, y: point.y, radiusX: 2, radiusY: 2, force: 1 }] : []
});
const tap = async (point) => { await touch('touchStart', point); await wait(45); await touch('touchEnd', null); };
const waitUntil = async (predicate, label, timeout = 5000) => {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) { const value = await snapshot(); if (predicate(value)) return value; await wait(25); }
  throw new Error(`Timed out waiting for ${label}: ${JSON.stringify(await snapshot())}`);
};
const screenshot = async (stem) => {
  const result = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  const bytes = Buffer.from(result.data, 'base64');
  const file = `${stem}-290x640.png`;
  fs.writeFileSync(path.join(reviewDirectory, file), bytes);
  return { file, sha256: crypto.createHash('sha256').update(bytes).digest('hex') };
};

try {
  await new Promise((resolve) => server.listen(4257, '127.0.0.1', resolve));
  chrome = spawn(chromePath, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--remote-allow-origins=*', `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profilePath}`, 'about:blank'], { stdio: 'ignore' });
  for (let attempt = 0; attempt < 120 && !targetId; attempt += 1) {
    try { targetId = (await (await fetch(`http://127.0.0.1:${debugPort}/json/new?about:blank`, { method: 'PUT' })).json()).id; }
    catch { await wait(100); }
  }
  if (!targetId) throw new Error('Could not create Chrome target');
  let wsUrl;
  for (let attempt = 0; attempt < 120 && !wsUrl; attempt += 1) {
    const targets = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
    wsUrl = targets.find((target) => target.id === targetId)?.webSocketDebuggerUrl;
    if (!wsUrl) await wait(100);
  }
  socket = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  socket.onmessage = (event) => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.exceptionThrown') runtimeErrors.push(message.params.exceptionDetails.text);
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') runtimeErrors.push(message.params.args.map((arg) => arg.value || arg.description || '').join(' '));
    if (!message.id || !pending.has(message.id)) return;
    const task = pending.get(message.id); pending.delete(message.id);
    message.error ? task.reject(new Error(message.error.message)) : task.resolve(message.result);
  };
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
  await send('Network.setBypassServiceWorker', { bypass: true }); await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: true, screenWidth: width, screenHeight: height });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await send('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.8127.108 Mobile Safari/537.36', platform: 'Android' });
  await send('Page.navigate', { url: baseUrl }); await wait(400);
  await evaluate("localStorage.clear(); localStorage.setItem('nebula-gogo-blast-mobile-v1', JSON.stringify({level:5,completed:4,coins:0,hints:3,palette:0,music:false,sound:false}))");
  await send('Page.reload', { ignoreCache: true }); await wait(400);
  const browser = await send('Browser.getVersion');
  const startButton = await evaluate('document.querySelector("#startButton").getBoundingClientRect().toJSON()');
  await tap({ x: startButton.x + startButton.width / 2, y: startButton.y + startButton.height / 2 });
  let current = await snapshot();
  if (current.level !== 5 || current.progress !== '0%' || current.total !== 50 || current.arrows.length !== 2) throw new Error('Level 5 source preview did not load: ' + JSON.stringify(current));
  const imageLoaded = await evaluate('document.querySelector("#puzzleBoard image").getBBox().width === 257');
  if (!imageLoaded) throw new Error('Level 5 source board image did not render at expected size');
  const frames = [{ state: 'initial-0pct', screenshot: await screenshot('level5-initial') }];
  const moves = [];
  await evaluate('window.__pass10SetHints(30)');
  const sequence = ['l5-blue-southeast-down', 'l5-coral-east-up'];
  for (const [index, id] of sequence.entries()) {
    await evaluate('document.querySelector("#hintButton").click()');
    const hinted = await evaluate('document.querySelector(".arrow-group.hinted")?.dataset.arrowId || null');
    if (hinted !== id) throw new Error(`Hint ${index + 1} chose ${hinted}, expected ${id}`);
    const point = await evaluate(`(()=>{const r=document.querySelector('[data-arrow-id="${id}"] .arrow-hit').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);
    await tap(point);
    current = await waitUntil((value) => value.cleared === index + 1 && !value.busy, `source move ${index + 1}`);
    const expectedProgress = `${(index + 1) * 2}%`;
    if (current.progress !== expectedProgress || current.resultVisible) throw new Error(`Level 5 progress mismatch after ${id}: ${JSON.stringify(current)}`);
    moves.push({ id, hinted, point, progress: current.progress, remainingInteractiveArrows: current.arrows.filter((entry) => !entry.cleared).length });
    frames.push({ state: `after-${current.progress}`, screenshot: await screenshot(`level5-after-${index + 1}`) });
  }
  const report = {
    runtime: { browser: browser.product, viewportCssPx: [width, height], deviceScaleFactor: 1, mobileTouchEmulation: true, physicalAndroidChrome: false, serviceWorkerBypassed: true },
    source: { videoSha256: '04c7bf4294adb7f062194dfeed8e3479598693db728c9fc513946217bee719c7', boardFrame: { seconds: 67, pts: 1029120 }, supportedMoves: sequence },
    level5: { initial: { level: 5, progress: '0%', interactiveSourceMoves: 2, inferredTotal: 50 }, moves, final: current },
    frames,
    pointerEvents: await evaluate('window.__pass10PointerTrace'),
    runtimeErrors
  };
  fs.writeFileSync(path.join(reviewDirectory, 'level-five-touch-replay-290x640.json'), JSON.stringify(report, null, 2) + '\n');
  if (runtimeErrors.length) throw new Error('Runtime errors: ' + runtimeErrors.join('; '));
  console.log(JSON.stringify(report, null, 2));
} finally {
  socket?.close();
  chrome?.kill();
  if (chrome && chrome.exitCode === null) {
    await new Promise((resolve) => {
      const timeout = setTimeout(resolve, 2000);
      chrome.once('exit', () => { clearTimeout(timeout); resolve(); });
    });
  }
  server.close();
  try { fs.rmSync(profilePath, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }); } catch {}
}
