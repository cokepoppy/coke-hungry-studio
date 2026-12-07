import fs from 'node:fs';
import { createHash } from 'node:crypto';

const outputDir = new URL('.', import.meta.url).pathname;
const baseUrl = 'http://127.0.0.1:8429/';
const debugPort = 20451;
const targets = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
const page = targets.find((item) => item.type === 'page');
if (!page) throw new Error('Headless Chrome page target was not found');

const socket = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
let commandId = 0;
const pending = new Map();
const runtimeErrors = [];
socket.onmessage = ({ data }) => {
  const message = JSON.parse(data);
  if (message.method === 'Runtime.exceptionThrown') runtimeErrors.push({ kind: 'exception', text: message.params.exceptionDetails.text });
  if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') runtimeErrors.push({ kind: 'console', text: message.params.entry.text });
  if (!message.id || !pending.has(message.id)) return;
  const callback = pending.get(message.id);
  pending.delete(message.id);
  message.error ? callback.reject(new Error(message.error.message)) : callback.resolve(message.result);
};
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++commandId;
  pending.set(id, { resolve, reject });
  socket.send(JSON.stringify({ id, method, params }));
});
const evaluate = async (expression) => {
  const response = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.text);
  return response.result.value;
};
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const waitUntil = async (expression, timeoutMs = 8000) => {
  const until = Date.now() + timeoutMs;
  while (Date.now() < until) {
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
const screen = async () => evaluate(`(() => ({
  viewportCssPx: [innerWidth, innerHeight], dpr: devicePixelRatio,
  level: document.querySelector('#levelLabel').textContent,
  score: Number(document.querySelector('#scoreValue').textContent),
  pieces: [...document.querySelectorAll('.puzzle-piece')].map((node) => node.dataset.pieceId),
  viewportRect: (() => { const r = document.querySelector('#ringBoard').getBoundingClientRect(); return {x:r.x,y:r.y,width:r.width,height:r.height}; })(),
  centers: Object.fromEntries([...document.querySelectorAll('.puzzle-piece')].map((node) => {
    const matrix = node.getScreenCTM(); return [node.dataset.pieceId, {x: matrix.e, y: matrix.f, a:matrix.a,b:matrix.b,c:matrix.c,d:matrix.d}];
  })),
  toast: document.querySelector('#toast').textContent,
  modalHidden: document.querySelector('#modalLayer').hidden,
}))()`);

await send('Page.enable');
await send('Runtime.enable');
await send('Log.enable');
await send('Network.enable');
await send('Network.setBypassServiceWorker', { bypass: true });
await send('Emulation.setDeviceMetricsOverride', { width: 392, height: 853, deviceScaleFactor: 1.5, mobile: true, screenWidth: 392, screenHeight: 853 });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
await send('Page.navigate', { url: baseUrl });
await waitUntil("document.readyState === 'complete' && !!document.querySelector('#ringBoard')");
await send('Emulation.setDeviceMetricsOverride', { width: 392, height: 853, deviceScaleFactor: 1.5, mobile: true, screenWidth: 392, screenHeight: 853 });
await evaluate("localStorage.setItem('rotate-rings-progress-v1', JSON.stringify({level:12,score:0,tutorialSeen:true,won:false,musicEnabled:false,effectsEnabled:false,vibrationEnabled:false,run:null}))");
await send('Page.reload', { ignoreCache: true });
await waitUntil("document.querySelector('#levelLabel')?.textContent === 'Level 12'");
await wait(300);

const before = await screen();
const openingCaptureName = process.env.CAPTURE_ONLY === '1' ? 'local-level-12-before-588x1280' : 'local-level-12-after-588x1280';
const beforeScreenshot = await capture(openingCaptureName);
if (process.env.CAPTURE_ONLY === '1') {
  fs.writeFileSync(`${outputDir}baseline-layout.json`, `${JSON.stringify({screen: before, screenshot: beforeScreenshot, runtimeErrors}, null, 2)}\n`);
  console.log(JSON.stringify({screen: before, screenshot: beforeScreenshot, runtimeErrors}, null, 2));
  socket.close();
  process.exit(0);
}

const actions = [];
const findPoint = async (pieceId) => evaluate(`(() => {
  const group = document.querySelector('[data-piece-id="${pieceId}"]');
  if (!group) throw new Error('Piece not found: ${pieceId}');
  const svg = document.querySelector('#ringBoard'); const matrix = group.getScreenCTM(); const point = svg.createSVGPoint();
  point.x=0; point.y=0; const center=point.matrixTransform(matrix); const candidates=[];
  for (const [x,y] of [[-52,-22],[-42,-22],[-30,-22],[-15,-22],[0,-22],[15,-22],[30,-22],[42,-22],[48,0],[42,12],[32,18],[20,18],[0,18]]) {
    point.x=x; point.y=y; const p=point.matrixTransform(matrix); const hitId=document.elementFromPoint(p.x,p.y)?.closest('[data-piece-id]')?.dataset.pieceId||'';
    candidates.push({x:p.x,y:p.y,hitId,local:[x,y]});
  }
  return {center:{x:center.x,y:center.y}, angle:Number(group.getAttribute('transform').match(/rotate\\(([-0-9.]+)/)?.[1]||0), candidates};
})()`);
const touch = async (type, point) => send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{x:point.x,y:point.y,id:1,radiusX:3,radiusY:3,force:1}] });
const dragToRelease = async (pieceId, releaseAngle) => {
  const hit = await findPoint(pieceId);
  const chosen = hit.candidates.find((candidate) => candidate.hitId === pieceId);
  if (!chosen) throw new Error(`No exposed point for ${pieceId}`);
  const delta = ((releaseAngle - hit.angle + 540) % 360) - 180;
  const radius = Math.hypot(chosen.x - hit.center.x, chosen.y - hit.center.y);
  const startAngle = Math.atan2(chosen.y - hit.center.y, chosen.x - hit.center.x);
  await touch('touchStart', chosen);
  for (let step=1; step<=30; step++) {
    const angle=startAngle + delta*step/30*Math.PI/180;
    await touch('touchMove', {x:hit.center.x+radius*Math.cos(angle),y:hit.center.y+radius*Math.sin(angle)});
    await wait(12);
  }
  await touch('touchEnd', {x:hit.center.x+radius*Math.cos(startAngle+delta*Math.PI/180),y:hit.center.y+radius*Math.sin(startAngle+delta*Math.PI/180)});
  await wait(650);
  const state = await screen();
  actions.push({pieceId, hitId: chosen.hitId, releaseAngle, score: state.score, remainingPieces: state.pieces.length, toast: state.toast});
  return state;
};

