import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const reportDirectory = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(reportDirectory, '../../../..');
const appRoot = path.join(repoRoot, 'block-blast');
const baseUrl = 'http://127.0.0.1:4245/block-blast/';
const debugPort = 19251;
const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'block-blast-pass05-'));
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mime = {
  '.css': 'text/css; charset=utf-8', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json'
};
const fixture = `
window.__bbPass05Seed = () => {
  state.mode = 'adventure'; state.adventureLevel = 1; state.adventureObjectiveKind = 'score';
  state.adventureGoal = 128; state.adventureTargets = []; state.adventureProgress = 20;
  state.adventureHandIndex = 3; state.score = 0; state.combo = 0; state.selected = null; state.drag = null;
  state.clearing = null; state.particles = []; state.locked = false; state.gameOver = false;
  state.board = emptyBoard();
  [[2,2],[2,5],...[1,2,3,4,5,6].map((c)=>[4,c]),...[0,1,2,3,4,5,6].map((c)=>[5,c]),
    ...[0,1,2,3,4,5,7].map((c)=>[6,c]),...[0,1,2,3,4,5].map((c)=>[7,c])]
    .forEach(([row,col])=>{ state.board[row][col] = { color: 5 }; });
  state.pieces = [{shape:SHAPES[13],color:5},{shape:SHAPES[0],color:5},{shape:SHAPES[0],color:5}];
  document.getElementById('gameShell').classList.add('is-adventure');
  ui.adventureProgress.hidden = false; ui.adventureProgressTrack.hidden = false; ui.adventureTargets.hidden = true;
  ui.adventureProgressCurrent.textContent = '20'; ui.adventureProgressGoal.textContent = '128';
  ui.adventureProgressFill.style.width = '16%'; ui.score.textContent = '0';
  renderAdventureObjective(); renderTray(); drawBoard(performance.now());
  return window.__bbPass05Snapshot();
};
window.__bbPass05Snapshot = () => ({
  now: performance.now(), progress: ui.adventureProgressCurrent.textContent,
  reward: ui.feedback.textContent.trim(), clearElapsedMs: state.clearing ? performance.now() - state.clearing.start : null,
  clearDurationMs: state.clearing?.duration ?? null, rows: state.clearing?.rows ?? [], cols: state.clearing?.cols ?? [],
  board: state.board.map((row)=>row.map((cell)=>Boolean(cell))),
  boardRect: (()=>{const r=boardCanvas.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}})(),
  tray: [...document.querySelectorAll('.piece-slot')].map((slot)=>slot.getAttribute('aria-label')),
  feedbackClasses: ui.feedback.className
});
`;

