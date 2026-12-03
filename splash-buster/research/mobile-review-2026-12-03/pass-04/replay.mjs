import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const outputDir = path.dirname(new URL(import.meta.url).pathname);
const port = Number(process.env.SPLASH_BUSTER_DEBUG_PORT || 9233);
const baseUrl = process.env.SPLASH_BUSTER_BASE_URL || 'http://127.0.0.1:4242/splash-buster/';
fs.mkdirSync(outputDir, { recursive: true });
const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const page = targets.find((entry) => entry.type === 'page');
if (!page) throw new Error(`No Chrome page target on port ${port}`);
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });

let nextId = 0;
const pending = new Map();
const exceptions = [];
ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  if (message.method === 'Runtime.exceptionThrown') exceptions.push(message.params.exceptionDetails.text || 'exception');
  if (message.id && pending.has(message.id)) {
    const request = pending.get(message.id);
    pending.delete(message.id);
    message.error ? request.reject(new Error(message.error.message)) : request.resolve(message.result || {});
  }
};
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++nextId;
  pending.set(id, { resolve, reject });
  ws.send(JSON.stringify({ id, method, params }));
});
const evaluate = async (expression) => {
  const response = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.text);
  return response.result?.value;
};
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const until = async (expression, timeoutMs = 12000) => {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await evaluate(expression)) return;
    await wait(70);
  }
  throw new Error(`Timed out waiting for ${expression}`);
};
const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const screenshot = async (filename) => {
  const result = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  const bytes = Buffer.from(result.data, 'base64');
  fs.writeFileSync(path.join(outputDir, filename), bytes);
  return { file: filename, sha256: sha256(bytes), bytes: bytes.length };
};
const touch = async (type, x, y) => {
  const touchPoints = type === 'touchEnd' ? [] : [{ x, y, id: 1, radiusX: 2, radiusY: 2, force: 1 }];
  await send('Input.dispatchTouchEvent', { type, touchPoints });
};
const tap = async ([x, y]) => {
  await touch('touchStart', x, y);
  await wait(45);
  await touch('touchEnd', x, y);
};
const drag = async (from, to) => {
  await touch('touchStart', ...from);
  await wait(55);
  await touch('touchMove', ...to);
  await wait(55);
  await touch('touchEnd', ...to);
};
const stateSnapshot = () => evaluate(`({level:document.querySelector('#levelValue').textContent,timer:document.querySelector('#timerValue').textContent,ammo:document.querySelector('#ammoValue').textContent,targets:document.querySelector('#targetsValue').textContent,resultVisible:!document.querySelector('#resultDialog').hidden,overflow:document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight})`);

await send('Page.enable');
await send('Runtime.enable');
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Network.setBypassServiceWorker', { bypass: true });
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true, screenWidth: 390, screenHeight: 844 });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
await send('Page.navigate', { url: baseUrl });
await until("document.readyState === 'complete' && document.querySelector('#timerValue')");
await evaluate(`localStorage.setItem('splash-buster-progress-v1', JSON.stringify({level:1,coins:120,musicOn:true,effectsOn:true,tutorialSeen:false}))`);
await send('Page.reload', { ignoreCache: true });
await until("document.readyState === 'complete' && document.querySelector('#timerValue') && document.querySelector('#ammoValue').textContent === '20'");
await evaluate(`(() => { const Base=window.AudioContext; window.__audioNodeCounts={oscillators:0,bufferSources:0}; const oscillator=Base.prototype.createOscillator; const bufferSource=Base.prototype.createBufferSource; Base.prototype.createOscillator=function(...args){window.__audioNodeCounts.oscillators+=1;return oscillator.apply(this,args)}; Base.prototype.createBufferSource=function(...args){window.__audioNodeCounts.bufferSources+=1;return bufferSource.apply(this,args)}; window.AudioContext=class extends Base{constructor(...args){super(...args);window.__gameAudioContext=this}}; })()`);
await until("document.querySelector('#timerValue').textContent === '00:00'");
const gameStartWall = Date.now();
const eventTimeline = [];
const mark = (name) => eventTimeline.push({ name, elapsedMs: Date.now() - gameStartWall });
mark('runClockStarts');
const shots = [];
shots.push(await screenshot('stage-start-390x844.png'));
const fresh = await stateSnapshot();

