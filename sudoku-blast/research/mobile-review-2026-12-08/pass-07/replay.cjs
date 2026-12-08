#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const port = Number(process.env.CDP_PORT || 19606);
const origin = process.env.APP_ORIGIN || 'http://127.0.0.1:18146';
const out = __dirname;
const width = 390;
const height = 800;
const sourcePuzzle = [
  0,0,3,0,0,0,0,1,5,
  1,0,6,3,5,0,7,0,0,
  0,7,8,0,0,0,0,6,0,
  9,3,5,2,0,0,6,8,1,
  6,8,4,0,0,3,2,0,7,
  7,1,2,0,0,6,0,0,0,
  3,6,9,0,0,0,0,7,0,
  0,0,1,0,3,2,9,0,6,
  4,2,7,0,0,0,8,0,0,
];
const sourceCounts = [4, 4, 3, 7, 6, 2, 3, 5, 6];
const wait = (ms = 30) => new Promise((resolve) => setTimeout(resolve, ms));

function candidates(board, index) {
  const row = Math.floor(index / 9), col = index % 9;
  const used = new Set(board.slice(row * 9, row * 9 + 9));
  for (let r = 0; r < 9; r += 1) used.add(board[r * 9 + col]);
  const top = Math.floor(row / 3) * 3, left = Math.floor(col / 3) * 3;
  for (let r = top; r < top + 3; r += 1) for (let c = left; c < left + 3; c += 1) used.add(board[r * 9 + c]);
  return Array.from({ length: 9 }, (_, i) => i + 1).filter((number) => !used.has(number));
}

function countSolutions(input, limit = 2) {
  const board = input.slice();
  function visit() {
    let best = -1, choices = null;
    for (let cell = 0; cell < 81; cell += 1) {
      if (board[cell]) continue;
      const available = candidates(board, cell);
      if (!available.length) return 0;
      if (!choices || available.length < choices.length) { best = cell; choices = available; if (available.length === 1) break; }
    }
    if (best < 0) return 1;
    let count = 0;
    for (const number of choices) { board[best] = number; count += visit(); board[best] = 0; if (count >= limit) break; }
    return count;
  }
  return visit();
}

function solve(input) {
  const board = input.slice();
  function visit() {
    let best = -1, choices = null;
    for (let cell = 0; cell < 81; cell += 1) {
      if (board[cell]) continue;
      const available = candidates(board, cell);
      if (!available.length) return false;
      if (!choices || available.length < choices.length) { best = cell; choices = available; if (available.length === 1) break; }
    }
    if (best < 0) return true;
    for (const number of choices) { board[best] = number; if (visit()) return true; board[best] = 0; }
    return false;
  }
  if (!visit()) throw new Error('The screenshot puzzle has no valid completion.');
  return board;
}

