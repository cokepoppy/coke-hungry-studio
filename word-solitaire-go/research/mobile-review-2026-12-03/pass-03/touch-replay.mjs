import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const outputDir = path.dirname(fileURLToPath(import.meta.url));
const baseUrl = 'http://127.0.0.1:8125/';
const targets = await (await fetch('http://127.0.0.1:19264/json/list')).json();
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
  message.error ? callbacks.reject(new Error(`${callbacks.method}: ${JSON.stringify(message.error)}`)) : callbacks.resolve(message.result);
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
  const bytes = Buffer.from(shot.data, 'base64');
  fs.writeFileSync(path.join(outputDir, name), bytes);
  return { file: name, bytes: bytes.length, sha256: crypto.createHash('sha256').update(bytes).digest('hex') };
};
const screenState = () => evaluate(`(() => ({
  viewport: [innerWidth, innerHeight], dpr: devicePixelRatio,
  level: document.querySelector('#levelValue').textContent,
  moves: Number(document.querySelector('#movesValue').textContent),
  stock: document.querySelector('#stockCount').textContent,
  faceDown: document.querySelectorAll('.tab-column .card.face-down').length,
  faceUp: [...document.querySelectorAll('.tab-column .card[data-card-id]')].map((card) => ({
    label: card.getAttribute('aria-label'), column: card.dataset.columnIndex,
    index: card.dataset.cardIndex, rect: (() => { const r=card.getBoundingClientRect(); return [r.x,r.y,r.width,r.height]; })()
  })),
  foundations: [...document.querySelectorAll('.foundation-slot')].map((slot) => ({ label: slot.getAttribute('aria-label'), rect: (() => { const r=slot.getBoundingClientRect(); return [r.x,r.y,r.width,r.height]; })() })),
  modalHidden: document.querySelector('#modalLayer').hidden
}))()`);
const touch = async (x, y, id = 1) => {
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id, radiusX: 3, radiusY: 3, force: 1 }] });
  await wait(60);
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await wait(180);
};
const centerOf = async (selector) => evaluate(`(() => { const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; })()`);

await send('Page.enable');
await send('Runtime.enable');
await send('Log.enable');
await send('Network.enable');
await send('Network.setBypassServiceWorker', { bypass: true });
await send('Page.navigate', { url: 'about:blank' });
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true, screenWidth: 390, screenHeight: 844 });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
await send('Page.navigate', { url: baseUrl });
await waitUntil("document.readyState === 'complete' && !!document.querySelector('#tableau')");
await evaluate("localStorage.setItem('coke-hungry-word-solitaire-go-v1', JSON.stringify({level:1,sound:false,music:false,autoHints:false}))");
await send('Page.reload', { ignoreCache: true });
await waitUntil("document.querySelector('#levelValue')?.textContent === 'LEVEL 1'");
await wait(180);

const firstState = await screenState();
const firstShot = await capture('level-1-first-load-390x844.png');
await send('Page.reload', { ignoreCache: true });
await waitUntil("document.querySelector('#levelValue')?.textContent === 'LEVEL 1'");
await wait(180);
const repeatState = await screenState();
const repeatShot = await capture('level-1-repeat-390x844.png');

const visibleGroup = await evaluate(`(() => {
  const card=document.querySelector('.tab-column .card.group-card-face[data-card-id]');
  if(!card) return null; const r=card.getBoundingClientRect();
  return {x:r.x+r.width/2,y:r.y+r.height/2,label:card.getAttribute('aria-label')};
})()`);
if (!visibleGroup) throw new Error('The deterministic Level 1 deal did not expose a group card');
await touch(visibleGroup.x, visibleGroup.y);
const firstEmpty = await centerOf('.foundation-slot[aria-label^="Empty"]');
await touch(firstEmpty.x, firstEmpty.y);
const afterGroup = await screenState();
const groupShot = await capture('after-group-placement-390x844.png');

