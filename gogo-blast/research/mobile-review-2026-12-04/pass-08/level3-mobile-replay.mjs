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
const version = process.argv.includes('--before') ? 'before' : 'after';
const size = process.argv.find((arg) => arg.startsWith('--size='))?.slice(7) || '290x640';
const [width, height] = size.split('x').map(Number);
if (!width || !height) throw new Error('Use --size=290x640 or --size=390x844');
const suffix = `${version}-${width}x${height}`;
const baseUrl = 'http://127.0.0.1:4252/gogo-blast/';
const debugPort = 19256;
const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), `gogo-blast-pass08-${suffix}-`));
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mime = {
  '.css': 'text/css; charset=utf-8', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json'
};

const fixture = `
window.__gogoPass08Snapshot = () => ({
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
window.__gogoPass08Eligible = () => state.arrows.filter(entry => !entry.cleared).map(entry => ({id:entry.id,dir:entry.dir,color:entry.color,clear:canExit(entry).clear}));
window.__gogoPass08EnableTrace = () => {
  window.__gogoPass08PointerTrace = [];
  for (const type of ['pointerdown', 'pointerup', 'pointercancel']) window.addEventListener(type, event => {
    window.__gogoPass08PointerTrace.push({type, pointerType:event.pointerType, timeStampMs:+event.timeStamp.toFixed(2), x:+event.clientX.toFixed(2), y:+event.clientY.toFixed(2)});
  }, true);
};
`;