const screenshots = { opening: beforeScreenshot };
const route = [
  ['green-rail-north', 42], ['amber-west', 90], ['blue-rail-north', 152],
  ['violet-north', 0], ['rose-east', 270], ['green-rail-middle', 60],
  ['violet-west', 90], ['violet-south', 320], ['green-rail-south', 92], ['blue-south', 235],
];
for (let index=0; index<route.length; index++) {
  const [pieceId, releaseAngle] = route[index];
  const state = await dragToRelease(pieceId, releaseAngle);
  if (index === 0 || index === route.length - 1) screenshots[index === 0 ? 'after-first-release' : 'after-authored-clear-route'] = await capture(index === 0 ? 'local-level-12-after-first-release-588x1280' : 'local-level-12-after-authored-clear-route-588x1280');
}

await waitUntil("!document.querySelector('#modalLayer').hidden", 4000);
await wait(100);
screenshots.resultReveal = await capture('local-level-12-result-reveal-588x1280');
await waitUntil("!document.querySelector('#resultDetails').classList.contains('is-hidden')", 4000);
await wait(100);
screenshots.resultDetails = await capture('local-level-12-result-details-588x1280');
const finalState = await screen();
const report = {source: {url:'https://www.youtube.com/watch?v=tJ0kVDFUmQU', timeSeconds:240, pts:3686400, timescale:15360, pngSha256:'6cc5e30211c2519b27f280866fce5abafe7cf2270d12c73973a5e9b59ee268ec'}, local:{browser:'Chrome headless CDP mobile touch emulation',viewportCssPx:[392,853],dpr:1.5,screenshotPx:[588,1280],opening:before, screenshots}, route:{basis:'Authored topological release order for the local Level 12 blueprint; video does not show Level 12 actions after the opening frame.',actions,finalState},runtimeErrors};
fs.writeFileSync(`${outputDir}touch-replay.json`, `${JSON.stringify(report,null,2)}\n`);
console.log(JSON.stringify({opening:before,actions,finalState,runtimeErrors},null,2));
socket.close();
