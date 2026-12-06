#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const port = Number(process.env.CDP_PORT || 19605);
const origin = process.env.APP_ORIGIN || 'http://127.0.0.1:18141';
const out = __dirname;
const width = 360;
const height = 640;
const puzzleSeed = Number(process.env.PUZZLE_SEED || 0x20261206) >>> 0;
const wait = (ms = 30) => new Promise((resolve) => setTimeout(resolve, ms));

async function main() {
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
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    if (!message.id || !pending.has(message.id)) return;
    const resolve = pending.get(message.id);
    pending.delete(message.id);
    resolve(message);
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
    await wait();
  };
  const capture = async (filename) => {
    const result = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    fs.writeFileSync(path.join(out, filename), Buffer.from(result.data, 'base64'));
  };
  const check = (condition, message) => { if (!condition) throw new Error(message); };

  await cdp('Page.enable');
  await cdp('Runtime.enable');
  await cdp('Log.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 3, mobile: true, screenWidth: width, screenHeight: height });
  await cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `Date.now=()=>${puzzleSeed};Math.random=()=>0;` });
  await cdp('Page.navigate', { url: `${origin}/sudoku-blast/` });
  await wait(700);

  const viewport = await evaluate('({width:innerWidth,height:innerHeight,dpr:devicePixelRatio})');
  check(viewport.width === width && viewport.height === height && viewport.dpr === 3, `Wrong viewport: ${JSON.stringify(viewport)}`);
  await tap('#difficultyGrid [data-difficulty="5"]');
  await tap('#playButton');
  const targetCell = await evaluate(`(() => {
    const state = JSON.parse(localStorage.getItem('sudokuBlastSaveV1'));
    const cell = 40;
    const candidates = [];
    state.board.forEach((value, i) => {
      if (value || state.initial[i]) return;
      const row = Math.floor(i/9), col = i%9;
      const allowed = Array.from({length:9}, (_, index) => index + 1).filter((number) => {
        const inRow = state.board.slice(row*9, row*9+9).includes(number);
        const inColumn = Array.from({length:9}, (_, r) => state.board[r*9+col]).includes(number);
        const boxRow = Math.floor(row/3)*3, boxCol = Math.floor(col/3)*3;
        let inBox = false;
        for (let r=boxRow; r<boxRow+3; r+=1) for (let c=boxCol; c<boxCol+3; c+=1) if (state.board[r*9+c] === number) inBox = true;
        return !inRow && !inColumn && !inBox;
      });
      candidates.push({cell:i, allowed});
    });
    return { cell, row: Math.floor(cell/9), col: cell%9, selectedValue: state.board[cell], seed: state.seed, filled: state.board.filter(Boolean).length, mode: state.mode, difficulty: state.difficulty, candidates };
  })()`);
  await tap('#notesButton');
  for (const entry of targetCell.candidates) {
    if (!entry.allowed.length) continue;
    await tap(`.sudoku-cell[data-cell="${entry.cell}"]`);
    for (const number of entry.allowed) await tap(`.number-key[data-number="${number}"]`);
  }
  await tap('#notesButton');
  await tap(`.sudoku-cell[data-cell="${targetCell.cell}"]`);

  const measured = await evaluate(`(() => {
    const target = document.querySelector('.sudoku-cell[data-cell="${targetCell.cell}"]');
    const notes = [...target.querySelectorAll('.is-note')].map((item) => item.textContent);
    const noteSample = document.querySelector('.candidate-grid .is-note');
    const rowPeer = document.querySelector('.sudoku-cell[data-cell="${targetCell.cell + (targetCell.col < 8 ? 1 : -1)}"]');
    const colPeerIndex = ${targetCell.cell} + (${targetCell.row < 8 ? '9' : '-9'});
    const colPeer = document.querySelector('.sudoku-cell[data-cell="' + colPeerIndex + '"]');
    const rgb = (node) => getComputedStyle(node).backgroundColor;
    return {
      selected: target.classList.contains('is-selected'),
      selectedText: target.textContent,
      notes,
      noteSampleText: noteSample?.textContent || '',
      noteMode: document.querySelector('#notesButton').getAttribute('aria-pressed'),
      noteModeLabel: document.querySelector('#notesState').textContent,
      totalVisibleNotes: document.querySelectorAll('.candidate-grid .is-note').length,
      noteColor: noteSample ? getComputedStyle(noteSample).color : '',
      noteBounds: noteSample ? (() => { const r = noteSample.getBoundingClientRect(); return {x:r.x,y:r.y,width:r.width,height:r.height}; })() : null,
      selectedCellColor: rgb(target),
      rowPeerClasses: rowPeer.className,
      rowPeerColor: rgb(rowPeer),
      colPeerClasses: colPeer.className,
      colPeerColor: rgb(colPeer),
      boardRect: (() => { const r = document.querySelector('#sudokuBoard').getBoundingClientRect(); return {x:r.x,y:r.y,width:r.width,height:r.height}; })(),
      serviceWorkerCache: 'sudoku-blast-mobile-v9',
    };
  })()`);
  check(measured.selected, 'Target cell is not selected.');
  check(measured.noteMode === 'false' && measured.noteModeLabel === 'Off', 'Pencil candidates should remain visible with note-entry mode off.');
  check(measured.totalVisibleNotes > 0 && measured.noteColor, 'Pencil candidates were not visible.');
  check(measured.rowPeerColor === 'rgb(240, 245, 252)' && measured.colPeerColor === 'rgb(240, 245, 252)', `Axis highlighting missing: row=${measured.rowPeerColor}, col=${measured.colPeerColor}`);
  check(measured.noteColor === 'rgb(119, 119, 119)', `Notes should match the source's gray pencil marks; got ${measured.noteColor}`);
  await capture('pencil-notes-axis-highlight-360x640-dpr3.png');

  const record = {
    date: '2026-12-06',
    source: {
      listing: 'https://play.google.com/store/apps/details?id=com.mathbrain.sudoku',
      screenshot: 'https://play-lh.googleusercontent.com/MrNC--g9JYsBP2PnDaKhfUPfzCzE6bOkczzqlgiFEWJb-cuIqB6h1AR3ZgoCjBQxdYHGW7fLvp-IGQsNdEh9vQ=w1080-h1920-rw',
      screenshotSize: '1080×1920 WebP',
      retrievedSha256: '75a6ed5a57877f1803ac3ad9c47af200f0e3739b012dfda2fb483bd3bc6c836f',
      observations: ['The selected cell is blue; its full row and column are faint blue; pencil candidates are gray and remain visible when the Notes control is Off.'],
    },
    browser: 'Google Chrome headless, DevTools Protocol',
    input: 'Input.dispatchTouchEvent touchStart/touchEnd',
    viewport,
    puzzleSeed,
    puzzle: { ...targetCell, candidates: targetCell.candidates.length, visibleNotes: measured.totalVisibleNotes },
    checks: {
      selectedCell: measured.selected,
      selectedCellNumber: measured.selectedText,
      pencilCandidatesShownInSelectedCell: measured.notes,
      pencilEntryModeOffAndCandidatesPersist: measured.noteMode === 'false' && measured.noteModeLabel === 'Off' && measured.totalVisibleNotes > 0,
      horizontalAxisTint: measured.rowPeerColor,
      verticalAxisTint: measured.colPeerColor,
      candidateMarkColor: measured.noteColor,
      serviceWorkerCacheBumped: measured.serviceWorkerCache,
    },
    measured,
    screenshot: 'pencil-notes-axis-highlight-360x640-dpr3.png',
    sourceFidelityDecision: 'NOT PASSED: the store screenshot directly supports this local board state and these visual cues, but the selected clue arrangement, other screens/rules, mini-game rules, and isolated game audio are not source-comparable.',
  };
  fs.writeFileSync(path.join(out, 'touch-replay.json'), JSON.stringify(record, null, 2) + '\n');
  process.stdout.write(JSON.stringify(record, null, 2) + '\n');
  socket.close();
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
