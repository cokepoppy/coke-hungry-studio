import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const outputDir = path.dirname(new URL(import.meta.url).pathname);
const baseUrl = process.env.DOUBLE_TILE_BASE_URL || 'http://127.0.0.1:4337/double-tile/';
const port = Number(process.env.CHROME_DEBUG_PORT || 19255);
fs.mkdirSync(outputDir, { recursive: true });
const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const page = targets.find((entry) => entry.type === 'page');
if (!page) throw new Error(`No Chrome page target on port ${port}`);
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
let nextId = 0;
const pending = new Map();
const exceptions = [];
const audioNodeTypes = [];
const protocolEvents = [];
ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  if (message.method === 'Runtime.exceptionThrown') exceptions.push(message.params.exceptionDetails.text || 'exception');
  if (message.method?.startsWith('WebAudio.')) protocolEvents.push(message.method);
  if (message.method === 'WebAudio.audioNodeCreated') audioNodeTypes.push(message.params.node.nodeType);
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
const until = async (expression, timeoutMs = 9000) => {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await evaluate(expression)) return;
    await wait(70);
  }
  throw new Error(`Timed out waiting for ${expression}`);
};
const touch = async (x, y) => {
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1, radiusX: 2, radiusY: 2, force: 1 }] });
  await wait(45);
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await wait(80);
};
const tapSelector = async (selector) => {
  const point = await evaluate(`(() => { const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; })()`);
  await touch(point.x, point.y);
};
const screenshot = async (name) => {
  const capture = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  const bytes = Buffer.from(capture.data, 'base64');
  fs.writeFileSync(path.join(outputDir, name), bytes);
  return { file: name, sha256: crypto.createHash('sha256').update(bytes).digest('hex'), bytes: bytes.length };
};
const playPair = async (pair) => {
  const before = await evaluate("document.querySelector('#scoreValue').textContent");
  for (const id of pair) {
    const tile = await evaluate(`(() => { const e=document.querySelector('.tile[data-tile-id="${id}"]'); if(!e)return null; const r=e.getBoundingClientRect(); return {aria:e.getAttribute('aria-label'),x:r.x+r.width/2,y:r.y+r.height/2}; })()`);
    if (!tile || !tile.aria.includes('available')) throw new Error(`Level 2 fixture tile ${id} is not available: ${tile?.aria}`);
    await touch(tile.x, tile.y);
  }
  await until(`document.querySelector('#scoreValue').textContent !== ${JSON.stringify(before)}`, 2500);
  await until("document.querySelectorAll('#board .tile.is-clearing').length === 0", 1200);
  await wait(100);
  return evaluate("({score:Number(document.querySelector('#scoreValue').textContent),matches:Number(document.querySelector('#matchesValue').textContent),combo:document.querySelector('#comboBanner').classList.contains('show')})");
};

