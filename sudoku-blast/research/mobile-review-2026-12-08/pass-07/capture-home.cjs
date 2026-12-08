#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const port = Number(process.env.CDP_PORT || 19609);
const beforeUrl = process.env.BEFORE_URL || 'http://127.0.0.1:18148/sudoku-blast/';
const afterUrl = process.env.AFTER_URL || 'http://127.0.0.1:18147/sudoku-blast/';
const out = __dirname;
const stats = { solved: 1, streak: 1, lastDaily: '', bestSeconds: 0, hints: 0, miniGamesUnlocked: true };
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function main() {
  const targets = await fetch(`http://127.0.0.1:${port}/json/list`).then((response) => response.json());
  const target = targets.find((item) => item.type === 'page') || null;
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
      if (message.method === 'Runtime.exceptionThrown') runtimeErrors.push(message.params.exceptionDetails.text || 'Runtime exception');
      if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') runtimeErrors.push(message.params.entry.text);
      return;
    }
    const resolve = pending.get(message.id);
    if (!resolve) return;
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
    const point = await evaluate(`(() => { const node=document.querySelector(${JSON.stringify(selector)}); if(!node) throw new Error('Missing '+${JSON.stringify(selector)}); const r=node.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2,hidden:!!node.closest('[hidden]')}; })()`);
    if (point.hidden) throw new Error(`Cannot touch hidden ${selector}`);
    await cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: point.x, y: point.y, id: 1, radiusX: 1, radiusY: 1, force: 1 }] });
    await cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await wait(50);
  };
  const screenshot = async (file) => {
    const result = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    const data = Buffer.from(result.data, 'base64');
    fs.writeFileSync(path.join(out, file), data);
    return crypto.createHash('sha256').update(data).digest('hex');
  };
  const check = (condition, message) => { if (!condition) throw new Error(message); };

  await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('Log.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 800, deviceScaleFactor: 1, mobile: true, screenWidth: 390, screenHeight: 800 });
  await cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  const preload = `localStorage.setItem('sudokuBlastStatsV1', ${JSON.stringify(JSON.stringify(stats))}); localStorage.removeItem('sudokuBlastSaveV1'); localStorage.setItem('sudokuBlastPrefsV1','{"music":false,"effects":false,"autoNotes":true}');`;
  await cdp('Page.addScriptToEvaluateOnNewDocument', { source: preload });
  await cdp('Page.navigate', { url: beforeUrl });
  await wait(600);
  const beforeState = await evaluate(`(() => ({
    title:document.querySelector('.home-identity h1')?.textContent||document.querySelector('.welcome-copy h1')?.textContent||'',
    viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio},
    document:{width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight},
  }))()`);
  const beforeSha256 = await screenshot('local-before-390x800.png');

  await cdp('Page.navigate', { url: afterUrl });
  await wait(800);
  const afterState = await evaluate(`(() => {
    const box=(selector)=>{const r=document.querySelector(selector).getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height}};
    return {
      title:document.querySelector('.home-identity h1')?.textContent||'',
      viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio},
      visibleHome:!document.querySelector('#homeScreen').hidden,
      cards:[...document.querySelectorAll('#homeCardStrip > button, #miniGameSection button')].map(node=>({label:node.getAttribute('aria-label')||node.innerText.split('\\n')[0],visible:!node.closest('[hidden]')})),
      level:document.querySelector('#homeLevelNumber').textContent,
      levelMeta:document.querySelector('#homeLevelMeta').textContent,
      streak:document.querySelector('#homeStreakCount').textContent,
      boxes:{top:box('.home-topbar'),cards:box('#homeCardStrip'),identity:box('.home-identity'),level:box('.home-level-button'),newGame:box('#homeNewGame'),nav:box('.home-bottom-nav')},
      document:{width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,bodyWidth:document.body.scrollWidth},
    };
  })()`);
  check(afterState.visibleHome, 'The home screen did not render.');
  check(afterState.viewport.width === 390 && afterState.viewport.height === 800, `Unexpected viewport ${JSON.stringify(afterState.viewport)}`);
  check(afterState.level === '2' && afterState.levelMeta === '00:00 - Beginner', `Progress state did not match screenshot fixture: ${JSON.stringify(afterState)}`);
  check(afterState.document.width === 390, `The page has horizontal overflow: ${JSON.stringify(afterState.document)}`);
  const afterSha256 = await screenshot('local-after-390x800.png');

  await tap('#homeStatsTab');
  const statsVisible = await evaluate(`!document.querySelector('#statsDialog').hidden`);
  check(statsVisible, 'Statistics tab did not open its dialog.');
  await tap('.stats-dialog [data-close]');
  await tap('#homeNewGame');
  const setupVisible = await evaluate(`!document.querySelector('#newGameDialog').hidden`);
  check(setupVisible, 'New Game did not open difficulty and mode choices.');
  await tap('.difficulty-chip[data-difficulty="1"]');
  await tap('.mode-choice[data-mode="killer"]');
  const choiceState = await evaluate(`({difficulty:document.querySelector('.difficulty-chip.is-selected')?.dataset.difficulty,mode:document.querySelector('.mode-choice.is-selected')?.dataset.mode})`);
  check(choiceState.difficulty === '1' && choiceState.mode === 'killer', `Difficulty/mode selection failed: ${JSON.stringify(choiceState)}`);
  await tap('#playButton');
  const newGameState = await evaluate(`({visible:!document.querySelector('#gameScreen').hidden,mode:document.querySelector('#gameModeTitle').textContent,difficulty:document.querySelector('#gameDifficultyLabel').textContent})`);
  check(newGameState.visible && newGameState.mode === 'Killer Sudoku' && newGameState.difficulty === 'Easy', `New Game did not start the selected puzzle: ${JSON.stringify(newGameState)}`);
  await tap('#backButton');
  const resumedLabel = await evaluate(`({level:document.querySelector('#homeLevelNumber').textContent,meta:document.querySelector('#homeLevelMeta').textContent})`);
  check(resumedLabel.level === '2' && resumedLabel.meta.startsWith('00:00 - Easy'), `Level card did not reflect the saved new puzzle: ${JSON.stringify(resumedLabel)}`);
  await tap('#continueButton');
  const resumeState = await evaluate(`!document.querySelector('#gameScreen').hidden`);
  check(resumeState, 'Level card did not resume the saved puzzle.');
  await tap('#backButton');
  await tap('#homeDailyTab');
  const dailyState = await evaluate(`({visible:!document.querySelector('#gameScreen').hidden,label:document.querySelector('#gameLevelTitle').textContent})`);
  check(dailyState.visible && dailyState.label.includes('DAILY CHALLENGE'), `Daily tab did not start the daily puzzle: ${JSON.stringify(dailyState)}`);
  await tap('#backButton');

  await cdp('Emulation.setDeviceMetricsOverride', { width: 320, height: 568, deviceScaleFactor: 1, mobile: true, screenWidth: 320, screenHeight: 568 });
  const compactState = await evaluate(`(() => {
    const rect=(selector)=>{const r=document.querySelector(selector).getBoundingClientRect();return{top:r.top,bottom:r.bottom,height:r.height}};
    const level=rect('#continueButton'),newGame=rect('#homeNewGame'),nav=rect('.home-bottom-nav');
    return {viewport:{width:innerWidth,height:innerHeight},document:{width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight},scroll:{top:document.querySelector('#homeScreen').scrollTop,height:document.querySelector('#homeScreen').scrollHeight,clientHeight:document.querySelector('#homeScreen').clientHeight},level,newGame,nav,controlsAboveNav:level.top>=0&&newGame.bottom<=nav.top};
  })()`);
  check(compactState.document.width === 320 && compactState.controlsAboveNav, `Compact home controls overlap or fall outside the viewport: ${JSON.stringify(compactState)}`);
  check(runtimeErrors.length === 0, `Runtime errors: ${JSON.stringify(runtimeErrors)}`);
  const report = { date:'2026-12-08', browser:'Chrome Headless via DevTools Protocol', touchEmulation:true, physicalAndroid:false, sourceBefore:beforeUrl, sourceAfter:afterUrl, before:{state:beforeState,file:'local-before-390x800.png',sha256:beforeSha256}, after:{state:afterState,file:'local-after-390x800.png',sha256:afterSha256}, interactions:{statsDialog:statsVisible,newGame:choiceState,newGameResult:newGameState,resume:resumeState,daily:dailyState}, compact320x568:compactState,runtimeErrors, fidelityDecision:'NOT PASSED: one current store home screenshot is now directly compared; puzzle modes, complete level progression, other screens, original audio and physical Android remain unverified.' };
  fs.writeFileSync(path.join(out,'home-touch-replay.json'),JSON.stringify(report,null,2)+'\n');
  process.stdout.write(JSON.stringify(report,null,2)+'\n');
  socket.close();
}

main().catch((error)=>{console.error(error);process.exitCode=1;});
