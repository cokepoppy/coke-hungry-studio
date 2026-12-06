import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const outDir = path.dirname(fileURLToPath(import.meta.url));
const appUrl = process.env.WORD_SOLITAIRE_URL || 'http://127.0.0.1:18128/';
const port = Number(process.env.CHROME_DEBUG_PORT || 19259);
const width = Number(process.env.VIEWPORT_WIDTH || 390);
const height = Number(process.env.VIEWPORT_HEIGHT || 844);
const dpr = Number(process.env.VIEWPORT_DPR || 3);
const viewportTag = `${width}x${height}-dpr${dpr}`;

const targetResponse = await fetch('http://127.0.0.1:' + port + '/json/new?about:blank', { method: 'PUT' });
if (!targetResponse.ok) throw new Error('Chrome target creation failed: ' + targetResponse.status);
const target = await targetResponse.json();
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener('open', resolve, { once: true });
  socket.addEventListener('error', reject, { once: true });
});

let id = 0;
const pending = new Map();
const errors = [];
socket.addEventListener('message', ({ data }) => {
  const message = JSON.parse(String(data));
  if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.text);
  if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') errors.push(message.params.entry.text);
  if (!message.id || !pending.has(message.id)) return;
  const item = pending.get(message.id);
  pending.delete(message.id);
  message.error ? item.reject(new Error(message.error.message)) : item.resolve(message.result || {});
});
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const requestId = ++id;
  pending.set(requestId, { resolve, reject });
  socket.send(JSON.stringify({ id: requestId, method, params }));
});
const evaluate = async (expression) => {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
  return result.result?.value;
};
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const waitFor = async (expression) => {
  const deadline = Date.now() + 10000;
  while (Date.now() < deadline) {
    if (await evaluate(expression)) return;
    await sleep(80);
  }
  throw new Error('Timed out waiting for ' + expression);
};
const capture = async (name) => {
  const result = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  const bytes = Buffer.from(result.data, 'base64');
  const file = name.replace('.png', `-${viewportTag}.png`);
  fs.writeFileSync(path.join(outDir, file), bytes);
  return { file, bytes: bytes.length, sha256: crypto.createHash('sha256').update(bytes).digest('hex') };
};
const touch = async (point) => {
  await send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: point.x, y: point.y, id: 1, radiusX: 3, radiusY: 3, force: 1 }],
  });
  await sleep(70);
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await sleep(220);
};
const center = async (selector) => evaluate(
  '(()=>{const e=document.querySelector(' + JSON.stringify(selector) + ');if(!e)return null;const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2,w:r.width,h:r.height,visible:r.width>0&&r.height>0&&!e.closest("[hidden]")}})()'
);
const screenState = () => evaluate(
  '(()=>{const rect=s=>{const r=document.querySelector(s).getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height}};return{viewport:[innerWidth,innerHeight],dpr:devicePixelRatio,level:document.querySelector("#levelValue").textContent,moves:+document.querySelector("#movesValue").textContent,stock:+document.querySelector("#stockCount").textContent,foundations:[...document.querySelectorAll(".foundation-slot")].map(e=>({label:e.getAttribute("aria-label"),text:e.innerText.trim(),groupId:e.dataset.groupId||null})),visibleGroupCards:[...document.querySelectorAll(".tab-column .card[data-group-card=true]")].map(e=>({label:e.getAttribute("aria-label"),groupId:e.dataset.groupId})),visibleWords:[...document.querySelectorAll(".tab-column .card[data-group-card=false],#wasteSlot .card[data-group-card=false]")].map(e=>({label:e.getAttribute("aria-label"),groupId:e.dataset.groupId,box:(()=>{const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()})),faceDown:document.querySelectorAll(".tab-column .card.face-down").length,art:document.querySelectorAll(".card-art").length,toolbarControls:[...document.querySelectorAll(".tool-button")].map(e=>{const r=e.getBoundingClientRect();const small=e.querySelector("small");return{label:e.getAttribute("aria-label"),x:r.x,y:r.y,width:r.width,height:r.height,centerX:r.x+r.width/2,centerY:r.y+r.height/2,visibleText:small?getComputedStyle(small).display!=="none":false}}),bounds:{hud:rect(".hud"),foundations:rect("#foundationGrid"),tableau:rect("#tableau"),tray:rect(".stock-tray"),toolbar:rect(".toolbar")}}})()'
);