await send('Page.enable');
await send('Runtime.enable');
await send('WebAudio.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 346, height: 640, deviceScaleFactor: 1, mobile: true, screenWidth: 346, screenHeight: 640 });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
await send('Page.navigate', { url: baseUrl });
await until("document.readyState === 'complete' && document.querySelector('#playButton')");
await evaluate("localStorage.setItem('hungrystudio-double-tile-v1', JSON.stringify({level:2,best:0,coins:0,hints:3,shuffles:3,music:false,sound:false,voice:false}))");
await send('Page.reload', { ignoreCache: true });
await until("document.readyState === 'complete' && document.querySelector('#playButton')");
await tapSelector('#homeSettingsButton');
await until("document.querySelector('#settingsModal').hidden === false");
const settingsOff = await evaluate("({music:document.querySelector('#musicToggle').getAttribute('aria-checked'),effects:document.querySelector('#soundToggle').getAttribute('aria-checked'),voice:document.querySelector('#voiceToggle').getAttribute('aria-checked'),saved:JSON.parse(localStorage.getItem('hungrystudio-double-tile-v1')).voice})");
const settingsOffImage = await screenshot('settings-voice-off-346x640.png');
await tapSelector('#settingsModal button.primary-button[data-close]');
await tapSelector('#playButton');
await until("!document.querySelector('#gameScreen').hidden && document.querySelector('#levelValue').textContent === '2' && document.querySelectorAll('.tile').length === 56");

const pairFixture = [[0, 14], [1, 30], [2, 4]];
const voiceOffNodesBefore = audioNodeTypes.length;
const voiceOffScores = [];
for (const pair of pairFixture) voiceOffScores.push(await playPair(pair));
const voiceOffFilterNodes = audioNodeTypes.slice(voiceOffNodesBefore).filter((type) => type === 'BiquadFilter').length;

await tapSelector('#settingsButton');
await until("document.querySelector('#settingsModal').hidden === false");
await tapSelector('#voiceToggle');
const settingsOn = await evaluate("({effects:document.querySelector('#soundToggle').getAttribute('aria-checked'),voice:document.querySelector('#voiceToggle').getAttribute('aria-checked'),saved:JSON.parse(localStorage.getItem('hungrystudio-double-tile-v1')).voice})");
const settingsOnImage = await screenshot('settings-voice-on-346x640.png');
await tapSelector('#settingsModal button[data-close]');
await tapSelector('#settingsButton');
await tapSelector('#restartButton');
await until("!document.querySelector('#gameScreen').hidden && document.querySelector('#scoreValue').textContent === '0' && document.querySelectorAll('.tile').length === 56");
const voiceOnNodesBefore = audioNodeTypes.length;
const voiceOnScores = [];
for (const pair of pairFixture) voiceOnScores.push(await playPair(pair));
const voiceOnFilterNodes = audioNodeTypes.slice(voiceOnNodesBefore).filter((type) => type === 'BiquadFilter').length;
const comboImage = await screenshot('combo3-voice-on-346x640.png');

await send('Page.reload', { ignoreCache: true });
await until("document.readyState === 'complete' && document.querySelector('#playButton')");
await tapSelector('#homeSettingsButton');
await until("document.querySelector('#settingsModal').hidden === false");
const persisted = await evaluate("({aria:document.querySelector('#voiceToggle').getAttribute('aria-checked'),saved:JSON.parse(localStorage.getItem('hungrystudio-double-tile-v1')).voice})");
const browser = await send('Browser.getVersion');
const result = {
  date: new Date().toISOString(),
  browser: browser.product,
  viewport: { width: 346, height: 640, deviceScaleFactor: 1, mobile: true, touch: 'CDP Input.dispatchTouchEvent' },
  settingsOff,
  voiceOffScores,
  voiceOffComboFilterNodes: voiceOffFilterNodes,
  audioNodeTypes,
  webAudioEvents: [...new Set(protocolEvents)],
  settingsOn,
  voiceOnScores,
  voiceOnComboFilterNodes: voiceOnFilterNodes,
  persistedAfterReload: persisted,
  runtimeExceptions: exceptions,
  captures: [settingsOffImage, settingsOnImage, comboImage],
  checks: {
    independentVoiceSetting: settingsOn.voice === 'true' && settingsOn.effects === 'false',
    persists: persisted.aria === 'true' && persisted.saved === true,
    voiceGraphOnlyWhenEnabled: voiceOffFilterNodes === 0 && voiceOnFilterNodes >= 3,
    comboScores: voiceOffScores.map((item) => item.score).join(',') === '240,360,520' && voiceOnScores.map((item) => item.score).join(',') === '240,360,520',
    noRuntimeExceptions: exceptions.length === 0
  }
};
result.status = Object.values(result.checks).every(Boolean) ? 'voice-toggle-touch-check-passed' : 'needs-review';
fs.writeFileSync(path.join(outputDir, 'voice-settings-trace.json'), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
ws.close();
