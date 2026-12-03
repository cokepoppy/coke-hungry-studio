import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const outputDir = path.dirname(new URL(import.meta.url).pathname);
const port = Number(process.env.SPLASH_BUSTER_DEBUG_PORT || 9257);
const baseUrl = process.env.SPLASH_BUSTER_BASE_URL || 'http://127.0.0.1:4347/splash-buster/';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const sha256 = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');
const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const page = pages.find((entry) => entry.type === 'page');
if (!page) throw new Error(`No Chrome page target on CDP port ${port}`);

const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
let nextId = 0;
const pending = new Map();
const exceptions = [];
ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  if (message.method === 'Runtime.exceptionThrown') exceptions.push(message.params.exceptionDetails.text || 'exception');
  if (!message.id || !pending.has(message.id)) return;
  const request = pending.get(message.id);
  pending.delete(message.id);
  if (message.error) request.reject(new Error(message.error.message));
  else request.resolve(message.result || {});
};
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++nextId;
  pending.set(id, { resolve, reject });
  ws.send(JSON.stringify({ id, method, params }));
});
const evaluate = async (expression) => {
  const response = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.text || 'Runtime.evaluate failed');
  return response.result?.value;
};
const until = async (expression, timeoutMs = 12000) => {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await evaluate(expression)) return;
    await sleep(60);
  }
  throw new Error(`Timed out waiting for ${expression}`);
};
const snapshot = () => evaluate(`JSON.parse(JSON.stringify((() => {
  const canvas = document.querySelector('#playfield').getBoundingClientRect();
  return {
    level: document.querySelector('#levelValue').textContent,
    name: document.querySelector('#levelName').textContent,
    timer: document.querySelector('#timerValue').textContent,
    ammo: document.querySelector('#ammoValue').textContent,
    targets: document.querySelector('#targetsValue').textContent,
    woodIntroOpen: !document.querySelector('#woodIntroDialog').hidden,
    resultVisible: !document.querySelector('#resultDialog').hidden,
    failVisible: !document.querySelector('#failDialog').hidden,
    toast: document.querySelector('#toast').textContent,
    viewport: [innerWidth, innerHeight],
    overflow: document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight,
    canvas: { x: canvas.x, y: canvas.y, width: canvas.width, height: canvas.height },
    storedIntroSeen: JSON.parse(localStorage.getItem('splash-buster-progress-v1') || '{}').woodIntroSeen === true
  };
})()))`);
const capture = async (filename) => {
  const result = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  const bytes = Buffer.from(result.data, 'base64');
  fs.writeFileSync(path.join(outputDir, filename), bytes);
  return { file: filename, sha256: sha256(bytes), bytes: bytes.length };
};
const touch = async (type, x, y) => send('Input.dispatchTouchEvent', {
  type,
  touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1, radiusX: 2, radiusY: 2, force: 1 }]
});
const tap = async (x, y) => {
  await touch('touchStart', x, y);
  await sleep(50);
  await touch('touchEnd', x, y);
};
const setViewport = async (width, height) => send('Emulation.setDeviceMetricsOverride', {
  width, height, deviceScaleFactor: 1, mobile: true, screenWidth: width, screenHeight: height
});

await send('Page.enable');
await send('Runtime.enable');
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Network.setBypassServiceWorker', { bypass: true });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
await setViewport(390, 844);
await send('Page.navigate', { url: baseUrl });
await until("document.readyState === 'complete' && document.querySelector('#timerValue')");
await evaluate(`localStorage.setItem('splash-buster-progress-v1', JSON.stringify({level:6,coins:120,musicOn:false,effectsOn:false,tutorialSeen:true,woodIntroSeen:false}))`);
await send('Page.reload', { ignoreCache: true });
await until("document.readyState === 'complete' && document.querySelector('#levelValue').textContent === '6' && document.querySelector('#ammoValue').textContent === '25'");

const startedAt = Date.now();
const timeline = [];
const captures = [];
const mark = async (name, input = null) => timeline.push({ name, localElapsedMs: Date.now() - startedAt, sourceStageElapsedAnchor: '66.0 s clip frame = 0 s local stage', state: await snapshot(), input });

await sleep(100);
await mark('stage6-before-wood-card');
captures.push(await capture('stage6-before-intro-390x844.png'));

await setViewport(360, 800);
await until("!document.querySelector('#woodIntroDialog').hidden");
await sleep(1200);
await mark('wood-card-at-360x800');
captures.push(await capture('stage6-wood-card-360x800.png'));
const compactCard = await snapshot();

await setViewport(390, 844);
await sleep(880);
const cardRect = await evaluate(`(() => { const rect = document.querySelector('#woodIntroContinue').getBoundingClientRect(); return {x:rect.x,y:rect.y,width:rect.width,height:rect.height}; })()`);
await tap(cardRect.x + cardRect.width / 2, cardRect.y + cardRect.height / 2);
await until("document.querySelector('#woodIntroDialog').hidden");
await mark('wood-card-dismissed-by-touch', [cardRect.x + cardRect.width / 2, cardRect.y + cardRect.height / 2]);
captures.push(await capture('stage6-after-wood-card-390x844.png'));

