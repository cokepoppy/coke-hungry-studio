#!/usr/bin/env node
'use strict';

// No third-party dependencies. Point this at a Chrome DevTools Protocol page,
// enable mobile touch emulation, and replay the documented core loop.
const fs = require('node:fs');
const path = require('node:path');

const port = Number(process.env.CDP_PORT || 9222);
const appOrigin = process.env.APP_ORIGIN || 'http://127.0.0.1:8800';
const width = 392;
const height = 854;
const outputDir = __dirname;

async function main() {
  const targets = await fetch(`http://127.0.0.1:${port}/json/list`).then((response) => response.json());
  const browserInfo = await fetch(`http://127.0.0.1:${port}/json/version`).then((response) => response.json());
  const page = targets.find((target) => target.type === 'page' && target.url.startsWith(appOrigin));
  if (!page) throw new Error('Open the Sudoku Blast page in the Chrome instance on CDP_PORT first.');

  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });

  let requestId = 0;
  const pending = new Map();
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    const resolve = pending.get(message.id);
    if (resolve) { pending.delete(message.id); resolve(message); }
  });
  const cdp = (method, params = {}) => new Promise((resolve) => {
    const id = ++requestId;
    pending.set(id, resolve);
    socket.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async (expression) => {
    const result = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.error) throw new Error(result.error.message);
    if (result.result.exceptionDetails) throw new Error(result.result.exceptionDetails.text);
    return result.result.result.value;
  };
  const wait = (ms = 60) => new Promise((resolve) => setTimeout(resolve, ms));
  const tap = async (selector) => {
    const rect = await evaluate(`(() => { const element = document.querySelector(${JSON.stringify(selector)}); if (!element) throw new Error('Missing ' + ${JSON.stringify(selector)}); const r = element.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
    await cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...rect, id: 1, radiusX: 1, radiusY: 1, force: 1 }] });
    await cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await wait();
  };
  const capture = async (filename) => {
    const image = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    fs.writeFileSync(path.join(outputDir, filename), Buffer.from(image.result.data, 'base64'));
  };
  const expect = (condition, message) => { if (!condition) throw new Error(message); };

  await cdp('Page.enable');
  await cdp('Runtime.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: true, screenWidth: width, screenHeight: height });
  await cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await wait(200);

  await tap('#playButton');
  const initial = await evaluate(`(() => ({
    filled: Number(document.querySelector('#filledCount').textContent),
    selected: Number(document.querySelector('.sudoku-cell.is-selected')?.dataset.cell),
    answer: JSON.parse(localStorage.getItem('sudokuBlastSaveV1')).answer,
    viewport: { width: innerWidth, height: innerHeight, dpr: devicePixelRatio },
  }))()`);
  expect(initial.viewport.width === width && initial.viewport.height === height, `Unexpected viewport ${JSON.stringify(initial.viewport)}`);
  expect(initial.selected >= 0, 'Starting puzzle did not select an empty cell.');
  await capture('comparison-replay-gameplay-392x854-2026-12-02.png');

  await tap('#pauseButton');
  const pauseOpen = await evaluate(`!document.querySelector('#pauseDialog').hidden`);
  const pausedTime = await evaluate(`document.querySelector('#timerValue').textContent`);
  await wait(1100);
  const timeWhilePaused = await evaluate(`document.querySelector('#timerValue').textContent`);
  expect(pauseOpen && timeWhilePaused === pausedTime, 'Pause did not open its dialog and stop the timer.');
  await tap('#resumeButton');
  expect(await evaluate(`document.querySelector('#pauseDialog').hidden`), 'Resume did not close the pause dialog.');

  await tap(`.number-key[data-number="${initial.answer[initial.selected]}"]`);
  const afterEntry = await evaluate(`({ filled: Number(document.querySelector('#filledCount').textContent), entered: document.querySelector('.sudoku-cell.is-flash')?.textContent })`);
  expect(afterEntry.filled === initial.filled + 1, 'Correct touch entry did not fill exactly one cell.');
  await capture('comparison-replay-entry-392x854-2026-12-02.png');

  let next = await evaluate(`(() => { const saved = JSON.parse(localStorage.getItem('sudokuBlastSaveV1')); return saved.board.findIndex((value, index) => !value && !saved.initial[index]); })()`);
  await tap(`.sudoku-cell[data-cell="${next}"]`);
  await tap('#notesButton');
  const noteAnswer = await evaluate(`JSON.parse(localStorage.getItem('sudokuBlastSaveV1')).answer[${next}]`);
  await tap(`.number-key[data-number="${noteAnswer}"]`);
  const noteAdded = await evaluate(`document.querySelector('.sudoku-cell.is-selected .is-note')?.textContent || ''`);
  expect(noteAdded === String(noteAnswer), 'Candidate note was not shown after touch input.');
  await tap('#undoButton');
  const noteRemoved = await evaluate(`!document.querySelector('.sudoku-cell[data-cell="${next}"] .is-note')`);
  expect(noteRemoved, 'Undo did not remove the touch-entered candidate note.');
  await tap('#notesButton');

  next = await evaluate(`(() => { const saved = JSON.parse(localStorage.getItem('sudokuBlastSaveV1')); return saved.board.findIndex((value, index) => !value && !saved.initial[index]); })()`);
  await tap(`.sudoku-cell[data-cell="${next}"]`);
  const wrongDigit = (await evaluate(`JSON.parse(localStorage.getItem('sudokuBlastSaveV1')).answer[${next}]`)) % 9 + 1;
  await tap(`.number-key[data-number="${wrongDigit}"]`);
  const mistakeAfterWrong = Number(await evaluate(`document.querySelector('#mistakeValue').textContent`));
  expect(mistakeAfterWrong === 2, 'Wrong touch entry did not reduce the displayed lives to 2/3.');
  await tap('#undoButton');
  const livesAfterUndo = Number(await evaluate(`document.querySelector('#mistakeValue').textContent`));
  expect(livesAfterUndo === 3, 'Undo did not restore the displayed lives to 3/3.');

  await tap('#hintButton');
  expect(Number(await evaluate(`document.querySelector('#hintCount').textContent`)) === 2, 'Hint touch did not decrement the hint count.');
  let filled = Number(await evaluate(`document.querySelector('#filledCount').textContent`));
  let solvedCells = 0;
  while (filled < 81) {
    const cell = await evaluate(`(() => { const saved = JSON.parse(localStorage.getItem('sudokuBlastSaveV1')); return saved.board.findIndex((value, index) => !value && !saved.initial[index]); })()`);
    if (cell < 0) throw new Error('Found an empty board count but no editable cell.');
    await tap(`.sudoku-cell[data-cell="${cell}"]`);
    const digit = await evaluate(`JSON.parse(localStorage.getItem('sudokuBlastSaveV1')).answer[${cell}]`);
    await tap(`.number-key[data-number="${digit}"]`);
    filled = Number(await evaluate(`document.querySelector('#filledCount').textContent`));
    solvedCells += 1;
  }
  const resultTitle = await evaluate(`document.querySelector('#resultTitle').textContent`);
  expect(resultTitle === 'Nicely solved!', `Unexpected result dialog: ${resultTitle}`);
  const winFlourishShown = await evaluate(`!document.querySelector('#winFlourish').hidden`);
  expect(winFlourishShown, 'The on-board win flourish did not appear after completion.');
  await wait(250);
  await capture('comparison-replay-win-392x854-2026-12-02.png');

  const evidence = {
    date: '2026-12-02',
    browser: browserInfo.Browser,
    cdpPort: port,
    appOrigin,
    input: 'CDP Input.dispatchTouchEvent touchStart/touchEnd',
    viewport: initial.viewport,
    checks: {
      correctKeypadEntry: afterEntry.filled === initial.filled + 1 && afterEntry.entered === String(initial.answer[initial.selected]),
      pauseAndResume: pauseOpen && timeWhilePaused === pausedTime,
      candidateNoteAndUndo: noteAdded === String(noteAnswer) && noteRemoved,
      incorrectEntryAndUndo: mistakeAfterWrong === 2 && livesAfterUndo === 3,
      hint: Number(await evaluate(`document.querySelector('#hintCount').textContent`)) === 2,
      onBoardWinFlourish: winFlourishShown,
      completion: resultTitle,
      correctEntriesToCompleteAfterHint: solvedCells,
    },
    captures: [
      'comparison-replay-gameplay-392x854-2026-12-02.png',
      'comparison-replay-entry-392x854-2026-12-02.png',
      'comparison-replay-win-392x854-2026-12-02.png',
    ],
  };
  fs.writeFileSync(path.join(outputDir, 'touch-replay-2026-12-02.json'), JSON.stringify(evidence, null, 2) + '\n');
  process.stdout.write(JSON.stringify(evidence, null, 2) + '\n');
  socket.close();
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