await send('Page.enable');
await send('Runtime.enable');
await send('Log.enable');
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Network.setBypassServiceWorker', { bypass: true });
await send('Emulation.setDeviceMetricsOverride', {
  width, height, deviceScaleFactor: dpr, mobile: true, screenWidth: width, screenHeight: height,
});
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
await send('Page.addScriptToEvaluateOnNewDocument', {
  source: "try{localStorage.setItem('coke-hungry-word-solitaire-go-v1',JSON.stringify({level:1,sound:false,music:false,autoHints:false}))}catch(e){}",
});
await send('Page.navigate', { url: appUrl });
await waitFor('document.readyState==="complete"&&!!document.querySelector("#tableau")');
await sleep(250);

const record = {
  capturedAt: new Date().toISOString(),
  browser: 'Chrome headless via DevTools Protocol',
  viewportCss: [width, height],
  deviceScaleFactor: dpr,
  input: 'CDP touchStart/touchEnd; simulated mobile Chrome, not physical Android',
  officialReference: {
    listing: 'https://apps.apple.com/us/app/word-solitaire-go/id6758197491',
    screenshot1: 'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/73/17/67/7317671a-3409-398f-eee7-1abf5ae293cb/WSG_game_1_1.jpg/320x480bb.jpg',
    screenshot1Sha256: '618ec8c16080b5ea883787363492e586f7c1853cbac2cc1d09204f942f639f7a',
    screenshot1Native: [221, 480],
  },
  actions: [],
  screenshots: [],
  runtimeErrors: errors,
};

const opening = await screenState();
record.actions.push({ action: 'fresh Level 1', state: opening });
record.screenshots.push(await capture('opening.png'));

const groupCard = await evaluate(
  '(()=>{const e=document.querySelector(".tab-column .card[data-group-card=true]");if(!e)return null;const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2,label:e.getAttribute("aria-label"),groupId:e.dataset.groupId}})()'
);
if (!groupCard) throw new Error('Opening board has no visible group card');
await touch(groupCard);
const emptyFoundation = await center('.foundation-slot.empty[data-group-id="' + groupCard.groupId + '"]');
if (!emptyFoundation || !emptyFoundation.visible) throw new Error('No empty group foundation visible');
await touch(emptyFoundation);
await sleep(140);
const afterGroup = await screenState();
record.actions.push({ action: 'open group and place it in its matching foundation', groupId: groupCard.groupId, state: afterGroup });
record.screenshots.push(await capture('after-group.png'));

let matching = null;
let draws = 0;
while (draws <= 10) {
  matching = await evaluate(
    '(()=>{const id=' + JSON.stringify(groupCard.groupId) + ';const e=[...document.querySelectorAll(".tab-column .card[data-group-card=false],#wasteSlot .card[data-group-card=false]")].find(e=>e.dataset.groupId===id);if(!e)return null;const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2,label:e.getAttribute("aria-label"),groupId:e.dataset.groupId}})()'
  );
  if (matching) break;
  await touch(await center('#stockSlot'));
  draws += 1;
}
if (!matching) throw new Error('No matching word became available within ten draws');
await touch(matching);
const activeFoundation = await evaluate(
  '(()=>{const e=document.querySelector(".foundation-slot:not(.empty)");if(!e)return null;const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()'
);
if (!activeFoundation) throw new Error('Opened foundation not found');
await touch(activeFoundation);
await sleep(160);
const afterWord = await screenState();
record.actions.push({ action: 'place matching word', word: matching.label, stockDraws: draws, state: afterWord });
record.screenshots.push(await capture('after-word.png'));