const groupName = await evaluate("document.querySelector('.foundation-slot:not([aria-label^=\\\"Empty\\\"])')?.getAttribute('aria-label')?.split(',')[0] || ''");
const wordsByGroup = {
  FRUITS: ['APPLE','PEAR','PLUM','KIWI'], MUSIC: ['PIANO','DRUM','FLUTE','VIOLIN'], OCEAN: ['WHALE','CORAL','SHARK','TIDE'],
  KITCHEN: ['WHISK','KETTLE','LADLE','OVEN'], WEATHER: ['STORM','BREEZE','FROST','RAIN'], SPORTS: ['TENNIS','SOCCER','GOLF','RUGBY']
};
const matchingWordOnTableau = async () => groupName ? evaluate(`(() => {
  const words=${JSON.stringify(wordsByGroup)}[${JSON.stringify(groupName)}]||[];
  const card=[...document.querySelectorAll('.tab-column .card[data-card-id]')].find((node)=>words.some((word)=>node.getAttribute('aria-label')==='Word '+word));
  if(!card) return null; const r=card.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2,label:card.getAttribute('aria-label')};
})()`) : null;
const matchingWord = await matchingWordOnTableau();
let afterFirstWord = null;
if (matchingWord) {
  await touch(matchingWord.x, matchingWord.y);
  const target = await centerOf('.foundation-slot:not([aria-label^="Empty"])');
  await touch(target.x, target.y);
  afterFirstWord = await screenState();
} else if (groupName && firstState.stock !== '0') {
  const stock = await centerOf('#stockSlot');
  await touch(stock.x, stock.y);
  const waste = await evaluate(`(() => { const card=document.querySelector('.waste-slot .card[data-waste-card]'); if(!card)return null; const r=card.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2,label:card.getAttribute('aria-label')}; })()`);
  if (waste && (wordsByGroup[groupName] || []).some((word) => waste.label === `Word ${word}`)) {
    await touch(waste.x, waste.y);
    const target = await centerOf('.foundation-slot:not([aria-label^="Empty"])');
    await touch(target.x, target.y);
    afterFirstWord = await screenState();
  }
}

const report = {
  source: {
    officialGooglePlay: 'https://play.google.com/store/apps/details?id=com.nebula.wordsolitaire',
    sourceCopy: 'The current listing describes a partially revealed layout, group cards establishing foundations, drawing word cards, matching set placement, and a move-limited strategy game.',
    youtube: 'No attributable Word Solitaire Go gameplay upload identified in the 2026-11-30 and 2026-12-02 exact-title/package searches; similarly named apps excluded.',
    screenshotLimitation: 'The six official 526x296 store screenshot URLs remain indexed in REFERENCE_NOTES.md; Google image CDN requests timed out, so source pixels could not be compared.'
  },
  local: {
    browser: 'Chrome 158.0.8127.91 headless', viewportCssPx: [390, 844], dpr: 2,
    deterministicLevel1Check: { first: firstState, repeat: repeatState, screenshots: [firstShot, repeatShot], byteIdentical: firstShot.sha256 === repeatShot.sha256 },
    touch: { input: 'CDP Input.dispatchTouchEvent touch taps', exposedGroup: visibleGroup.label, afterGroup, screenshot: groupShot, visibleMatchingWord: matchingWord?.label || null, afterFirstWord }
  },
  runtimeErrors
};
fs.writeFileSync(path.join(outputDir, 'touch-replay.json'), `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify({ deterministic: report.local.deterministicLevel1Check.byteIdentical, firstState: { moves: firstState.moves, stock: firstState.stock, faceDown: firstState.faceDown, faceUp: firstState.faceUp.map((card) => card.label) }, afterGroup: { moves: afterGroup.moves, foundation: afterGroup.foundations[0] }, word: afterFirstWord ? { moves: afterFirstWord.moves, foundation: afterFirstWord.foundations[0] } : null, runtimeErrors }, null, 2));
socket.close();
