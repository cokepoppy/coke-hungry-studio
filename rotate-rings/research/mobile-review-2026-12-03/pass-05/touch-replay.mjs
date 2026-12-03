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
  if (message.method === 'Runtime.exceptionThrown') runtimeErrors.push(message.params.exceptionDetails.text);
  if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') runtimeErrors.push(message.params.entry.text);
  if (!message.id || !pending.has(message.id)) return;
  const callbacks = pending.get(message.id);
  pending.delete(message.id);
  message.error ? callbacks.reject(new Error(`${message.error.message}: ${JSON.stringify(message.error)} (method ${pending.get(message.id)?.method || 'unknown'})`)) : callbacks.resolve(message.result);
};

const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++commandId;
  pending.set(id, { resolve, reject, method });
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
  fs.writeFileSync(`${outputDir}${name}.png`, Buffer.from(shot.data, 'base64'));
};
const readScreen = async () => evaluate(`(() => ({
  viewport: [innerWidth, innerHeight], dpr: devicePixelRatio,
  level: document.querySelector('#levelLabel').textContent,
  score: Number(document.querySelector('#scoreValue').textContent),
  pieces: [...document.querySelectorAll('.puzzle-piece')].map((node) => node.dataset.pieceId),
  tutorialDisplay: getComputedStyle(document.querySelector('#tutorialCard')).display,
  toast: document.querySelector('#toast').textContent,
  modalHidden: document.querySelector('#modalLayer').hidden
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

const boardCaptures = [];
for (const level of [9, 10, 11, 12]) {
  await evaluate(`localStorage.setItem('rotate-rings-progress-v1', JSON.stringify({level:${level},score:0,tutorialSeen:true,won:false,musicEnabled:false,effectsEnabled:false,vibrationEnabled:false,run:null}))`);
  await send('Page.reload', { ignoreCache: true });
  await waitUntil(`document.querySelector('#levelLabel')?.textContent === 'Level ${level}'`);
  await wait(300);
  const state = await readScreen();
  const imageName = `local-level-${level}-588x1280`;
  await capture(imageName);
  boardCaptures.push({ imageName, state });
}

await evaluate("localStorage.setItem('rotate-rings-progress-v1', JSON.stringify({level:10,score:0,tutorialSeen:true,won:false,musicEnabled:false,effectsEnabled:false,vibrationEnabled:false,run:null}))");
await send('Page.reload', { ignoreCache: true });
await waitUntil("document.querySelector('#levelLabel')?.textContent === 'Level 10' && !!document.querySelector('[data-piece-id=\\\"amber-hook\\\"]')");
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
  const delta = ((requestedRotation - geometry.angle + 540) % 360) - 180;
  const radius = Math.hypot(geometry.start.x - geometry.center.x, geometry.start.y - geometry.center.y);
  const startAngle = Math.atan2(geometry.start.y - geometry.center.y, geometry.start.x - geometry.center.x);
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: geometry.start.x, y: geometry.start.y, id: 1, radiusX: 3, radiusY: 3, force: 1 }] });
  for (let step = 1; step <= 30; step += 1) {
    const angle = startAngle + delta * step / 30 * Math.PI / 180;
    await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: geometry.center.x + radius * Math.cos(angle), y: geometry.center.y + radius * Math.sin(angle), id: 1, radiusX: 3, radiusY: 3, force: 1 }] });
    await wait(12);
  }
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await wait(520);
  return readScreen();
};

const firstRelease = await gesture('rose-rail', -34, -22, 85);
await capture('local-level-10-after-touch-release-1');
const bluePoint = await findPoint('blue-north', 0, -45);
await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: bluePoint.start.x, y: bluePoint.start.y, id: 2, radiusX: 3, radiusY: 3, force: 1 }] });
await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
await wait(100);
const blockedAttempt = await readScreen();
await capture('local-level-10-blocked-blue-touch');
const amberRelease = await gesture('amber-hook', -27, -22, 48);
await capture('local-level-10-after-touch-release-2');
await evaluate(`localStorage.setItem('rotate-rings-progress-v1', JSON.stringify({level:10,score:800,tutorialSeen:true,won:false,musicEnabled:false,effectsEnabled:false,vibrationEnabled:false,run:{level:10,pieces:{'blue-north':{angle:30,removed:true},'amber-rail':{angle:12,removed:false},'violet-east':{angle:45,removed:false},'cyan-west':{angle:8,removed:false},'green-center':{angle:25,removed:false},'rose-east':{angle:7,removed:false},'rose-rail':{angle:0,removed:false},'violet-south':{angle:80,removed:false}}}}))`);
await send('Page.reload', { ignoreCache: true });
await waitUntil("document.querySelector('#levelLabel')?.textContent === 'Level 10'");
const progressMigration = await readScreen();
await capture('local-level-10-progress-migration');

const report = {
  source: {
    url: 'https://www.youtube.com/watch?v=tJ0kVDFUmQU',
    attribution: 'IOSTouchplayHD third-party 60 fps gameplay capture',
    sha256: '41a79e76cda16a56d5d2769e6802c125de112719aae725408c82ac7c5a8e2dd8',
    sourceFrames: [
      { level: 9, time: 156.25, pts: 2400000 },
      { level: 10, time: 185, pts: 2841600 },
      { level: 11, time: 210, pts: 3225600 },
      { level: 12, time: 240, pts: 3686400 },
    ]
  },
  local: { browser: 'Chrome 158.0.8127.91 headless', viewportCssPx: [392, 853], dpr: 1.5, boardCaptures },
  touchReplay: {
    input: 'CDP Input.dispatchTouchEvent, 30 interpolated touch moves per drag',
    firstFreeRelease: firstRelease,
    blockedBlueAttempt: blockedAttempt,
    secondFreeRelease: amberRelease,
  },
  progressMigration,
  touchScreenshots: Object.fromEntries([
    'local-level-10-after-touch-release-1.png',
    'local-level-10-blocked-blue-touch.png',
    'local-level-10-after-touch-release-2.png',
    'local-level-10-progress-migration.png',
  ].map((name) => [name, createHash('sha256').update(fs.readFileSync(`${outputDir}${name}`)).digest('hex')])),
  runtimeErrors,
};
fs.writeFileSync(`${outputDir}touch-replay.json`, `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify({ boardCaptures: boardCaptures.map(({ imageName, state }) => ({ imageName, level: state.level, score: state.score, pieces: state.pieces.length, viewport: state.viewport, dpr: state.dpr })), touchReplay: report.touchReplay, runtimeErrors }, null, 2));
socket.close();