async function main() {
  const solutionCount = countSolutions(sourcePuzzle);
  if (solutionCount !== 1) throw new Error(`Expected a unique screenshot puzzle; got ${solutionCount} solution(s).`);
  const answer = solve(sourcePuzzle);
  const remaining = Array.from({ length: 9 }, (_, i) => 9 - sourcePuzzle.filter((n) => n === i + 1).length);
  if (JSON.stringify(remaining) !== JSON.stringify(sourceCounts)) throw new Error(`Source keypad counts did not reproduce: ${remaining}`);
  const savedGame = {
    seed: 1618041797, mode: 'classic', difficulty: 5, puzzleNumber: 4, isDaily: false, dailyKey: '',
    answer, initial: sourcePuzzle, board: sourcePuzzle, cages: [], notes: Array.from({ length: 81 }, () => []),
    mistakes: 0, hints: 1, hintUsed: 0, selected: 2, seconds: 13,
  };

  const targets = await fetch(`http://127.0.0.1:${port}/json/list`).then((response) => response.json());
  const target = targets.find((item) => item.type === 'page' && item.url === 'about:blank') || targets.find((item) => item.type === 'page');
  if (!target) throw new Error('No Chrome page target was found.');
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  let id = 0;
  const pending = new Map();
  const runtimeErrors = [];
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    if (!message.id) {
      if (message.method === 'Runtime.exceptionThrown') runtimeErrors.push(message.params.exceptionDetails.text || message.params.exceptionDetails.exception?.description || 'Runtime exception');
      if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') runtimeErrors.push(message.params.entry.text);
      return;
    }
    if (!pending.has(message.id)) return;
    const resolve = pending.get(message.id); pending.delete(message.id); resolve(message);
  });
  const cdp = (method, params = {}) => new Promise((resolve, reject) => {
    const requestId = ++id;
    pending.set(requestId, (message) => message.error ? reject(new Error(message.error.message)) : resolve(message.result));
    socket.send(JSON.stringify({ id: requestId, method, params }));
  });
  const evaluate = async (expression) => {
    const result = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
    return result.result.value;
  };
  const tap = async (selector) => {
    const point = await evaluate(`(() => { const node = document.querySelector(${JSON.stringify(selector)}); if (!node) throw new Error('Missing ${selector}'); const r = node.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; })()`);
    await cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...point, id: 1, radiusX: 1, radiusY: 1, force: 1 }] });
    await cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await wait(25);
  };
  const capture = async (filename) => {
    const result = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    fs.writeFileSync(path.join(out, filename), Buffer.from(result.data, 'base64'));
  };
  const check = (condition, message) => { if (!condition) throw new Error(message); };

  await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('Log.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 3, mobile: true, screenWidth: width, screenHeight: height });
  await cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  const preload = `localStorage.setItem('sudokuBlastSaveV1', ${JSON.stringify(JSON.stringify(savedGame))}); localStorage.setItem('sudokuBlastPrefsV1', '{"music":false,"effects":false,"autoNotes":true}');`;
  await cdp('Page.addScriptToEvaluateOnNewDocument', { source: preload });
  await cdp('Page.navigate', { url: `${origin}/sudoku-blast/` });
  await wait(400);
  await tap('#continueButton');
  await wait(100);

  const before = await evaluate(`(() => {
    const cells = [...document.querySelectorAll('.sudoku-cell')];
    const keys = [...document.querySelectorAll('.number-key')];
    const box = (selector) => { const r = document.querySelector(selector).getBoundingClientRect(); return {x:r.x,y:r.y,width:r.width,height:r.height}; };
    const cell = (index) => { const r = cells[index].getBoundingClientRect(); return {x:r.x,y:r.y,width:r.width,height:r.height,classes:cells[index].className,color:getComputedStyle(cells[index]).backgroundColor,text:cells[index].textContent}; };
    return {
      viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio},
      gameVisible:!document.querySelector('#gameScreen').hidden,
      filled:Number(document.querySelector('#filledCount').textContent),
      difficulty:document.querySelector('#gameDifficultyLabel').textContent,
      seconds:document.querySelector('#timerValue').textContent,
      keys:keys.map((key)=>({number:Number(key.dataset.number),remaining:Number(key.querySelector('small').textContent),disabled:key.disabled,ariaLabel:key.getAttribute('aria-label')})),
      selected:cell(2), sameNumber:cell(28), axisPeer:cell(1), boardWrap:box('.board-wrap'), board:box('#sudokuBoard'), tools:box('.tool-row'), numberPad:box('.number-pad'), header:box('.game-header'), status:box('.game-status-row'),
      document:{width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,bodyWidth:document.body.scrollWidth},
      runtimeErrors:${JSON.stringify(runtimeErrors)},
    };
  })()`);
  check(before.gameVisible, 'Saved official board did not resume.');
  check(before.viewport.width === width && before.viewport.height === height && before.viewport.dpr === 3, `Wrong emulated viewport: ${JSON.stringify(before.viewport)}`);
  check(before.filled === 41, `Expected 41 source givens, found ${before.filled}.`);
  check(before.keys.map((key) => key.remaining).join(',') === sourceCounts.join(','), `Key remaining counts did not match Apple screenshot: ${JSON.stringify(before.keys)}`);
  check(before.selected.text === '3' && before.selected.classes.includes('has-value'), 'The source selected 3 is not highlighted as a filled selection.');
  check(before.document.width === width, `Unexpected horizontal page overflow: ${JSON.stringify(before.document)}`);
  check(before.runtimeErrors.length === 0, `Runtime errors were recorded before interaction: ${JSON.stringify(before.runtimeErrors)}`);
  await capture('apple-shot6-matched-board-390x800-dpr3.png');

  const missing = sourcePuzzle.findIndex((value) => !value);
  const nextValue = answer[missing];
  const countBefore = before.keys[nextValue - 1].remaining;
  await tap(`.sudoku-cell[data-cell="${missing}"]`);
  await tap(`.number-key[data-number="${nextValue}"]`);
  const afterEntry = await evaluate(`(() => ({
    filled:Number(document.querySelector('#filledCount').textContent),
    cell:document.querySelector('.sudoku-cell[data-cell="${missing}"]').textContent,
    numberRemaining:Number(document.querySelector('.number-key[data-number="${nextValue}"] small').textContent),
    mistakes:Number(document.querySelector('#mistakeValue').textContent),
  }))()`);
  check(afterEntry.filled === 42, `Correct touch entry did not raise filled count: ${JSON.stringify(afterEntry)}`);
  check(afterEntry.cell === String(nextValue), `Correct touch entry did not fill the cell: ${JSON.stringify(afterEntry)}`);
  check(afterEntry.numberRemaining === countBefore - 1, `Key count failed to decrement after entry: ${JSON.stringify(afterEntry)}`);
  await capture('apple-shot6-after-correct-touch-390x800-dpr3.png');
  await tap('#undoButton');
  const afterUndo = await evaluate(`(() => ({
    filled:Number(document.querySelector('#filledCount').textContent),
    cell:document.querySelector('.sudoku-cell[data-cell="${missing}"]').textContent,
    numberRemaining:Number(document.querySelector('.number-key[data-number="${nextValue}"] small').textContent),
  }))()`);
  check(afterUndo.filled === 41 && afterUndo.cell === '' && afterUndo.numberRemaining === countBefore, `Undo did not restore the board and count: ${JSON.stringify(afterUndo)}`);

  await evaluate('navigator.serviceWorker.ready.then(() => true)');
  await cdp('Page.reload', { ignoreCache: false });
  await wait(500);
  const warmed = await evaluate('navigator.serviceWorker.ready.then(async registration => ({controlled:Boolean(navigator.serviceWorker.controller),activeState:registration.active?.state||null,scope:registration.scope}))');
  const cacheContents = await evaluate('caches.keys().then(async names => Promise.all(names.map(async name => { const cache=await caches.open(name); const requests=await cache.keys(); return {name,urls:requests.map(request=>new URL(request.url).pathname)}; })))');
  await cdp('Network.setCacheDisabled', { cacheDisabled: true });
  await cdp('Network.enable');
  await cdp('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  await cdp('Page.reload', { ignoreCache: false });
  await wait(500);
  const offlineShell = await evaluate(`(() => ({
    loaded:document.title === 'Sudoku Blast!' && Boolean(document.querySelector('#continueButton')),
    continueVisible:!document.querySelector('#continueButton').hidden,
    title:document.title,
    controller:Boolean(navigator.serviceWorker.controller),
  }))()`);
  if (offlineShell.continueVisible) await tap('#continueButton');
  const offline = await evaluate(`(() => ({
    visible:!document.querySelector('#gameScreen').hidden,
    boardCells:document.querySelectorAll('.sudoku-cell').length,
    filled:Number(document.querySelector('#filledCount').textContent),
    keypad:document.querySelectorAll('.number-key').length,
    controller:Boolean(navigator.serviceWorker.controller),
    cacheName:${JSON.stringify('sudoku-blast-mobile-v19')},
  }))()`);
  const offlineScreenshot = 'offline-cache-resumed-board-390x800-dpr3.png';
  const offlineVerified = offlineShell.loaded && offline.visible && offline.boardCells === 81 && offline.keypad === 9;
  if (offlineVerified) await capture(offlineScreenshot);
  await cdp('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  await cdp('Network.setCacheDisabled', { cacheDisabled: false });
  check(offlineVerified, `Offline reload did not serve and resume the game: shell=${JSON.stringify(offlineShell)}, game=${JSON.stringify(offline)}`);
  await wait(50);

  const screenshotNames = ['apple-shot6-matched-board-390x800-dpr3.png', 'apple-shot6-after-correct-touch-390x800-dpr3.png', offlineScreenshot];
  const screenshotHashes = Object.fromEntries(screenshotNames.map((name) => [name, crypto.createHash('sha256').update(fs.readFileSync(path.join(out, name))).digest('hex')]));
  const record = {
    date: '2026-12-08',
    source: {
      listing: 'https://apps.apple.com/us/app/sudoku-blast/id1618041797',
      lookup: 'https://itunes.apple.com/lookup?id=1618041797&country=us',
      version: '2.6.8',
      lookupReleaseDate: '2026-11-26T02:53:36Z',
      screenshotBoardAndKeys: 'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/d0/fb/c6/d0fbc616-cbf2-1f13-c34b-63ddebd85f0b/2.png/1200x1200bb.jpg',
      screenshotHeader: 'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/dc/e1/fa/dce1fae9-a83e-91d6-ddb1-7175fd691cee/1.png/1200x1200bb.jpg',
      screenshotBoardSHA256: '9131f5ffeeab66affa87e94810442f8daa3fbcbae7dc95a7c8e50c7c87a6a0c0',
      screenshotHeaderSHA256: 'b629b59c9e6aaabe48261148ea424b2a0790bdb6f3fe4eaa2b7d08be122faa94',
      screenshotDimensions: '552×1200 JPEG each; Apple CDN 1200x1200bb variant (delivered width respects original aspect)',
      stateNotice: 'Screenshots 1 and 6 are separate App Store promotional stills. Screenshot 1 supplies the Master/timer/header cues; screenshot 6 supplies its own fixed board and keypad counts. They are not represented as one original play moment.',
    },
    browser: 'Google Chrome headless, DevTools Protocol, mobile emulation',
    input: 'Input.dispatchTouchEvent touchStart/touchEnd',
    viewport: before.viewport,
    puzzleFixture: { givens: sourcePuzzle, selectedCell: 2, solutionCount, answer, seconds: 13, visibleGivenCount: 41 },
    sourceKeyCounts: sourceCounts,
    before,
    touchAction: { cell: missing, number: nextValue, before: countBefore, after: afterEntry.numberRemaining, filledAfter: afterEntry.filled, mistakesAfter: afterEntry.mistakes },
    afterEntry,
    afterUndo,
    offline: { warmReload: warmed, cacheContents, offlineShell, offlineReload: offline, verified: offlineVerified, screenshot: offlineScreenshot, screenshotViewport: `${width}×${height} CSS px, DPR 3 (full local viewport)` },
    runtimeErrors,
    checks: {
      officialBoardAndCountsRecreated: true,
      uniqueSourceScreenshotBoardFixture: solutionCount === 1,
      sourceNumberCounts: before.keys.map((key) => key.remaining),
      correctTouchDecrementsMatchingCount: afterEntry.numberRemaining === countBefore - 1,
      undoRestoresMatchingCount: afterUndo.numberRemaining === countBefore,
      noHorizontalOverflow: before.document.width === width,
      noRuntimeErrorsBeforeInteraction: before.runtimeErrors.length === 0,
      offlineShellReload: offline.visible && offline.boardCells === 81 && offline.keypad === 9,
      cache: 'sudoku-blast-mobile-v19',
    },
    screenshots: screenshotNames,
    screenshotSha256: screenshotHashes,
    fidelityDecision: 'NOT PASSED: this pass recreates one official still board and validates live keypad counts. The screenshots are promotional static states, not a full session; home/variant/minigame sequences and isolated game audio remain unverified.',
  };
  fs.writeFileSync(path.join(out, 'touch-replay.json'), JSON.stringify(record, null, 2) + '\n');
  process.stdout.write(JSON.stringify(record, null, 2) + '\n');
  socket.close();
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