let baselineGame;
if (version === 'before') baselineGame = execFileSync('git', ['show', '7e648b3:gogo-blast/game.js'], { cwd: repoRoot, encoding: 'utf8' });
const server = http.createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, baseUrl).pathname);
  const relativePath = pathname.replace(/^\/gogo-blast\/?/, '');
  const filePath = path.resolve(appRoot, relativePath || 'index.html');
  if (!filePath.startsWith(appRoot + path.sep) && filePath !== path.join(appRoot, 'index.html')) {
    response.writeHead(403).end('Forbidden'); return;
  }
  fs.readFile(filePath, (error, content) => {
    if (error) { response.writeHead(404).end('Not found'); return; }
    if (path.basename(filePath) === 'game.js') {
      if (version === 'before') content = Buffer.from(baselineGame);
      content = Buffer.concat([content, Buffer.from(fixture)]);
    }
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
const snapshot = () => evaluate('window.__gogoPass08Snapshot()');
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
const waitIdle = () => waitUntil('window.__gogoPass08Snapshot().busy', (busy) => !busy, 'arrow exit to settle', 4000);
const waitResult = () => waitUntil('window.__gogoPass08Snapshot().resultVisible', Boolean, 'result card', 8000);

try {
  await new Promise((resolve) => server.listen(4252, '127.0.0.1', resolve));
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
  await send('Page.navigate', { url: baseUrl }); await wait(350); await evaluate('localStorage.clear(); sessionStorage.clear()');
  await send('Page.reload', { ignoreCache: true }); await wait(350);
  const browser = await send('Browser.getVersion');
  await evaluate('window.__gogoPass08EnableTrace()');

  await tapSelector('#startButton');
  let state = await snapshot();
  if (state.level !== 1 || state.progress !== '0%') throw new Error('Level 1 did not start: ' + JSON.stringify(state));
  const level1 = [];
  for (const id of ['c', 'b', 'a']) {
    const point = await tapHead(id); await waitIdle(); level1.push({ id, point, state: await snapshot() });
    await wait(120);
  }
  await waitResult(); await wait(250); const result1 = await snapshot();
  const result1Image = await screenshot('level1-result');
  await tapSelector('#nextButton'); await wait(230);
  let level2Start = await snapshot();
  if (level2Start.level !== 2 || level2Start.arrows.filter((arrow) => !arrow.cleared).length !== 5) throw new Error('Level 2 did not open: ' + JSON.stringify(level2Start));
  const level2Opening = await screenshot('level2-opening');
  const firstLevel2 = 'c';
  const level2Touch = await tapHead(firstLevel2);
  const level2StartTime = await evaluate('performance.now()');
  await wait(255); const level2Flight = await screenshot('level2-first-exit-255ms'); const level2FlightState = await snapshot();
  await waitIdle(); await wait(120); const level2Settled = await snapshot();
  const level2SettledImage = await screenshot('level2-first-exit-settled');
  const level2Moves = [{ id: firstLevel2, point: level2Touch, flight: level2Flight, flightState: level2FlightState, settledImage: level2SettledImage, state: level2Settled, elapsedMs: await evaluate(`performance.now() - ${level2StartTime}`) }];
  let level2Guard = 0;
  while (!(await snapshot()).resultVisible && level2Guard++ < 6) {
    if ((await snapshot()).arrows.every((arrow) => arrow.cleared)) break;
    const eligible = await evaluate('window.__gogoPass08Eligible()');
    const choice = eligible.find((entry) => entry.clear);
    if (!choice) throw new Error('Level 2 has no clear arrow: ' + JSON.stringify(eligible));
    const point = await tapHead(choice.id); await waitIdle(); await wait(100);
    level2Moves.push({ id: choice.id, point, state: await snapshot() });
  }
  await waitResult(); await wait(220); const result2 = await snapshot();
  await tapSelector('#nextButton'); await wait(230);
  const level3Start = await snapshot();
  if (level3Start.level !== 3 || level3Start.arrows.length !== 9 || level3Start.progress !== '0%') throw new Error('Level 3 opening is not the nine-arrow 0% board: ' + JSON.stringify(level3Start));
  const level3OpeningImage = await screenshot('level3-opening');
  const level3Path = ['a', 'b', 'c', 'f', 'h', 'i', 'e', 'd', 'g'];
  const level3Checkpoints = [];
  let firstExitImage;
  let firstExitState;
  for (const [index, id] of level3Path.entries()) {
    const eligible = await evaluate('window.__gogoPass08Eligible()');
    const option = eligible.find((entry) => entry.id === id);
    if (!option || !option.clear) throw new Error(`Level 3 source-order arrow ${id} is blocked: ${JSON.stringify(eligible)}`);
    const point = await tapHead(id);
    const immediate = await snapshot();
    if (index === 0) {
      await wait(255); firstExitImage = await screenshot('level3-first-exit-255ms'); firstExitState = await snapshot();
    }
    await waitIdle(); await wait(120);
    const after = await snapshot();
    const image = await screenshot(`level3-${after.progress.replace('%', 'pct')}`);
    level3Checkpoints.push({ id, clear: option.clear, point, immediate, after: { ...after, image } });
  }
  await waitResult(); await wait(260);
  const level3Result = await snapshot();
  const level3ResultImage = await screenshot('level3-result');
  if (level3Result.resultNext !== 'Level 4' || !level3Result.resultVisible) throw new Error('Level 3 victory card did not advance to Level 4: ' + JSON.stringify(level3Result));
  const report = {
    version, runtime: { browser: browser.product, userAgent: await evaluate('navigator.userAgent'), viewportCssPx: [width, height], deviceScaleFactor: 1, mobileTouchEmulation: true, physicalAndroidChrome: false },
    source: { title: 'GOGO! Blast Gameplay | Line Up & Clear Arrows Effectively', creator: 'Empty Fellow (third party)', url: 'https://www.youtube.com/watch?v=FstZjKyfxXM', videoSha256: '04c7bf4294adb7f062194dfeed8e3479598693db728c9fc513946217bee719c7', width: 290, height: 640, fps: 29.999998, ptsTimescale: 15360 },
    navigation: { level1Path: level1.map(({id,state:s})=>({id,progress:s.progress,remaining:s.arrows.filter(a=>!a.cleared).length})), level1Result: result1, level1ResultImage: result1Image, level2Opening: level2Start, level2OpeningImage: level2Opening, level2Moves, level2Result: result2, level3Opening: level3Start, level3OpeningImage, level3Path, level3Checkpoints, level3FirstExit255ms: {image:firstExitImage,state:firstExitState}, level3Result, level3ResultImage },
    pointerTrace: await evaluate('window.__gogoPass08PointerTrace'), runtimeErrors
  };
  fs.writeFileSync(path.join(reviewDirectory, `touch-replay-${suffix}.json`), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify({ runtime: report.runtime, version, level1: level1.map(({id,state:s})=>({id,progress:s.progress})), level2: {moves:level2Moves.map(({id,state:s})=>({id,progress:s?.progress})), result:result2.resultVisible}, level3: {openingArrows:level3Start.arrows.length, checkpoints:level3Checkpoints.map(({id,after})=>({id,progress:after.progress,remaining:after.arrows.filter(a=>!a.cleared).length})), result:level3Result.resultVisible, next:level3Result.resultNext, image:level3ResultImage}, touches: report.pointerTrace.length, runtimeErrors }, null, 2));
} finally {
  if (socket) socket.close(); if (chrome) chrome.kill('SIGKILL');
  await new Promise((resolve) => server.close(resolve)); await wait(250);
  try { fs.rmSync(profilePath, { recursive: true, force: true, maxRetries: 8, retryDelay: 150 }); } catch {}
}
