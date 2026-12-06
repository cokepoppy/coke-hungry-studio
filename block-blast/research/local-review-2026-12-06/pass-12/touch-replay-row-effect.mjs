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
const baseUrl = 'http://127.0.0.1:4255/block-blast/';
const debugPort = 19265;
const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'block-blast-pass12-'));
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mime = { '.css': 'text/css; charset=utf-8', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };

const fixture = `
window.__bbPass12Seed = () => {
  state.mode = 'classic'; state.score = 0; state.best = 0; state.combo = 0;
  state.selected = null; state.drag = null; state.clearing = null; state.particles = [];
  state.locked = false; state.gameOver = false; state.board = emptyBoard();
  for (let col = 0; col < 7; col += 1) state.board[6][col] = { color: 0 };
  const single = SHAPES.find((item) => item.name === 'single');
  state.pieces = [{ shape: single, color: 0 }, { shape: single, color: 1 }, { shape: single, color: 2 }];
  document.getElementById('gameShell').classList.remove('is-hidden', 'is-adventure');
  ui.score.textContent = '0'; ui.best.textContent = '0'; ui.comboValue.textContent = '0'; updateComboDisplay(); renderTray(); drawBoard(performance.now());
  const r = boardCanvas.getBoundingClientRect();
  return { boardRect: { x: r.x, y: r.y, width: r.width, height: r.height }, seededRow: 6, occupiedCols: [0,1,2,3,4,5,6] };
};
window.__bbPass12Snapshot = () => ({
  score: ui.score.textContent, combo: String(state.combo),
  clearElapsedMs: state.clearing ? performance.now() - state.clearing.start : null,
  clearDurationMs: state.clearing?.duration ?? null, rows: state.clearing?.rows ?? [], cols: state.clearing?.cols ?? [],
  board: state.board.map((row) => row.map((cell) => Boolean(cell))),
  pieceCount: state.pieces.filter(Boolean).length
});
window.__bbPass12CaptureBoard = async (targets) => {
  const clearStart = state.clearing.start;
  const captures = [];
  for (const targetMs of targets) {
    await new Promise((resolve) => {
      const sample = () => {
        if (performance.now() - clearStart < targetMs) { requestAnimationFrame(sample); return; }
        drawBoard(performance.now()); drawParticles(0);
        const actualElapsedMs = performance.now() - clearStart;
        const crop = document.createElement('canvas'); crop.width = 540; crop.height = 540;
        const ctx = crop.getContext('2d'); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(boardCanvas, 0, 0, 540, 540);
        const rect = boardCanvas.getBoundingClientRect();
        ctx.drawImage(effectCanvas, rect.x * state.effectDpr, rect.y * state.effectDpr, rect.width * state.effectDpr, rect.height * state.effectDpr, 0, 0, 540, 540);
        captures.push({ targetElapsedMs: targetMs, actualElapsedMs,
          state: { score: ui.score.textContent, combo: String(state.combo), clearElapsedMs: state.clearing ? performance.now() - clearStart : null,
            clearDurationMs: state.clearing?.duration ?? null, rows: state.clearing?.rows ?? [], cols: state.clearing?.cols ?? [] },
          dataUrl: crop.toDataURL('image/png') });
        resolve();
      };
      requestAnimationFrame(sample);
    });
  }
  return captures;
};
window.__bbPass12ArmCapture = () => {
  window.__bbPass12CapturePromise = null;
  window.addEventListener('pointerup', () => {
    if (state.clearing) window.__bbPass12CapturePromise = window.__bbPass12CaptureBoard([0,67,167,233,267,500,1000,1500]);
  }, { once: true });
};
`;

const server = http.createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, baseUrl).pathname);
  const relativePath = pathname.replace(/^\/block-blast\/?/, '');
  const filePath = path.resolve(appRoot, relativePath || 'index.html');
  if (!filePath.startsWith(appRoot + path.sep) && filePath !== path.join(appRoot, 'index.html')) { response.writeHead(403).end('Forbidden'); return; }
  fs.readFile(filePath, (error, content) => {
    if (error) { response.writeHead(404).end('Not found'); return; }
    if (path.basename(filePath) === 'game.js') content = Buffer.concat([content, Buffer.from(fixture)]);
    response.writeHead(200, { 'Content-Type': mime[path.extname(filePath)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    response.end(content);
  });
});

let chrome; let socket; let requestId = 0; let targetId;
const pending = new Map(); const runtimeErrors = [];
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++requestId; pending.set(id, { resolve, reject }); socket.send(JSON.stringify({ id, method, params }));
});
const evaluate = async (expression) => {
  const response = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.exception?.description || response.exceptionDetails.text);
  return response.result.value;
};
const touch = (type, point) => send('Input.dispatchTouchEvent', { type, touchPoints: point ? [{ id: 1, x: point.x, y: point.y, radiusX: 2, radiusY: 2, force: 1 }] : [] });
const screenshot = async (filename) => {
  const result = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  const bytes = Buffer.from(result.data, 'base64'); fs.writeFileSync(path.join(reportDirectory, filename), bytes);
  return crypto.createHash('sha256').update(bytes).digest('hex');
};