const server = http.createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, baseUrl).pathname);
  const relativePath = pathname.replace(/^\/block-blast\/?/, '');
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
const touchTrace = [];
let targetId;
let clearStartAt;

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
const touch = async (type, point) => {
  const touchPoints = point ? [{ id: 1, x: point.x, y: point.y, radiusX: 2, radiusY: 2, force: 1 }] : [];
  await send('Input.dispatchTouchEvent', { type, touchPoints });
};
const tap = async (selector) => {
  const rect = await evaluate(`document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect().toJSON()`);
  const point = { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  await touch('touchStart', point); await wait(45); await touch('touchEnd', null); await wait(100);
  return point;
};
const screenshot = async (name) => {
  const result = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  const bytes = Buffer.from(result.data, 'base64');
  fs.writeFileSync(path.join(reportDirectory, name), bytes);
  return crypto.createHash('sha256').update(bytes).digest('hex');
};
const getSnapshot = () => evaluate('window.__bbPass05Snapshot()');
const waitForElapsed = async (targetMs) => {
  for (let attempt = 0; attempt < 200; attempt += 1) {
    const elapsed = await evaluate(`performance.now() - ${clearStartAt}`);
    if (elapsed >= targetMs) return elapsed;
    await wait(4);
  }
  throw new Error(`Clear animation did not reach ${targetMs} ms`);
};

try {
  await new Promise((resolve) => server.listen(4245, '127.0.0.1', resolve));
  chrome = spawn(chromePath, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--remote-allow-origins=*',
    `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profilePath}`, 'about:blank'
  ], { stdio: 'ignore' });
  const createTarget = async () => {
    for (let attempt = 0; attempt < 120; attempt += 1) {
      try {
        const result = await (await fetch(`http://127.0.0.1:${debugPort}/json/new?about:blank`, { method: 'PUT' })).json();
        return result.id;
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
  await send('Network.setBypassServiceWorker', { bypass: false });
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true, screenWidth: 390, screenHeight: 844 });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await send('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36', platform: 'Android' });
  await send('Page.navigate', { url: baseUrl }); await wait(450);
  await evaluate('localStorage.clear(); sessionStorage.clear()');
  await send('Page.reload', { ignoreCache: true }); await wait(450);
  const userAgent = await evaluate('navigator.userAgent');
  const browserVersion = await send('Browser.getVersion');
  await tap('#openAdventure'); await tap('#startAdventure'); await wait(120);
  const seeded = await evaluate('window.__bbPass05Seed()');
  const openingHash = await screenshot('clear-before-touch-390x844.png');
  await evaluate(`window.__bbTouchTrace=[];for(const type of ['pointerdown','pointermove','pointerup','pointercancel'])window.addEventListener(type,event=>window.__bbTouchTrace.push({type,pointerType:event.pointerType,x:+event.clientX.toFixed(2),y:+event.clientY.toFixed(2)}),true)`);

  const opening = seeded.boardRect;
  const firstCube = await evaluate("document.querySelector('#pieceTray .piece-slot:nth-child(1) .mini-cube').getBoundingClientRect().toJSON()");
  const start = { x: firstCube.x + firstCube.width / 2, y: firstCube.y + firstCube.height / 2 };
  const cell = opening.width / 8;
  const end = { x: opening.x + 6.5 * cell, y: opening.y + 6.5 * cell };
  await touch('touchStart', start); await wait(45);
  await touch('touchMove', { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 }); await wait(45);
  await touch('touchMove', end); await wait(20); await touch('touchEnd', null);
  const started = await getSnapshot();
  if (started.rows.length !== 2 || started.progress !== '20') throw new Error('Touch did not enter the source-observed double-row clear: ' + JSON.stringify(started));
  clearStartAt = started.now - started.clearElapsedMs;

  const captures = [];
  for (const targetMs of [0, 167, 367, 610]) {
    if (targetMs > 0) await waitForElapsed(targetMs);
    const stateAtCapture = await getSnapshot();
    const actualElapsedMs = stateAtCapture.now - clearStartAt;
    const file = `clear-${String(targetMs).padStart(3, '0')}ms-390x844.png`;
    const hash = await screenshot(file);
    captures.push({ targetElapsedMs: targetMs, actualElapsedMs, state: stateAtCapture, file, sha256: hash });
  }
  const finalState = await getSnapshot();
  const report = {
    capturedAtLocal: new Date().toISOString(),
    runtime: { browser: browserVersion.product, userAgent, viewportCssPx: [390, 844], deviceScaleFactor: 1, mobileTouchEmulation: true, physicalAndroidChrome: false },
    source: {
      url: 'https://www.youtube.com/watch?v=xVpOH2LS8yM',
      videoSha256: 'd9dc229c8edd709cdc39789532a7177df177bf541cdde271f9a8e6b4a9c50b58',
      triggerFrameActualSeconds: 20.811758811,
      progressRewardFrameActualSeconds: 20.978787373,
      goodRewardFrameActualSeconds: 21.179221647,
      postClearFrameActualSeconds: 21.413061634,
      correspondingClearOffsetsMs: [0, 167, 367, 601],
      framePngSha256: {
        trigger: 'a242c56588e77354701af60ff3e2bb10ff21896961c3aa70c1e513f33493b8de',
        progressReward: 'f04769823b45d4a0300b4f5d0ab2a986a10bf2c8e5ab50b98dfdddabe7dcb1e7',
        goodReward: 'ac140810fd7e442fb14b6784f30ab0c13984b3dba423e10d4d6bf0e31ed09795',
        postClear: '8176db508a2035573acf23861f4f3e8d03b43eb0fc14afe3fecec0175170ebc2'
      },
      note: 'Frame digests above are checked against the committed 30 fps source-frame ledger; the source video is a third-party walkthrough, not an official capture.'
    },
    fixture: { note: 'A source-derived board snapshot and a three-cell corner piece were seeded through a test-only hook in the local HTTP response; the actual piece placement used emulated CDP touch events.' },
    opening: seeded,
    touch: { start, end, destinationRow: 6, destinationCol: 6, trace: await evaluate('window.__bbTouchTrace') },
    captures,
    finalState,
    runtimeErrors,
    screenshots: { beforeTouch: { file: 'clear-before-touch-390x844.png', sha256: openingHash } }
  };
  fs.writeFileSync(path.join(reportDirectory, 'touch-replay.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify({ runtime: report.runtime, touch: report.touch, captures: report.captures.map(({targetElapsedMs,actualElapsedMs,state,file,sha256})=>({targetElapsedMs,actualElapsedMs,progress:state.progress,reward:state.reward,clearDurationMs:state.clearDurationMs,clearElapsedMs:state.clearElapsedMs,file,sha256})), finalState: report.finalState, runtimeErrors }, null, 2));
} finally {
  if (socket) socket.close();
  if (chrome) chrome.kill('SIGKILL');
  await new Promise((resolve) => server.close(resolve));
  await wait(250);
  try { fs.rmSync(profilePath, { recursive: true, force: true, maxRetries: 8, retryDelay: 150 }); } catch {}
}
