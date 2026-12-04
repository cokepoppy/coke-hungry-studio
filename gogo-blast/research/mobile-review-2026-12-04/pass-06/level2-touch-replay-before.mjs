import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const reviewDirectory = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(reviewDirectory, '../../../..');
const appRoot = path.join(repoRoot, 'gogo-blast');
const baselineFiles = Object.fromEntries(['index.html', 'game.js', 'styles.css'].map((name) => [name, execFileSync('git', ['show', 'bc29434:gogo-blast/' + name], { cwd: repoRoot })]));
const baseUrl = 'http://127.0.0.1:4251/gogo-blast/';
const debugPort = 19254;
const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'gogo-blast-pass06-'));
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mime = {
  '.css': 'text/css; charset=utf-8', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json'
};

const fixture = `
window.__gogoPass05Snapshot = () => ({
  now: performance.now(), level: state.level, progress: ui.progressValue.textContent, combo: ui.combo.textContent.trim(),
  arrows: state.arrows.map(entry => ({ id: entry.id, dir: entry.dir, cleared: entry.cleared, leaving: entry.leaving,
    cells: entry.cells, bounds: document.querySelector('[data-arrow-id="' + entry.id + '"]')?.getBoundingClientRect().toJSON() })),
  resultVisible: !ui.result.hidden, resultTitle: ui.result.querySelector('h1')?.textContent,
  boardBounds: ui.board.getBoundingClientRect().toJSON(), modalClasses: ui.modalLayer.className,
  homeHidden: ui.home.hidden, gameHidden: ui.game.hidden
});
window.__gogoPass06Eligible = () => state.arrows.map(entry => ({id:entry.id,dir:entry.dir,color:entry.color,clear:canExit(entry).clear,bounds:document.querySelector('[data-arrow-id=\"'+entry.id+'\"]').getBoundingClientRect().toJSON(),headBounds:document.querySelector('[data-arrow-id=\"'+entry.id+'\"] .arrow-head').getBoundingClientRect().toJSON()}));
window.__gogoPass05ShowResultForLevel = (level) => {
  closeModal();
  state.level = level;
  completeLevel();
  return window.__gogoPass05Snapshot();
};
window.__gogoPass05EnableTrace = () => {
  window.__gogoPass05PointerTrace = [];
  for (const type of ['pointerdown', 'pointerup', 'pointercancel']) window.addEventListener(type, event => {
    window.__gogoPass05PointerTrace.push({type, pointerType:event.pointerType, timeStampMs:+event.timeStamp.toFixed(2), x:+event.clientX.toFixed(2), y:+event.clientY.toFixed(2)});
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
    if (baselineFiles[path.basename(filePath)]) content = baselineFiles[path.basename(filePath)];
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
  const id = ++requestId;
  pending.set(id, { resolve, reject });
  socket.send(JSON.stringify({ id, method, params }));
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
const dispatchTouch = async (type, point) => {
  const touchPoints = point ? [{ id: 1, x: point.x, y: point.y, radiusX: 2, radiusY: 2, force: 1 }] : [];
  await send('Input.dispatchTouchEvent', { type, touchPoints });
};
const tapSelector = async (selector) => {
  const rect = await evaluate(`document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect().toJSON()`);
  const point = { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  await dispatchTouch('touchStart', point); await wait(50); await dispatchTouch('touchEnd', null); await wait(120);
  return point;
};
const arrowPoint = async (id) => evaluate(`(()=>{const r=document.querySelector('[data-arrow-id="${id}"]').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);
const screenshot = async (file) => {
  const result = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  const bytes = Buffer.from(result.data, 'base64');
  fs.writeFileSync(path.join(reviewDirectory, file), bytes);
  return crypto.createHash('sha256').update(bytes).digest('hex');
};
const snapshot = () => evaluate('window.__gogoPass05Snapshot()');
const waitForElapsed = async (startAt, targetMs) => {
  for (let attempt = 0; attempt < 350; attempt += 1) {
    const elapsed = await evaluate(`performance.now() - ${startAt}`);
    if (elapsed >= targetMs) return elapsed;
    await wait(3);
  }
  throw new Error(`Timed out waiting for source offset ${targetMs} ms`);
};

try {
  await new Promise((resolve) => server.listen(4251, '127.0.0.1', resolve));
  chrome = spawn(chromePath, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--remote-allow-origins=*',
    `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profilePath}`, 'about:blank'
  ], { stdio: 'ignore' });
  const createTarget = async () => {
    for (let attempt = 0; attempt < 120; attempt += 1) {
      try {
        return (await (await fetch(`http://127.0.0.1:${debugPort}/json/new?about:blank`, { method: 'PUT' })).json()).id;
      } catch { await wait(100); }
    }
    throw new Error('Timed out creating Chrome page');
  };
  targetId = await createTarget();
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
  await send('Network.setBypassServiceWorker', { bypass: true });
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Emulation.setDeviceMetricsOverride', { width: 290, height: 640, deviceScaleFactor: 1, mobile: true, screenWidth: 290, screenHeight: 640 });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await send('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36', platform: 'Android' });
  await send('Page.navigate', { url: baseUrl }); await wait(350);
  await evaluate('localStorage.clear(); sessionStorage.clear()');
  await send('Page.reload', { ignoreCache: true }); await wait(350);
  const version = await send('Browser.getVersion');
  await tapSelector('#startButton');
  const opening = await snapshot();
  if (opening.level !== 1 || opening.progress !== '0%' || opening.arrows.length !== 3) throw new Error('Level 1 did not start cleanly: ' + JSON.stringify(opening));
  await evaluate('window.__gogoPass05EnableTrace()');
  const openingHash = await screenshot('level1-start-290x640.png');
  const tapArrow = async (id) => {
    const point = await arrowPoint(id);
    await dispatchTouch('touchStart', point); await wait(45); await dispatchTouch('touchEnd', null); await wait(60);
    return { id, point, state: await snapshot() };
  };

  const timerStart = await evaluate('performance.now()');
  const firstTouch = await tapArrow('c');
  const captures = [];
  for (const [offsetMs, nextId] of [[1000, 'b'], [2000, 'a'], [3000, null], [4000, null]]) {
    await waitForElapsed(timerStart, offsetMs);
    const stateAtSample = await snapshot();
    const file = `level1-${String(offsetMs / 1000).padStart(2, '0')}s-290x640.png`;
    const sha256 = await screenshot(file);
    const capturedElapsedMs = await evaluate(`performance.now() - ${timerStart}`);
    captures.push({ sourceOffsetMs: offsetMs, capturedElapsedMs, state: stateAtSample, file, sha256 });
    if (nextId) await tapArrow(nextId);
  }
  const level1FinalState = await snapshot();
  if (!level1FinalState.resultVisible) throw new Error('Level 1 result screen did not open');
  await tapSelector('#nextButton');
  const level2Opening = await snapshot();
  if (level2Opening.level !== 2 || level2Opening.arrows.length !== 5) throw new Error('Level 2 did not start: ' + JSON.stringify(level2Opening));
  const level2OpeningHash = await screenshot('level2-opening-before-290x640.png');
  const eligibleLevel2 = await evaluate('window.__gogoPass06Eligible()');
  const firstUp = eligibleLevel2.find(entry => entry.dir === 'up' && entry.clear);
  if (!firstUp) throw new Error('Level 2 has no immediately-exitable up arrow: ' + JSON.stringify(eligibleLevel2));
  const touchPoint = {x:firstUp.headBounds.x+firstUp.headBounds.width/2,y:firstUp.headBounds.y+firstUp.headBounds.height/2};
  await dispatchTouch('touchStart', touchPoint); await wait(45); await dispatchTouch('touchEnd', null);
  const level2TouchStart = await evaluate('performance.now()');
  await wait(200);
  const level2Flight200Hash = await screenshot('level2-exit-200ms-before-290x640.png');
  const level2Flight200ElapsedMs = await evaluate(`performance.now() - ${level2TouchStart}`);
  await wait(160);
  const level2Flight360Hash = await screenshot('level2-exit-360ms-before-290x640.png');
  const level2Flight360ElapsedMs = await evaluate(`performance.now() - ${level2TouchStart}`);
  await wait(180);
  const level2SettledHash = await screenshot('level2-after-first-exit-before-290x640.png');
  const level2SettledElapsedMs = await evaluate(`performance.now() - ${level2TouchStart}`);
  const level2AfterFirstExit = await snapshot();
  const level3ResultStyleState = await evaluate('window.__gogoPass05ShowResultForLevel(3)');
  const level3ResultStyleHash = await screenshot('level3-result-style-probe-290x640.png');
  const report = {
    capturedAtLocal: new Date().toISOString(),
    runtime: { browser: version.product, userAgent: await evaluate('navigator.userAgent'), viewportCssPx: [290, 640], deviceScaleFactor: 1, mobileTouchEmulation: true, physicalAndroidChrome: false },
    source: {
      title: 'GOGO! Blast Gameplay | Line Up & Clear Arrows Effectively', creator: 'Empty Fellow (third party)',
      url: 'https://www.youtube.com/watch?v=FstZjKyfxXM', videoSha256: '04c7bf4294adb7f062194dfeed8e3479598693db728c9fc513946217bee719c7',
      correspondingOffsetsMs: [0, 1000, 2000, 3000, 4000],
      contextualFrame: { offsetMs: 27000, pts: 414208, sha256: '63c9191152f61ee7709c09f491f0d445df02e1ffc7e09682ec9dc3620f8d9d38', observedState: 'Level 3 victory card; Well done! / Level 4 / Normal / Back' }
    },
    setup: { note: 'The app was loaded at its home screen, then the Play button was activated by emulated CDP touch. The subsequent Level 1 arrows were touched in the video-observed right, center, left order.' },
    opening: { ...opening, file: 'level1-start-290x640.png', sha256: openingHash },
    actionStartPageTimeMs: timerStart,
    firstTouch: { ...firstTouch, elapsedMs: firstTouch.state.now - timerStart },
    captures,
    pointerTrace: await evaluate('window.__gogoPass05PointerTrace'),
    finalState: level1FinalState,
    level2TouchReplay: { opening: level2Opening, openingFile: 'level2-opening-before-290x640.png', openingSha256: level2OpeningHash, eligibleArrows: eligibleLevel2, touchedArrow: firstUp.id, touchPoint, flight200ms: {file:'level2-exit-200ms-before-290x640.png',sha256:level2Flight200Hash,elapsedMs:level2Flight200ElapsedMs}, flight360ms:{file:'level2-exit-360ms-before-290x640.png',sha256:level2Flight360Hash,elapsedMs:level2Flight360ElapsedMs}, settled:{file:'level2-after-first-exit-before-290x640.png',sha256:level2SettledHash,elapsedMs:level2SettledElapsedMs,state:level2AfterFirstExit} },
    level3ResultStyleProbe: { note: 'A test-only hook opened the level 3 completion code path to verify its source-observed radial background remains scoped to that later result. It did not replay Level 3 gameplay.', state: level3ResultStyleState, file: 'level3-result-style-probe-290x640.png', sha256: level3ResultStyleHash },
    runtimeErrors
  };
  fs.writeFileSync(path.join(reviewDirectory, 'touch-replay.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify({ runtime: report.runtime, opening: { progress: opening.progress, arrows: opening.arrows.length, bounds: opening.boardBounds }, firstTouch: { id: firstTouch.id, point: firstTouch.point, progress: firstTouch.state.progress }, captures: captures.map(({sourceOffsetMs,capturedElapsedMs,state,file,sha256})=>({sourceOffsetMs,capturedElapsedMs,progress:state.progress,combo:state.combo,resultVisible:state.resultVisible,file,sha256})), pointerTrace: report.pointerTrace, level2TouchReplay: {openingProgress:level2Opening.progress,eligible:eligibleLevel2.map(({id,dir,clear})=>({id,dir,clear})),touchedArrow:firstUp.id,touchPoint,flight200msElapsed:level2Flight200ElapsedMs,flight360msElapsed:level2Flight360ElapsedMs,settledElapsed:level2SettledElapsedMs,afterProgress:level2AfterFirstExit.progress,afterRemaining:level2AfterFirstExit.arrows.filter(a=>!a.cleared).length},runtimeErrors }, null, 2));
} finally {
  if (socket) socket.close();
  if (chrome) chrome.kill('SIGKILL');
  await new Promise((resolve) => server.close(resolve));
  await wait(250);
  try { fs.rmSync(profilePath, { recursive: true, force: true, maxRetries: 8, retryDelay: 150 }); } catch {}
}
