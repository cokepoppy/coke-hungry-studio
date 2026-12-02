import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const CDP_PORT = process.env.MATHCROSS_CDP_PORT || '19256';
const BYPASS_SERVICE_WORKER = process.env.MATHCROSS_BYPASS_SW === 'true';
const CDP = `http://127.0.0.1:${CDP_PORT}`;
const APP_URL = 'http://127.0.0.1:4248/mathcross-master/';
const OUT = new URL('.', import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });

const pages = await (await fetch(`${CDP}/json/list`)).json();
const page = pages.find((target) => target.type === 'page');
if (!page) throw new Error('No Chrome page found on CDP port 19256.');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  ws.addEventListener('open', resolve, { once: true });
  ws.addEventListener('error', reject, { once: true });
});
let nextId = 1;
const pending = new Map();
const runtimeErrors = [];
ws.addEventListener('message', (event) => {
  const message = JSON.parse(event.data);
  if (message.method === 'Runtime.exceptionThrown') runtimeErrors.push(message.params.exceptionDetails.text);
  if (message.id && pending.has(message.id)) {
    const { resolve, reject, timer } = pending.get(message.id);
    pending.delete(message.id);
    clearTimeout(timer);
    if (message.error) reject(new Error(message.error.message));
    else resolve(message.result || {});
  }
});
function send(method, params = {}) {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      if (pending.has(id)) {
        pending.delete(id);
        reject(new Error(`Timed out waiting for ${method}`));
      }
    }, 20000);
    pending.set(id, { resolve, reject, timer });
    ws.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const response = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.text);
  return response.result.value;
}
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function waitFor(expression, timeout = 8000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    if (await evaluate(expression)) return;
    await sleep(100);
  }
  throw new Error(`Timed out waiting for ${expression}`);
}
async function tap(selector) {
  const point = await evaluate(`(() => { const e=document.querySelector(${JSON.stringify(selector)}); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}; })()`);
  if (!point) throw new Error(`Missing touch target ${selector}`);
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...point, id: 1, radiusX: 2, radiusY: 2, force: 1 }] });
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await sleep(90);
}
async function drag(fromSelector, toSelector) {
  const points = await evaluate(`(() => { const a=document.querySelector(${JSON.stringify(fromSelector)}),b=document.querySelector(${JSON.stringify(toSelector)}); if(!a||!b)return null; const ra=a.getBoundingClientRect(),rb=b.getBoundingClientRect(); return [{x:ra.left+ra.width/2,y:ra.top+ra.height/2},{x:rb.left+rb.width/2,y:rb.top+rb.height/2}]; })()`);
  if (!points) throw new Error(`Missing drag target ${fromSelector} → ${toSelector}`);
  const [from, to] = points;
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...from, id: 1, radiusX: 2, radiusY: 2, force: 1 }] });
  for (let step = 1; step <= 5; step += 1) {
    await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{
      x: from.x + (to.x - from.x) * step / 5,
      y: from.y + (to.y - from.y) * step / 5,
      id: 1, radiusX: 2, radiusY: 2, force: 1,
    }] });
  }
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await sleep(160);
}
async function capture(name) {
  const shot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: false });
  const bytes = Buffer.from(shot.data, 'base64');
  const path = join(OUT, name);
  writeFileSync(path, bytes);
  return { file: name, sha256: createHash('sha256').update(bytes).digest('hex'), bytes: bytes.length };
}

