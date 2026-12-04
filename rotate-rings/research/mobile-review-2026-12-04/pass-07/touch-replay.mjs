import fs from 'node:fs';
import { createHash } from 'node:crypto';

const outputDir = new URL('.', import.meta.url).pathname;
const baseUrl = 'http://127.0.0.1:8123/';
const targets = await (await fetch('http://127.0.0.1:19262/json/list')).json();
const page = targets.find((item) => item.type === 'page');
if (!page) throw new Error('Headless Chrome page target was not found');

const socket = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
let commandId = 0;
const pending = new Map();
const runtimeErrors = [];
socket.onmessage = ({ data }) => {
  const message = JSON.parse(data);
  if (message.method === 'Runtime.exceptionThrown') {
    const error = message.params.exceptionDetails;
    runtimeErrors.push({ kind: 'exception', text: error.text, message: error.exception?.description || '', callFrames: error.stackTrace?.callFrames?.slice(0, 3) || [] });
  }
  if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') runtimeErrors.push({ kind: 'console', text: message.params.entry.text });
  if (!message.id || !pending.has(message.id)) return;
  const callbacks = pending.get(message.id);
  pending.delete(message.id);
  message.error ? callbacks.reject(new Error(`${message.error.message}: ${JSON.stringify(message.error)}`)) : callbacks.resolve(message.result);
};

const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++commandId;
  pending.set(id, { resolve, reject });
  socket.send(JSON.stringify({ id, method, params }));
});
const evaluate = async (expression) => {
  const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
  return result.result.value;
};
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const waitUntil = async (expression, timeoutMs = 8000) => {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    if (await evaluate(expression)) return;
    await wait(50);
  }
  throw new Error(`Timed out waiting for ${expression}`);
};
const capture = async (name) => {
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  const png = Buffer.from(shot.data, 'base64');
  fs.writeFileSync(`${outputDir}${name}.png`, png);
  return { filename: `${name}.png`, sha256: createHash('sha256').update(png).digest('hex') };
};
const readScreen = async () => evaluate(`(() => ({
  viewportCssPx: [innerWidth, innerHeight], dpr: devicePixelRatio,
  level: document.querySelector('#levelLabel').textContent,
  score: Number(document.querySelector('#scoreValue').textContent),
  pieces: [...document.querySelectorAll('.puzzle-piece')].map((node) => node.dataset.pieceId),
  tutorialDisplay: getComputedStyle(document.querySelector('#tutorialCard')).display,
  toast: document.querySelector('#toast').textContent,
  modalHidden: document.querySelector('#modalLayer').hidden,
  resultDetailsHidden: document.querySelector('#resultDetails').classList.contains('is-hidden'),
  resultScore: document.querySelector('#resultScore').textContent,
  nextButton: document.querySelector('#nextLevelButton').textContent
}))()`);

await send('Page.enable');
await send('Runtime.enable');
await send('Log.enable');
await send('Network.enable');
await send('Network.setBypassServiceWorker', { bypass: true });
await send('Page.navigate', { url: 'about:blank' });
await send('Emulation.setDeviceMetricsOverride', { width: 392, height: 853, deviceScaleFactor: 1.5, mobile: true, screenWidth: 392, screenHeight: 853 });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
await send('Page.navigate', { url: baseUrl });
await waitUntil("document.readyState === 'complete' && !!document.querySelector('#ringBoard')");
await send('Emulation.setDeviceMetricsOverride', { width: 392, height: 853, deviceScaleFactor: 1.5, mobile: true, screenWidth: 392, screenHeight: 853 });

await evaluate("localStorage.setItem('rotate-rings-progress-v1', JSON.stringify({level:10,score:0,tutorialSeen:true,won:false,musicEnabled:false,effectsEnabled:false,vibrationEnabled:false,run:null}))");
await send('Page.reload', { ignoreCache: true });
await waitUntil("document.querySelector('#levelLabel')?.textContent === 'Level 10'");
await wait(250);
await evaluate(`(() => {
  window.__rrRevealEvents = [];
  const pushOnce = (type) => {
    if (!window.__rrRevealEvents.some((event) => event.type === type)) window.__rrRevealEvents.push({ type, wallTimeMs: Date.now() });
  };
  const modal = document.querySelector('#modalLayer');
  const details = document.querySelector('#resultDetails');
  new MutationObserver(() => { if (!modal.hidden) pushOnce('resultModalOpened'); }).observe(modal, { attributes: true, attributeFilter: ['hidden'] });
  new MutationObserver(() => { if (!details.classList.contains('is-hidden')) pushOnce('scoreDetailsShown'); }).observe(details, { attributes: true, attributeFilter: ['class'] });
  return true;
})()`);

