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
const baseUrl = 'http://127.0.0.1:4259/gogo-blast/';
const debugPort = 19274;
const width = Number(process.env.GOGO_PASS14_WIDTH || 290);
const height = Number(process.env.GOGO_PASS14_HEIGHT || 640);
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'gogo-blast-pass14-'));
const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mime = {
  '.css': 'text/css; charset=utf-8', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.webmanifest': 'application/manifest+json'
};
const fixture = `
window.__pass14Snapshot = () => ({
  level: state.level, progress: ui.progressValue.textContent, cleared: state.cleared, total: state.total,
  busy: state.busy, resultVisible: !ui.result.hidden, hints: state.hints, boardBounds: ui.board.getBoundingClientRect().toJSON(),
  boardImageBounds: document.querySelector('#puzzleBoard image')?.getBoundingClientRect().toJSON(),
  arrows: state.arrows.map(entry => ({id:entry.id,dir:entry.dir,color:entry.color,cleared:entry.cleared,
    buttonBounds:document.querySelector('[data-arrow-id="'+entry.id+'"] .arrow-hit')?.getBoundingClientRect().toJSON(),
    hinted:document.querySelector('[data-arrow-id="'+entry.id+'"]')?.classList.contains('hinted')}))
});
window.__pass14SetHints = count => { state.hints = count; updateHUD(); };
window.__pass14StartLevelFive = () => startLevel(5);
window.__pass14PointerTrace = [];
for (const type of ['pointerdown','pointerup','pointercancel']) window.addEventListener(type,event=>{
  window.__pass14PointerTrace.push({type,pointerType:event.pointerType,x:+event.clientX.toFixed(2),y:+event.clientY.toFixed(2)});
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
const snapshot = () => evaluate('window.__pass14Snapshot()');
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
  const file = `${stem}-${width}x${height}.png`;
  fs.writeFileSync(path.join(reviewDirectory, file), bytes);
  return { file, sha256: crypto.createHash('sha256').update(bytes).digest('hex') };
};

try {
  await new Promise((resolve) => server.listen(4259, '127.0.0.1', resolve));
  chrome = spawn(chromePath, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--remote-allow-origins=*', `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profilePath}`, 'about:blank'], { stdio: 'ignore' });
  for (let attempt = 0; attempt < 300 && !targetId; attempt += 1) {
    try { targetId = (await (await fetch(`http://127.0.0.1:${debugPort}/json/new?about:blank`, { method: 'PUT' })).json()).id; }
    catch { await wait(100); }
  }
  if (!targetId) throw new Error('Could not create Chrome target');
  let wsUrl;
  for (let attempt = 0; attempt < 300 && !wsUrl; attempt += 1) {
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
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: true, screenWidth: width, screenHeight: height });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await send('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.8127.108 Mobile Safari/537.36', platform: 'Android' });
  await send('Page.navigate', { url: baseUrl });
  let appReady = false;
  for (let attempt = 0; attempt < 100; attempt += 1) {
    appReady = await evaluate(`location.href.startsWith('${baseUrl}') && document.readyState === 'complete' && Boolean(document.querySelector('#startButton'))`).catch(() => false);
    if (appReady) break;
    await wait(50);
  }
  if (!appReady) throw new Error(`App did not load at ${await evaluate('location.href').catch(() => 'unknown URL')}`);
  let workerState;
  for (let attempt = 0; attempt < 100; attempt += 1) {
    workerState = await evaluate(`(async()=>({controlled:Boolean(navigator.serviceWorker.controller),cacheNames:await caches.keys()}))()`);
    if (workerState.controlled && workerState.cacheNames.includes('gogo-blast-shell-v37')) break;
    await wait(50);
  }
  if (!workerState?.controlled || !workerState.cacheNames.includes('gogo-blast-shell-v37')) {
    throw new Error('The v37 service worker did not take control and cache the app shell: ' + JSON.stringify(workerState));
  }
  await send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  await send('Page.navigate', { url: baseUrl });
  let offlineReady = false;
  for (let attempt = 0; attempt < 100; attempt += 1) {
    offlineReady = await evaluate(`location.href.startsWith('${baseUrl}') && document.readyState === 'complete' && Boolean(window.__pass14Snapshot)`).catch(() => false);
    if (offlineReady) break;
    await wait(50);
  }
  if (!offlineReady) throw new Error('The app did not reopen from the service-worker shell while network-offline.');
  const offlineState = await evaluate(`(async()=>({controlled:Boolean(navigator.serviceWorker.controller),title:document.title,cacheNames:await caches.keys(),loaded:Boolean(window.__pass14Snapshot)}))()`);
  if (!offlineState.controlled || !offlineState.cacheNames.includes('gogo-blast-shell-v37') || !offlineState.loaded) {
    throw new Error('Offline reload did not retain the cached app shell: ' + JSON.stringify(offlineState));
  }
  const browser = await send('Browser.getVersion');
  await evaluate('window.__pass14StartLevelFive()');
  let current = await snapshot();
  if (current.level !== 5 || current.progress !== '0%' || current.total !== 50 || current.arrows.length !== 4) throw new Error('Level 5 source preview did not load: ' + JSON.stringify(current));
  const imageLoaded = await evaluate('document.querySelector("#puzzleBoard image").getBBox().width === 257');
  if (!imageLoaded) throw new Error('Level 5 source board image did not render at expected size');
  const frames = [{ state: 'initial-0pct', screenshot: await screenshot('level5-initial') }];
  const moves = [];
  await evaluate('window.__pass14SetHints(30)');
  const sequence = ['l5-blue-southeast-down', 'l5-coral-east-up', 'l5-green-east-right', 'l5-blue-upper-east-right'];
  for (const [index, id] of sequence.entries()) {
    await evaluate('document.querySelector("#hintButton").click()');
    const hinted = await evaluate('document.querySelector(".arrow-group.hinted")?.dataset.arrowId || null');
    if (hinted !== id) throw new Error(`Hint ${index + 1} chose ${hinted}, expected ${id}`);
    const point = await evaluate(`(()=>{const group=document.querySelector('[data-arrow-id="${id}"]');const path=group.querySelector('.level-five-lane-hit');if(!path)return null;const q=path.getPointAtLength(path.getTotalLength()*.55);const p=new DOMPoint(q.x,q.y).matrixTransform(path.ownerSVGElement.getScreenCTM());const head=group.querySelector('.arrow-hit').getBoundingClientRect();return{x:+p.x.toFixed(2),y:+p.y.toFixed(2),target:'lane-path',distanceFromHead:Math.round(Math.hypot(p.x-(head.x+head.width/2),p.y-(head.y+head.height/2)))}})()`);
    if (!point || !Number.isFinite(point.x)) throw new Error(`No Level 5 lane hit target for ${id}`);
    if (index === 0 && point.distanceFromHead < 24) throw new Error(`First touch did not hit the lane body: ${JSON.stringify(point)}`);
    const hitTarget = await evaluate(`(()=>{const el=document.elementFromPoint(${point.x},${point.y});return{tag:el?.tagName,className:el?.getAttribute('class'),arrow:el?.closest('.arrow-group')?.dataset.arrowId}})()`);
    console.log(JSON.stringify({ id, point, hitTarget }));
    await tap(point);
    if (index === 3) {
      await wait(25);
      const inFlight = await snapshot();
      if (inFlight.progress !== '8%' || !inFlight.busy) throw new Error('The fourth route did not enter its 8% exit animation: ' + JSON.stringify(inFlight));
      const trailLength = await evaluate('document.querySelector(".level-five-exit-trail")?.getTotalLength() || 0');
      frames.push({ state: 'fourth-route-8pct-exit-in-flight', snapshot: inFlight, trailLength, screenshot: await screenshot('level5-after-4-inflight') });
    }
    current = await waitUntil((value) => value.cleared === index + 1 && !value.busy, `source move ${index + 1}`);
    const expectedProgress = `${(index + 1) * 2}%`;
    if (current.progress !== expectedProgress || current.resultVisible) throw new Error(`Level 5 progress mismatch after ${id}: ${JSON.stringify(current)}`);
    moves.push({ id, hinted, point, hitTarget, touchTarget: 'source centerline', progress: current.progress, remainingInteractiveArrows: current.arrows.filter((entry) => !entry.cleared).length });
    frames.push({ state: `after-${current.progress}`, screenshot: await screenshot(`level5-after-${index + 1}`) });
  }
  const report = {
    runtime: { browser: browser.product, viewportCssPx: [width, height], deviceScaleFactor: 1, mobileTouchEmulation: true, physicalAndroidChrome: false, serviceWorkerBypassed: false, networkOfflineDuringReplay: true },
    offline: { workerState, reload: offlineState, verified: true },
    source: {
      videoSha256: '04c7bf4294adb7f062194dfeed8e3479598693db728c9fc513946217bee719c7',
      boardFrame: { seconds: 67, pts: 1029120 },
      supportedMoves: sequence,
      thirdMoveEvidence: {
        before: { seconds: 78.2, pts: 1201152, progress: '4%', frameSha256: '0767aaa403157541611126db5ba9fbf9a4ee019f43e8b24af39b7e21f078fe9c' },
        inFlight: { seconds: 78.3, pts: 1202688, progress: '6%', frameSha256: 'b0c4dc6f1fd5dc7bf42cebf1fd07378db23bf6d15dd8d73129901d38eedbd48d' },
        settled: { seconds: 78.5, pts: 1205760, progress: '6%', frameSha256: '480e3a24344ac8dc0515082b8a968d93d1a3ec6f2d14f9e2c0e5730835fc75e5' }
      },
      fourthMoveEvidence: {
        before: { seconds: 79.3, pts: 1218048, progress: '6%', frameSha256: 'e098ac8b3d5a313177fff112d1d47586a07e55dcde1511c9a5d9bcd8b08b2434' },
        after: { seconds: 79.4, pts: 1219584, progress: '8%', frameSha256: 'f7aca95bb6b63537d4a6bdf5f9d7d9301b671e5405eb93c293c9c1b2aff9503d' },
        settled: { seconds: 79.5, pts: 1221120, progress: '8%', frameSha256: '8c26e7b82d45134763551d6a63d5dd453e9b114f264c1af5132e8cc1f5a738ee' },
        sourceBoardCenterline: [[3, 90], [185, 90]],
        observation: 'Blue arrow head advances right across the upper horizontal lane as progress changes 6% to 8%.'
      }
    },
    level5: { initial: { level: 5, progress: '0%', interactiveSourceMoves: 4, inferredTotal: 50, tapTarget: 'entire transcribed centerline plus arrowhead' }, moves, final: current },
    frames,
    pointerEvents: await evaluate('window.__pass14PointerTrace'),
    runtimeErrors
  };
  fs.writeFileSync(path.join(reviewDirectory, `level-five-touch-replay-${width}x${height}.json`), JSON.stringify(report, null, 2) + '\n');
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