await until("document.querySelector('#timerValue').textContent === '00:04'", 9000);
await sleep(500);
const shotPlan = [
  [195, 456], [92, 412], [318, 367], [92, 323], [195, 279], [318, 279]
];
const sourceIntervalsAfterShotMs = [100, 1100, 100, 1320, 100, 0];
const shots = [];
let actionFailure = null;
for (let index = 0; index < shotPlan.length; index += 1) {
  const [x, y] = shotPlan[index];
  const before = await snapshot();
  const tapLocalElapsedMs = Date.now() - startedAt;
  await tap(x, y);
  try {
    await until(`document.querySelector('#ammoValue').textContent === '${Number(before.ammo) - 1}'`, 5000);
  } catch (error) {
    const after = await snapshot();
    actionFailure = { index: index + 1, message: error.message, tapLocalElapsedMs, before, after };
    shots.push({ index: index + 1, point: [x, y], tapLocalElapsedMs, before, after, rejected: true });
    break;
  }
  const after = await snapshot();
  const filename = `stage6-touch-shot-${String(index + 1).padStart(2, '0')}-390x844.png`;
  const screenshot = await capture(filename);
  shots.push({ index: index + 1, point: [x, y], tapLocalElapsedMs, afterCaptureElapsedMs: Date.now() - startedAt, before, after, screenshot });
  timeline.push({ name: `touch-shot-${index + 1}`, tapLocalElapsedMs, afterCaptureElapsedMs: Date.now() - startedAt, sourceStageElapsedAnchor: 'source Stage 6 begins at 66.0 s; observed source ammo spends around 70.5, 70.75, 72.0, 72.25, 73.75, 74.0 s', state: after, input: [x, y], waitBeforeNextShotMs: sourceIntervalsAfterShotMs[index] });
  if (after.resultVisible || after.failVisible || after.level !== '6') break;
  await sleep(sourceIntervalsAfterShotMs[index]);
}

let targetClearState = null;
await until("document.querySelector('#targetsValue').textContent === '0'", 10000).then(async () => {
  targetClearState = await snapshot();
  timeline.push({ name: 'targets-cleared', localElapsedMs: Date.now() - startedAt, sourceStageElapsedAnchor: 'source playfield is empty by 76.25 s (10.25 s after the 66.0 s board entry)', state: targetClearState });
  await sleep(1450);
  const beforeResult = await snapshot();
  timeline.push({ name: 'empty-board-before-transition', localElapsedMs: Date.now() - startedAt, sourceStageElapsedAnchor: 'source empty platform at ~76.25 s before clear animation begins', state: beforeResult });
  captures.push(await capture('stage6-empty-platform-390x844.png'));
}).catch(() => {});
await until("!document.querySelector('#resultDialog').hidden || !document.querySelector('#failDialog').hidden", 8000).catch(() => {});
const finalState = await snapshot();
if (finalState.resultVisible) {
  timeline.push({ name: 'clear-reveal-start', localElapsedMs: Date.now() - startedAt, sourceStageElapsedAnchor: 'source clear-reveal starts at 76.5 s (10.5 s after the Stage 6 board entry)', state: finalState });
  captures.push(await capture('stage6-clear-reveal-start-390x844.png'));
  await sleep(600);
  timeline.push({ name: 'clear-scene-fully-visible', localElapsedMs: Date.now() - startedAt, sourceStageElapsedAnchor: 'source logo-and-carousel composition is visible around 77.25 s (11.25 s after the Stage 6 board entry)', state: await snapshot() });
  captures.push(await capture('stage6-clear-result-390x844.png'));
}
const browser = await send('Browser.getVersion');
const trace = {
  capturedAt: new Date().toISOString(),
  browser: browser.product,
  source: {
    video: 'https://www.youtube.com/watch?v=PgVV58heLI4',
    sha256: '09a4926f50e6aaaa5cd5a5e437cb79060876739f87f71ec85448139e8154f6e3',
    dimensions: [288, 640],
    fps: 30,
    timeScale: 15360,
    stage6EntrySeconds: 66.0,
    woodCardVisibleSeconds: [66.25, 68.25],
    woodCardFullyVisibleSeconds: [66.75, 68.25],
    ammoSpendSecondsApprox: [70.5, 70.75, 72.0, 72.25, 73.75, 74.0],
    emptyBoardSeconds: 76.25,
    clearRevealStartsSeconds: 76.5,
    fullCelebrationSeconds: 77.25
  },
  local: {
    baseUrl,
    input: 'CDP Input.dispatchTouchEvent touchStart/touchEnd with mobile touch emulation',
    stageSeededAtLevel: 6,
    sourceRelativeClockAnchor: 'The app stage clock starts at 00:00 when the seeded Level 6 page loads; source clock is continuous from earlier stages and Stage 6 board first appears at clip 66.0 s.',
    viewports: [[390, 844], [360, 800]],
    stageStartState: timeline[0]?.state,
    compactWoodCardState: compactCard,
    targetClearState,
    finalState
  },
  timeline,
  shots,
  actionFailure,
  captures,
  uncaughtRuntimeErrors: exceptions
};
fs.writeFileSync(path.join(outputDir, 'replay.json'), JSON.stringify(trace, null, 2) + '\n');
console.log(JSON.stringify({browser:trace.browser, timeline:timeline.map(({name,localElapsedMs,state})=>({name,localElapsedMs,timer:state.timer,ammo:state.ammo,targets:state.targets,woodIntroOpen:state.woodIntroOpen,resultVisible:state.resultVisible,failVisible:state.failVisible,overflow:state.overflow})),shots:shots.map(s=>({index:s.index,point:s.point,ammo:s.after.ammo,targets:s.after.targets,toast:s.after.toast,result:s.after.resultVisible,fail:s.after.failVisible})),finalState,exceptions,captures}, null, 2));
ws.close();