await send('Page.enable');
await send('Runtime.enable');
await send('Network.setBypassServiceWorker', { bypass: BYPASS_SERVICE_WORKER });
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true, screenWidth: 390, screenHeight: 844 });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Page.navigate', { url: APP_URL });
await waitFor('document.readyState === "complete" && Boolean(document.querySelector("#newGameButton"))');
await evaluate(`localStorage.setItem('mathcross-master-progress-v1', JSON.stringify({level:5,coins:125,flowers:0,difficulty:'Easy',mode:'level',tutorialSeen:true,musicEnabled:false,effectsEnabled:false,vibrationEnabled:false}));`);
await send('Page.reload');
await waitFor('document.readyState === "complete" && Boolean(document.querySelector("#newGameButton"))');
const screenshots = [];
screenshots.push(await capture('home-390x844-dpr2.png'));
const puzzleStart = Date.now();
await tap('#newGameButton');
await waitFor('!document.querySelector("#gameScreen").hidden && !document.querySelector("#winModal").hidden === false');
await waitFor('document.querySelectorAll("#numberTray .number-tile").length === 9');
const level5CreationWallMs = Date.now() - puzzleStart;
const boardState = await evaluate(`(() => {
  const cells = {};
  for (const e of document.querySelectorAll('#puzzleBoard .math-cell')) {
    const row=Number(e.style.gridRow)-1, col=Number(e.style.gridColumn)-1;
    cells[row+'-'+col]={text:e.textContent.trim(),variable:e.dataset.variable||null,blank:e.classList.contains('is-blank')};
  }
  const tiles=[...document.querySelectorAll('#numberTray .number-tile')].map(e=>({id:Number(e.dataset.tileId),value:Number(e.textContent)}));
  return {title:document.querySelector('#gameTitle').textContent,rows:Number(getComputedStyle(document.querySelector('#puzzleBoard')).getPropertyValue('--rows')),cols:Number(getComputedStyle(document.querySelector('#puzzleBoard')).getPropertyValue('--cols')),cells,tiles,variables:[...document.querySelectorAll('#puzzleBoard .math-cell.is-blank')].map(e=>e.dataset.variable)};
})()`);
if (!boardState.title.includes('5') || boardState.rows !== 11 || boardState.cols !== 9 || boardState.variables.length !== 9 || JSON.stringify(boardState.tiles.map((tile) => tile.value)) !== JSON.stringify([2,5,6,13,15,19,20,21,29])) throw new Error(`Unexpected observed Level 5 board: ${JSON.stringify(boardState)}`);
screenshots.push(await capture('level-5-observed-390x844-dpr2.png'));
const specs = [
  { name: 'top', row: 0, col: 0, dx: 1, dy: 0, len: 5 },
  { name: 'left-branch', row: 0, col: 0, dx: 0, dy: 1, len: 5 },
  { name: 'cross-one', row: 0, col: 2, dx: 0, dy: 1, len: 5 },
  { name: 'cross-two', row: 0, col: 4, dx: 0, dy: 1, len: 5 },
  { name: 'middle', row: 2, col: 2, dx: 1, dy: 0, len: 5 },
  { name: 'cross-three', row: 2, col: 6, dx: 0, dy: 1, len: 5 },
  { name: 'left-join', row: 4, col: 2, dx: 1, dy: 0, len: 5 },
  { name: 'right-branch', row: 4, col: 8, dx: 0, dy: 1, len: 5 },
  { name: 'lower', row: 6, col: 4, dx: 1, dy: 0, len: 5 },
  { name: 'cross-four', row: 6, col: 4, dx: 0, dy: 1, len: 5 },
  { name: 'bottom', row: 10, col: 4, dx: 1, dy: 0, len: 5 },
];
const equations = specs.map((spec) => ({ ...spec, tokens: Array.from({ length: spec.len }, (_, i) => {
  const cell = boardState.cells[(spec.row + spec.dy * i)+'-'+(spec.col + spec.dx * i)];
  if (!cell) throw new Error(`Missing ${spec.name} token ${i}`);
  return cell.variable ? { variable: cell.variable } : { text: cell.text };
}) }));
function arithmetic(numbers, operators) {
  const values = numbers.slice();
  const ops = operators.slice();
  for (let i = 0; i < ops.length;) {
    if (ops[i] === '×' || ops[i] === '÷') {
      const left = values[i], right = values[i + 1];
      if (ops[i] === '÷' && (!right || left % right)) return null;
      const result = ops[i] === '×' ? left * right : left / right;
      values.splice(i, 2, result); ops.splice(i, 1);
    } else i += 1;
  }
  let total = values[0];
  for (let i = 0; i < ops.length; i += 1) {
    total = ops[i] === '+' ? total + values[i + 1] : total - values[i + 1];
  }
  return Number.isInteger(total) ? total : null;
}
function evaluateLine(line, assignment) {
  const equal = line.tokens.findIndex((token) => token.text === '=');
  if (equal < 0 || equal !== line.tokens.length - 2) return false;
  const left = line.tokens.slice(0, equal);
  if (left.some((token) => token.variable && assignment[token.variable] === undefined)) return null;
  const numbers = [], operators = [];
  for (const token of left) {
    if (token.variable) numbers.push(assignment[token.variable]);
    else if (/^\d+$/.test(token.text)) numbers.push(Number(token.text));
    else operators.push(token.text);
  }
  const right = line.tokens[equal + 1];
  const target = right.variable ? assignment[right.variable] : Number(right.text);
  if (target === undefined || !Number.isInteger(target)) return null;
  const result = arithmetic(numbers, operators);
  return result === null ? false : result === target;
}
const variableOrder = boardState.variables;
const workingSolution = {};
let solution = {};
let solutionCount = 0;
const used = new Set();
function solve(index) {
  if (index === variableOrder.length) {
    if (!equations.every((line) => evaluateLine(line, workingSolution) === true)) return false;
    solutionCount += 1;
    if (solutionCount === 1) solution = { ...workingSolution };
    return solutionCount >= 2;
  }
  const name = variableOrder[index];
  const triedValues = new Set();
  for (const tile of boardState.tiles) {
    if (used.has(tile.id) || triedValues.has(tile.value)) continue;
    triedValues.add(tile.value);
    used.add(tile.id); workingSolution[name] = tile.value;
    if (equations.every((line) => evaluateLine(line, workingSolution) !== false) && solve(index + 1)) return true;
    used.delete(tile.id); delete workingSolution[name];
  }
  return false;
}
solve(0);
if (solutionCount === 0) throw new Error('Could not solve the Level 5 tile bank from the visible equations.');
const firstVariable = 'topCross';
const firstTile = boardState.tiles.find((tile) => tile.value === solution[firstVariable]);
await drag(`#numberTray [data-tile-id="${firstTile.id}"]`, `#puzzleBoard [data-variable="${firstVariable}"]`);
for (const variable of variableOrder.filter((name) => name !== firstVariable)) {
  const remaining = await evaluate('([...document.querySelectorAll("#numberTray .number-tile")].map(e=>({id:Number(e.dataset.tileId),value:Number(e.textContent)})))');
  const tile = remaining.find((candidate) => candidate.value === solution[variable]);
  if (!tile) throw new Error(`No remaining tile ${solution[variable]} for ${variable}`);
  await tap(`#puzzleBoard [data-variable="${variable}"]`);
  await tap(`#numberTray [data-tile-id="${tile.id}"]`);
}
await waitFor('!document.querySelector("#winModal").hidden');
await sleep(1400);
screenshots.push(await capture('level-5-observed-win-390x844-dpr2.png'));
const result = {
  viewportCssPx: [390, 844], deviceScaleFactor: 2, input: 'CDP Input.dispatchTouchEvent',
  serviceWorkerBypass: BYPASS_SERVICE_WORKER,
  serviceWorker: await evaluate('({controller: navigator.serviceWorker.controller?.scriptURL || null, caches: undefined})').then(async (state) => ({ ...state, caches: await evaluate('caches.keys()') })),
  level5: { creationWallMs: level5CreationWallMs, boardRows: boardState.rows, boardCols: boardState.cols, visibleTileValues: boardState.tiles.map((tile) => tile.value), solution, uniqueValueSolutionsCappedAtTwo: solutionCount, equationCount: equations.length, completed: await evaluate('!document.querySelector("#winModal").hidden') },
  win: { title: await evaluate('document.querySelector("#winTitle").textContent'), continue: await evaluate('document.querySelector("#continueButton").textContent'), coins: await evaluate('document.querySelector("#winCoins").textContent'), flowers: await evaluate('document.querySelector("#winFlowerProgress").textContent') },
  runtimeExceptions: runtimeErrors, screenshots,
};
const manifestName = process.env.MATHCROSS_MANIFEST_NAME || 'manifest.json';
writeFileSync(join(OUT, manifestName), `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify(result, null, 2));
ws.close();
