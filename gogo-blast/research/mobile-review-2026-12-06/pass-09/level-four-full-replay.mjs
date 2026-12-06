import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const reviewDirectory = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(reviewDirectory, '../../../..');
const appRoot = path.join(repoRoot, 'gogo-blast');
const size = process.argv.find((arg) => arg.startsWith('--size='))?.slice(7) || '290x640';
const [width, height] = size.split('x').map(Number);
if (!width || !height) throw new Error('Use --size=290x640 or --size=390x844');
const suffix = `${width}x${height}`;
const baseUrl = 'http://127.0.0.1:4256/gogo-blast/';
const debugPort = 19260;
const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), `gogo-blast-pass09-${suffix}-`));
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mime = {
  '.css': 'text/css; charset=utf-8', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json'
};

const fixture = `
window.__gogoPass09Snapshot = () => ({
  now: performance.now(), level: state.level, progress: ui.progressValue.textContent, combo: ui.combo.textContent.trim(),
  cleared: state.cleared, total: state.total, busy: state.busy,
  arrows: state.arrows.map(entry => ({ id: entry.id, dir: entry.dir, color: entry.color, cleared: entry.cleared, leaving: entry.leaving,
    bounds: document.querySelector('[data-arrow-id="' + entry.id + '"]')?.getBoundingClientRect().toJSON(),
    headBounds: document.querySelector('[data-arrow-id="' + entry.id + '"] .arrow-head')?.getBoundingClientRect().toJSON() })),
  resultVisible: !ui.result.hidden, resultTitle: ui.result.querySelector('h1')?.textContent,
  resultNext: ui.nextButton.querySelector('strong')?.textContent, resultSub: ui.nextButton.querySelector('small')?.textContent,
  resultHome: ui.resultHome.textContent, modalClasses: ui.modalLayer.className,
  homeHidden: ui.home.hidden, gameHidden: ui.game.hidden, boardBounds: ui.board.getBoundingClientRect().toJSON()
});
window.__gogoPass09Eligible = () => state.arrows.filter(entry => !entry.cleared).map(entry => ({id:entry.id,dir:entry.dir,color:entry.color,clear:canExit(entry).clear}));
window.__gogoPass09SetHints = (count) => { state.hints = count; updateHUD(); };
window.__gogoPass09EnableTrace = () => {
  window.__gogoPass09PointerTrace = [];
  for (const type of ['pointerdown', 'pointerup', 'pointercancel']) window.addEventListener(type, event => {
    window.__gogoPass09PointerTrace.push({type, pointerType:event.pointerType, timeStampMs:+event.timeStamp.toFixed(2), x:+event.clientX.toFixed(2), y:+event.clientY.toFixed(2)});
  }, true);
};
`;
const server = http.createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, baseUrl).pathname);
  const relativePath = pathname.replace(/^\/gogo-blast\/?/, '');
  const filePath = path.resolve(appRoot, relativePath || 'index.html');
  if (!filePath.startsWith(appRoot + path.sep) && filePath !== path.join(appRoot, 'index.html')) {
    response.writeHead(403).end('Forbidden'); return;
  }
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
const pending = new Map();
const runtimeErrors = [];
let targetId;
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++requestId; pending.set(id, { resolve, reject }); socket.send(JSON.stringify({ id, method, params }));
});
const evaluate = async (expression) => {
  const response = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.exception?.description || response.exceptionDetails.text);
  return response.result.value;
};
const waitForDebugger = async () => {
  for (let attempt = 0; attempt < 120; attempt += 1) {
    try {
      const targets = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
      const target = targets.find((item) => item.id === targetId);
      if (target?.webSocketDebuggerUrl) return target.webSocketDebuggerUrl;
    } catch {}
    await wait(100);
  }
  throw new Error('Timed out waiting for Chrome DevTools target');
};
const snapshot = () => evaluate('window.__gogoPass09Snapshot()');
const dispatchTouch = async (type, point) => {
  const touchPoints = point ? [{ id: 1, x: point.x, y: point.y, radiusX: 2, radiusY: 2, force: 1 }] : [];
  await send('Input.dispatchTouchEvent', { type, touchPoints });
};
const screenshot = async (stem) => {
  const name = `${stem}-${suffix}.png`;
  const result = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  const bytes = Buffer.from(result.data, 'base64');
  fs.writeFileSync(path.join(reviewDirectory, name), bytes);
  return { file: name, sha256: crypto.createHash('sha256').update(bytes).digest('hex') };
};
const tapPoint = async (point) => { await dispatchTouch('touchStart', point); await wait(45); await dispatchTouch('touchEnd', null); };
const tapSelector = async (selector) => {
  const rect = await evaluate(`document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect().toJSON()`);
  const point = { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  await tapPoint(point); return point;
};
const tapHead = async (id) => {
  const point = await evaluate(`(()=>{const r=document.querySelector('[data-arrow-id="${id}"] .arrow-head').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);
  await tapPoint(point); return point;
};
const waitUntil = async (expression, predicate, label, timeout = 6000) => {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    const value = await evaluate(expression);
    if (predicate(value)) return value;
    await wait(25);
  }
  throw new Error(`Timed out waiting for ${label}`);
};
const waitIdle = () => waitUntil('window.__gogoPass09Snapshot().busy', (busy) => !busy, 'arrow exit to settle', 4000);
const waitResult = () => waitUntil('window.__gogoPass09Snapshot().resultVisible', Boolean, 'result card', 8000);

try {
  await new Promise((resolve) => server.listen(4256, '127.0.0.1', resolve));
  chrome = spawn(chromePath, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--remote-allow-origins=*',
    `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profilePath}`, 'about:blank'], { stdio: 'ignore' });
  for (let attempt = 0; attempt < 120; attempt += 1) {
    try { targetId = (await (await fetch(`http://127.0.0.1:${debugPort}/json/new?about:blank`, { method: 'PUT' })).json()).id; break; }
    catch { await wait(100); }
  }
  if (!targetId) throw new Error('Timed out creating Chrome page');
  socket = new WebSocket(await waitForDebugger());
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
  await send('Page.navigate', { url: baseUrl }); await wait(350);
  await evaluate(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('nebula-gogo-blast-mobile-v1', JSON.stringify({level:4,completed:3,coins:0,hints:3,palette:0,music:false,sound:false}))`);
  await send('Page.reload', { ignoreCache: true }); await wait(350);
  const browser = await send('Browser.getVersion');
  await evaluate('window.__gogoPass09EnableTrace()');
  await tapSelector('#startButton');
  const level4Start = await snapshot();
  if (level4Start.level !== 4 || level4Start.total !== 23 || level4Start.progress !== '0%') throw new Error('Level 4 did not load the 23-arrow board: ' + JSON.stringify(level4Start));
  const level4OpeningImage = await screenshot('level4-opening');
  const levelFourPath = ['l4-r7','l4-o7','l4-b7','l4-r3','l4-o4','l4-o6','l4-r6','l4-r4','l4-r5','l4-b8','l4-r1','l4-o1','l4-b3','l4-b2','l4-b4','l4-r2','l4-o2','l4-g1','l4-b1','l4-b5','l4-o5','l4-b6','l4-o3'];
  const level4Checkpoints = [];
  const hintOrder = [];
  await evaluate('window.__gogoPass09SetHints(30)');
  for (const [index, id] of levelFourPath.entries()) {
    const eligible = await evaluate('window.__gogoPass09Eligible()');
    const option = eligible.find((entry) => entry.id === id);
    if (!option || !option.clear) throw new Error('Level 4 source-sequence arrow ' + id + ' is blocked: ' + JSON.stringify(eligible));
    await evaluate("document.querySelector('#hintButton').click()");
    const hinted = await evaluate("document.querySelector('.arrow-group.hinted')?.dataset.arrowId || null");
    hintOrder.push(hinted);
    if (hinted !== id) throw new Error('Level 4 hint preferred ' + hinted + ', expected source route ' + id);
    const point = await tapHead(id);
    await waitIdle(); await wait(80);
    const after = await snapshot();
    const expectedProgress = Math.round(((index + 1) / 23) * 100) + '%';
    if (after.cleared !== index + 1 || after.progress !== expectedProgress) throw new Error('Bad Level 4 checkpoint after ' + id + ': ' + JSON.stringify(after));
    const screenshotPoints = [4, 9, 11, 12, 14, 17, 19, 21, 22];
    const image = screenshotPoints.includes(index) ? await screenshot('level4-' + expectedProgress.replace('%', 'pct')) : null;
    level4Checkpoints.push({ id, point, progress: after.progress, cleared: after.cleared, total: after.total, hint: hinted, image });
  }
  await wait(1050);
  const blankBoardBeforeResult = await snapshot();
  const blankBoardImage = await screenshot('level4-100pct-before-result');
  if (blankBoardBeforeResult.resultVisible || blankBoardBeforeResult.progress !== '100%') throw new Error('The source-matched Level 4 clear should hold on the 100% board before its result card: ' + JSON.stringify(blankBoardBeforeResult));
  await waitResult(); await wait(100);
  const level4Result = await snapshot();
  const level4ResultImage = await screenshot('level4-result-level5');
  if (level4Result.resultNext !== 'Level 5' || !level4Result.resultVisible) throw new Error('Level 4 result card did not advance to Level 5: ' + JSON.stringify(level4Result));
  const report = {
    runtime: { browser: browser.product, userAgent: await evaluate('navigator.userAgent'), viewportCssPx: [width, height], deviceScaleFactor: 1, mobileTouchEmulation: true, physicalAndroidChrome: false, serviceWorkerBypassed: true, cacheDisabled: true },
    source: { title: 'GOGO! Blast Gameplay | Line Up & Clear Arrows Effectively', creator: 'Empty Fellow (third party)', url: 'https://www.youtube.com/watch?v=FstZjKyfxXM', videoSha256: '04c7bf4294adb7f062194dfeed8e3479598693db728c9fc513946217bee719c7', width: 290, height: 640, fps: 29.999998, ptsTimescale: 15360 },
    level4: { opening: level4Start, openingImage: level4OpeningImage, clearSequence: levelFourPath, checkpoints: level4Checkpoints, hintOrder, blankBoardBeforeResult, blankBoardImage, result: level4Result, resultImage: level4ResultImage },
    pointerTrace: await evaluate('window.__gogoPass09PointerTrace'), runtimeErrors
  };
  fs.writeFileSync(path.join(reviewDirectory, 'level-four-touch-replay-' + suffix + '.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify({ runtime: report.runtime, arrows: levelFourPath.length, sequence: level4Checkpoints.map(({id,progress})=>({id,progress})), hintsMatched: hintOrder.length, blankBoardBeforeResult: !blankBoardBeforeResult.resultVisible, result:level4Result.resultVisible, next:level4Result.resultNext, touches: report.pointerTrace.length, runtimeErrors }, null, 2));
} finally {
  if (socket) socket.close(); if (chrome) chrome.kill('SIGKILL');
  await new Promise((resolve) => server.close(resolve)); await wait(250);
  try { fs.rmSync(profilePath, { recursive: true, force: true, maxRetries: 8, retryDelay: 150 }); } catch {}
}