const touchEvents = [];
const findPoint = async (pieceId, localX, localY) => evaluate(`(() => {
  const group = document.querySelector('[data-piece-id="${pieceId}"]');
  const svg = document.querySelector('#ringBoard');
  if (!group) throw new Error('Piece not found: ${pieceId}');
  const matrix = group.getScreenCTM();
  const point = svg.createSVGPoint();
  point.x = 0; point.y = 0;
  const center = point.matrixTransform(matrix);
  point.x = ${localX}; point.y = ${localY};
  const start = point.matrixTransform(matrix);
  const hitId = document.elementFromPoint(start.x, start.y)?.closest('[data-piece-id]')?.dataset.pieceId || '';
  return { center: { x: center.x, y: center.y }, start: { x: start.x, y: start.y }, angle: Number(group.getAttribute('transform').match(/rotate\\(([-0-9.]+)/)?.[1] || 0), hitId };
})()`);
const sendTouch = async (type, point, id = 1) => send('Input.dispatchTouchEvent', {
  type,
  touchPoints: type === 'touchEnd' ? [] : [{ x: point.x, y: point.y, id, radiusX: 3, radiusY: 3, force: 1 }],
});
const gesture = async (pieceId, localX, localY, requestedRotation) => {
  let geometry = await findPoint(pieceId, localX, localY);
  if (geometry.hitId !== pieceId) {
    const exposed = await evaluate(`(() => {
      const group = document.querySelector('[data-piece-id="${pieceId}"]');
      const svg = document.querySelector('#ringBoard');
      const matrix = group.getScreenCTM();
      const point = svg.createSVGPoint();
      point.x = 0; point.y = 0;
      const c = point.matrixTransform(matrix);
      const candidates = [];
      for (const [x, y] of [[-52,-22],[-42,-22],[-30,-22],[-15,-22],[0,-22],[15,-22],[30,-22],[42,-22],[48,0],[42,12],[32,18],[20,18],[0,18]]) {
        point.x = x; point.y = y;
        const p = point.matrixTransform(matrix);
        const hitId = document.elementFromPoint(p.x, p.y)?.closest('[data-piece-id]')?.dataset.pieceId || '';
        candidates.push({ x: p.x, y: p.y, hitId, local: [x, y] });
      }
      return { center: { x: c.x, y: c.y }, candidates };
    })()`);
    const found = exposed.candidates.find((candidate) => candidate.hitId === pieceId);
    if (!found) throw new Error(`No exposed touch point for ${pieceId}: ${JSON.stringify(exposed.candidates)}`);
    geometry = { ...geometry, center: exposed.center, start: { x: found.x, y: found.y }, hitId: found.hitId };
  }
  const before = geometry.angle;
  const delta = ((requestedRotation - before + 540) % 360) - 180;
  const radius = Math.hypot(geometry.start.x - geometry.center.x, geometry.start.y - geometry.center.y);
  const startAngle = Math.atan2(geometry.start.y - geometry.center.y, geometry.start.x - geometry.center.x);
  await sendTouch('touchStart', geometry.start);
  for (let step = 1; step <= 30; step += 1) {
    const angle = startAngle + delta * step / 30 * Math.PI / 180;
    const point = { x: geometry.center.x + radius * Math.cos(angle), y: geometry.center.y + radius * Math.sin(angle) };
    await sendTouch('touchMove', point);
    await wait(12);
  }
  const end = { x: geometry.center.x + radius * Math.cos(startAngle + delta * Math.PI / 180), y: geometry.center.y + radius * Math.sin(startAngle + delta * Math.PI / 180) };
  await sendTouch('touchEnd', end);
  const touchEndWallTimeMs = Date.now();
  await wait(560);
  const state = await readScreen();
  touchEvents.push({ pieceId, input: '30 mobile touch-move events with pointer release', touchStartCssPx: geometry.start, touchEndCssPx: end, centerCssPx: geometry.center, hitId: geometry.hitId, angleBefore: before, requestedReleaseAngle: requestedRotation, angleDelta: delta, touchEndWallTimeMs, resultingScore: state.score, remainingPieces: state.pieces.length, toast: state.toast });
  return state;
};
const tapAligned = async (pieceId, localX, localY) => {
  let geometry = await findPoint(pieceId, localX, localY);
  if (geometry.hitId !== pieceId) throw new Error(`Aligned tap hit ${geometry.hitId || 'nothing'} instead of ${pieceId}`);
  await sendTouch('touchStart', geometry.start, 2);
  await sendTouch('touchEnd', geometry.start, 2);
  const touchEndWallTimeMs = Date.now();
  await wait(560);
  const state = await readScreen();
  touchEvents.push({ pieceId, input: 'mobile touch tap at its authored release angle', touchStartCssPx: geometry.start, touchEndCssPx: geometry.start, centerCssPx: geometry.center, hitId: geometry.hitId, angleBefore: geometry.angle, requestedReleaseAngle: geometry.angle, angleDelta: 0, touchEndWallTimeMs, resultingScore: state.score, remainingPieces: state.pieces.length, toast: state.toast });
  return state;
};