const findCard = async (groupId, isGroup) => evaluate(
  '(()=>{const id=' + JSON.stringify(groupId) + ';const expected=' + JSON.stringify(String(isGroup)) + ';const e=[...document.querySelectorAll(".tab-column .card[data-group-card],#wasteSlot .card[data-group-card]")].find(e=>e.dataset.groupId===id&&e.dataset.groupCard===expected);if(!e)return null;const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2,label:e.getAttribute("aria-label"),groupId:e.dataset.groupId,source:e.closest("#wasteSlot")?"waste":"tableau"}})()'
);
let seaLifeGroup = await findCard('SEA_LIFE', true);
let seaLifeDraws = 0;
while (!seaLifeGroup && seaLifeDraws < 14) {
  await touch(await center('#stockSlot'));
  seaLifeDraws += 1;
  seaLifeGroup = await findCard('SEA_LIFE', true);
}
if (!seaLifeGroup) throw new Error('Sea life group card did not become visible within fourteen stock draws');
await touch(seaLifeGroup);
const wrongSlot = await center('.foundation-slot.empty[data-group-id="FLOWERS"]');
if (!wrongSlot) throw new Error('Expected unused Flowers foundation was not available');
const movesBeforeWrongSlot = await evaluate('Number(document.querySelector("#movesValue").textContent)');
await touch(wrongSlot);
const wrongSlotResult = await evaluate('({moves:Number(document.querySelector("#movesValue").textContent),groupOpen:[...document.querySelectorAll(".foundation-slot")].some(e=>e.dataset.groupId==="SEA_LIFE"&&!e.classList.contains("empty")),toast:document.querySelector("#toast").textContent})');
if (wrongSlotResult.moves !== movesBeforeWrongSlot || wrongSlotResult.groupOpen) throw new Error('A group card opened a category-mismatched foundation');
record.actions.push({ action: 'reject mismatched empty foundation', groupId: 'SEA_LIFE', attemptedSlot: 'FLOWERS', beforeMoves: movesBeforeWrongSlot, after: wrongSlotResult });
const seaLifeSlot = await center('.foundation-slot.empty[data-group-id="SEA_LIFE"]');
if (!seaLifeSlot) throw new Error('Sea life foundation not found');
await touch(seaLifeSlot);
const afterSeaLifeGroup = await screenState();
record.actions.push({ action: 'open the matching five-word foundation', groupId: 'SEA_LIFE', stockDraws: seaLifeDraws, state: afterSeaLifeGroup });
let seaLifeWord = await findCard('SEA_LIFE', false);
let seaLifeWordDraws = 0;
while (!seaLifeWord && seaLifeWordDraws < 14) {
  await touch(await center('#stockSlot'));
  seaLifeWordDraws += 1;
  seaLifeWord = await findCard('SEA_LIFE', false);
}
if (!seaLifeWord) throw new Error('Sea life word did not become visible within fourteen stock draws');
await touch(seaLifeWord);
await touch(await center('.foundation-slot:not(.empty)[data-group-id="SEA_LIFE"]'));
const afterSeaLifeWord = await screenState();
record.actions.push({ action: 'place first word in a five-word foundation', word: seaLifeWord.label, stockDraws: seaLifeWordDraws, state: afterSeaLifeWord });
record.screenshots.push(await capture('after-five-word.png'));
if (!afterSeaLifeWord.foundations.some((foundation) => foundation.groupId === 'SEA_LIFE' && foundation.label.includes('1 of 5'))) {
  throw new Error('Five-word foundation progress did not advance to 1/5');
}
const movesBeforeLoss = afterSeaLifeWord.moves;
let stockTapsUntilLoss = 0;
while (await evaluate('document.querySelector("#failModal").hidden') && stockTapsUntilLoss < 40) {
  const stockPoint = await center('#stockSlot');
  if (!stockPoint || !stockPoint.visible) throw new Error('Stock pile became unavailable before the move limit');
  await touch(stockPoint);
  stockTapsUntilLoss += 1;
}
const lossShown = await evaluate('!document.querySelector("#failModal").hidden');
const lossState = await screenState();
record.actions.push({ action: 'tap the stock through the remaining move budget until the round ends', movesBefore: movesBeforeLoss, stockTaps: stockTapsUntilLoss, failModalShown: lossShown, state: lossState });
record.screenshots.push(await capture('round-loss.png'));
if (!lossShown || lossState.moves !== 0) throw new Error('Move budget did not end the round at zero');
record.runtimeErrors = errors;
fs.writeFileSync(path.join(outDir, `touch-replay-${viewportTag}.json`), JSON.stringify(record, null, 2) + '\n');
console.log(JSON.stringify({
  opening: opening.foundations,
  placedGroup: groupCard.groupId,
  availableWord: matching.label,
  remainingMoves: [opening.moves, afterGroup.moves, afterWord.moves],
  afterWordFoundations: afterWord.foundations,
  seaLifeDraws,
  seaLifeWordDraws,
  afterSeaLifeWord: afterSeaLifeWord.foundations,
  loss: { movesBefore: movesBeforeLoss, stockTaps: stockTapsUntilLoss, moves: lossState.moves, modal: lossShown },
  screenshots: record.screenshots,
  runtimeErrors: errors,
}, null, 2));
await send('Target.closeTarget', { targetId: target.id });
socket.close();