await wait(3400);
const at3400ms = await stateSnapshot();
mark('sourceFirstShotCue-3.4s');
const preShot = await screenshot('tutorial-before-first-shot-390x844.png');
await tap([200, 398]);
await until("document.querySelector('#ammoValue').textContent === '19'", 5000);
const firstShot = await stateSnapshot();
const audioNodesAtLaunch = await evaluate(`({...window.__audioNodeCounts,sourceToggles:JSON.parse(localStorage.getItem('splash-buster-progress-v1'))})`);
mark('firstShot-19balls');
const firstShotImage = await screenshot('first-shot-launched-390x844.png');
await wait(500);
mark('firstImpactPlus500ms');
const firstImpactImage = await screenshot('first-impact-plus-500ms-390x844.png');
await until("document.querySelector('#targetsValue').textContent === '3'", 10000);
await wait(950);
const firstSettled = await stateSnapshot();
const firstSettledImage = await screenshot('first-shot-settled-390x844.png');

await wait(Math.max(0, gameStartWall + 12833 - Date.now()));
mark('sourceSecondShotCue-12.833s');
await tap([200, 462]);
await until("document.querySelector('#ammoValue').textContent === '18'", 5000);
const secondShot = await stateSnapshot();
const secondShotImage = await screenshot('second-shot-launched-390x844.png');
await until("!document.querySelector('#resultDialog').hidden", 14000);
mark('clearResultBegan');
await wait(Math.max(0, gameStartWall + 17600 - Date.now()));
const clearReveal = await stateSnapshot();
const resultShell = await evaluate("({shellBackground:getComputedStyle(document.querySelector('#gameShell')).backgroundImage,hudOpacity:getComputedStyle(document.querySelector('.hud-top')).opacity,timerOpacity:getComputedStyle(document.querySelector('#timerValue')).opacity,ammoOpacity:getComputedStyle(document.querySelector('.balls-counter')).opacity,gearOpacity:getComputedStyle(document.querySelector('#pauseButton')).opacity,starsDisplay:getComputedStyle(document.querySelector('#resultStars')).display,nextDisplay:getComputedStyle(document.querySelector('#nextButton')).display})");
mark('sourceClearScene-17.6s');
const clearImage = await screenshot('source-clear-scene-17600ms-390x844.png');
await wait(Math.max(0, gameStartWall + 19500 - Date.now()));
const emptyTransition = await stateSnapshot();
mark('sourceEmptyTransition-19.5s');
const emptyTransitionImage = await screenshot('empty-transition-19500ms-390x844.png');
await wait(Math.max(0, gameStartWall + 20800 - Date.now()));
const levelTwo = await stateSnapshot();
mark('sourceLevelTwo-20.8s');
const levelTwoImage = await screenshot('level-two-20800ms-390x844.png');
const audioCheck = await evaluate(`({contextState:window.__gameAudioContext?.state||'not-created',hasBeenActive:navigator.userActivation?.hasBeenActive||false,sampleRate:window.__gameAudioContext?.sampleRate||0,...window.__audioNodeCounts,musicOn:JSON.parse(localStorage.getItem('splash-buster-progress-v1')).musicOn,effectsOn:JSON.parse(localStorage.getItem('splash-buster-progress-v1')).effectsOn})`);
const browser = await send('Browser.getVersion');
const result = {
  date: new Date().toISOString(), browser: browser.product,
  viewportCssPx: [390, 844], deviceScaleFactor: 1,
  input: 'CDP Input.dispatchTouchEvent touchStart/touchEnd taps',
  source: { video: 'https://www.youtube.com/watch?v=PgVV58heLI4', sha256: '09a4926f50e6aaaa5cd5a5e437cb79060876739f87f71ec85448139e8154f6e3', sourceSize: [288, 640], fps: 30, sourceTimeScale: 15360, framePngsStoredOutsideRepository: true },
  eventTimeline,
  state: { fresh, at3400ms, firstShot, firstSettled, secondShot, clearReveal, emptyTransition, levelTwo, resultShell, audioNodesAtLaunch, audioCheck },
  captures: [...shots, preShot, firstShotImage, firstImpactImage, firstSettledImage, secondShotImage, clearImage, emptyTransitionImage, levelTwoImage],
  exceptions,
  offlineTest: 'not part of this pass; current CSS/JS loaded with service worker and browser cache bypassed',
  fidelityDecision: 'not passed; key HUD, first two level compositions, clear scene, and transition timing are source-tuned; 3D art/physics, levels after 2, and exact soundtrack/effects remain approximate or unresolved'
};
fs.writeFileSync(path.join(outputDir, 'touch-trace.json'), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
ws.close();