const screenshots = {};
const states = {};
states.opening = await readScreen();
screenshots.opening = await capture('local-level-10-opening-588x1280');
states.afterAmberHook = await gesture('amber-hook', -27, -22, 48);
screenshots.afterAmberHook = await capture('local-level-10-after-amber-hook-588x1280');
states.afterRoseRail = await gesture('rose-rail', -34, -22, 85);
screenshots.afterRoseRail = await capture('local-level-10-after-rose-rail-588x1280');
states.afterBlueCyanPair = await tapAligned('blue-north', 0, -45);
screenshots.afterBlueCyanPair = await capture('local-level-10-after-blue-cyan-pair-588x1280');
states.afterGreenCenter = await gesture('green-center', -35, -22, 90);
screenshots.afterGreenCenter = await capture('local-level-10-after-green-center-588x1280');
states.afterVioletNorth = await gesture('violet-north', 0, -45, 90);
screenshots.afterVioletNorth = await capture('local-level-10-after-violet-north-588x1280');
states.afterRoseVioletPair = await gesture('rose-east', 0, -45, 180);
screenshots.afterRoseVioletPair = await capture('local-level-10-after-rose-violet-pair-588x1280');
await wait(750);
states.resultRibbon = await readScreen();
states.resultRibbon.elapsedFromFinalTouchMs = Date.now() - touchEvents.at(-1).touchEndWallTimeMs;
screenshots.resultRibbon = await capture('local-level-10-result-ribbon-only-588x1280');
await wait(380);
states.result = await readScreen();
states.result.elapsedFromFinalTouchMs = Date.now() - touchEvents.at(-1).touchEndWallTimeMs;
screenshots.result = await capture('local-level-10-result-588x1280');

const nextButtonPoint = await evaluate(`(() => { const r = document.querySelector('#nextLevelButton').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
await sendTouch('touchStart', nextButtonPoint, 3);
await sendTouch('touchEnd', nextButtonPoint, 3);
await waitUntil("document.querySelector('#levelLabel')?.textContent === 'Level 11'");
await wait(250);
states.nextLevel = await readScreen();
screenshots.nextLevel = await capture('local-level-11-after-touch-transition-588x1280');
touchEvents.push({ target: 'Level 11 result button', input: 'mobile touch tap', touchStartCssPx: nextButtonPoint, touchEndCssPx: nextButtonPoint, resultingLevel: states.nextLevel.level, resultingScore: states.nextLevel.score, remainingPieces: states.nextLevel.pieces.length });

const report = {
  source: {
    url: 'https://www.youtube.com/watch?v=tJ0kVDFUmQU',
    attribution: 'IOSTouchplayHD third-party real-play capture, downloaded 588x1280 at 60 fps',
    sourceVideoSha256: '41a79e76cda16a56d5d2769e6802c125de112719aae725408c82ac7c5a8e2dd8',
    sourceAudioSha256: '6ae3c17ac455347fc2d514f5c58d583839f85f1f6770402d43da6deb667f38ac',
    sourceAudioLimit: 'M4A is the mixed recording track. Original game music and per-effect stems cannot be isolated or matched; local audio was muted for deterministic touch capture.',
  },
  local: { browser: 'Chrome 158 headless CDP mobile touch emulation', viewportCssPx: [392, 853], dpr: 1.5, screenshotPx: [588, 1280], states, screenshots },
  replay: {
    method: 'CDP Input.dispatchTouchEvent; one pointer; 30 interpolated move events per drag',
    touchEvents,
    revealEvents: await evaluate(`(() => {
      const finalTouch = ${touchEvents.filter((event) => event.pieceId).at(-1).touchEndWallTimeMs};
      return (window.__rrRevealEvents || []).map((event) => ({ ...event, elapsedFromFinalTouchMs: event.wallTimeMs - finalTouch }));
    })()`),
    runtimeErrors,
  },
};
fs.writeFileSync(`${outputDir}touch-replay.json`, `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify({ states: Object.fromEntries(Object.entries(states).map(([name, state]) => [name, { level: state.level, score: state.score, pieces: state.pieces.length, modalHidden: state.modalHidden, resultScore: state.resultScore, nextButton: state.nextButton }])), screenshots, touchEvents, runtimeErrors }, null, 2));
socket.close();