try {
  await new Promise((resolve) => server.listen(4255, '127.0.0.1', resolve));
  chrome = spawn(chromePath, ['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-allow-origins=*',`--remote-debugging-port=${debugPort}`,`--user-data-dir=${profilePath}`,'about:blank'], { stdio: 'ignore' });
  for (let i = 0; i < 120 && !targetId; i += 1) {
    try { const tabs = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json(); targetId = tabs.find((tab) => tab.type === 'page')?.id; } catch {}
    await wait(100);
  }
  if (!targetId) throw new Error('Chrome DevTools target did not open');
  const tabs = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
  socket = new WebSocket(tabs.find((tab) => tab.id === targetId).webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
  socket.onmessage = (event) => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.exceptionThrown') runtimeErrors.push(message.params.exceptionDetails.text);
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') runtimeErrors.push(message.params.args.map((arg) => arg.value || arg.description || '').join(' '));
    if (!message.id || !pending.has(message.id)) return;
    const task = pending.get(message.id); pending.delete(message.id);
    message.error ? task.reject(new Error(message.error.message)) : task.resolve(message.result);
  };
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 693, deviceScaleFactor: 1, mobile: true, screenWidth: 390, screenHeight: 693 });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await send('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36', platform: 'Android' });
  await send('Page.navigate', { url: baseUrl }); await wait(500);
  await evaluate('localStorage.clear(); sessionStorage.clear()'); await send('Page.reload', { ignoreCache: true }); await wait(500);
  await evaluate("document.querySelector('#openClassic').click()"); await wait(150);
  const fixtureState = await evaluate('window.__bbPass12Seed()');
  await evaluate('window.__bbPass12ArmCapture()');
  const firstCube = await evaluate("document.querySelector('#pieceTray .piece-slot:nth-child(1) .mini-cube').getBoundingClientRect().toJSON()");
  const board = fixtureState.boardRect;
  const start = { x: firstCube.x + firstCube.width / 2, y: firstCube.y + firstCube.height / 2 };
  const end = { x: board.x + 7.5 * board.width / 8, y: board.y + 6.5 * board.height / 8 };
  await touch('touchStart', start); await wait(45); await touch('touchMove', end); await wait(25); await touch('touchEnd', null);
  const captures = await evaluate('window.__bbPass12CapturePromise');
  if (!captures || captures[0].state.rows.join(',') !== '6' || captures[0].state.cols.length || captures[0].state.clearDurationMs !== 250) throw new Error('Touch replay did not trigger the intended one-row clear');
  for (const capture of captures) {
    const filename = `local-row-clear-${String(capture.targetElapsedMs).padStart(4, '0')}ms-540x540.png`;
    const bytes = Buffer.from(capture.dataUrl.split(',')[1], 'base64'); fs.writeFileSync(path.join(reportDirectory, filename), bytes);
    capture.filename = filename; capture.sha256 = crypto.createHash('sha256').update(bytes).digest('hex'); delete capture.dataUrl;
  }
  const report = {
    capturedAtLocal: new Date().toISOString(),
    runtime: { browser: (await send('Browser.getVersion')).product, viewportCssPx: [390,693], deviceScaleFactor: 1, mobileTouchEmulation: true, physicalAndroidChrome: false },
    fixture: { kind: 'effect timing only; not source deal or score comparison', row: 6, initialFilledColumns: [0,1,2,3,4,5,6], placedShape: 'single', placedColor: 'cyan', destinationRow: 6, destinationCol: 7 },
    touch: { start, end }, captures, finalState: await evaluate('window.__bbPass12Snapshot()'), runtimeErrors
  };
  fs.writeFileSync(path.join(reportDirectory, 'local-row-clear-touch-replay.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify({ runtime: report.runtime, fixture: report.fixture, touch: report.touch, captures: captures.map(({ targetElapsedMs, actualElapsedMs, state, filename, sha256 }) => ({ targetElapsedMs, actualElapsedMs, state, filename, sha256 })), finalState: report.finalState, runtimeErrors }, null, 2));
} finally {
  if (socket) socket.close(); if (chrome) chrome.kill('SIGKILL');
  await new Promise((resolve) => server.close(resolve)); await wait(250);
  try { fs.rmSync(profilePath, { recursive: true, force: true, maxRetries: 8, retryDelay: 150 }); } catch {}
}
