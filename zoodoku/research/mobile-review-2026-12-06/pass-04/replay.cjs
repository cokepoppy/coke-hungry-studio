const fs = require('node:fs');
const path = require('node:path');

const CDP_PORT = Number(process.env.CDP_PORT || 19261);
const APP_ORIGIN = process.env.APP_ORIGIN || 'http://127.0.0.1:18129/zoodoku/';
const OUT = __dirname;
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function main() {
  const pageResponse = await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?about:blank`, { method: 'PUT' });
  if (!pageResponse.ok) throw new Error(`Could not open test page: ${pageResponse.status}`);
  const target = await pageResponse.json();
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  let nextId = 0;
  const pending = new Map();
  const errors = [];
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const request = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) request.reject(new Error(message.error.message));
      else request.resolve(message.result);
    }
    if (message.method === 'Runtime.exceptionThrown') errors.push({ type: 'exception', message: message.params.exceptionDetails.text });
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
      errors.push({ type: 'console', message: message.params.args.map((arg) => arg.value || arg.description || '').join(' ') });
    }
  });
  function send(method, params = {}) {
    const id = ++nextId;
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params }));
    });
  }
  async function evaluate(expression) {
    const response = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (response.exceptionDetails) throw new Error(response.exceptionDetails.text);
    return response.result.value;
  }
  async function screenshot(name) {
    const result = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false, fromSurface: true });
    fs.writeFileSync(path.join(OUT, name), Buffer.from(result.data, 'base64'));
    return name;
  }
  async function tap(x, y) {
    await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, radiusX: 3, radiusY: 3, force: 1, id: 1 }] });
    await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await delay(170);
  }
  async function tapSelector(selector) {
    const point = await evaluate(`(() => {const e=document.querySelector(${JSON.stringify(selector)});if(!e)return null;const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2,visible:r.width>0&&r.height>0&&!e.closest('[hidden]')}})()`);
    if (!point || !point.visible) throw new Error(`Not visible: ${selector}`);
    await tap(point.x, point.y);
  }
  async function tapCellTwice(row, col) {
    const selector = `.cell[data-row="${row}"][data-col="${col}"]`;
    await tapSelector(selector);
    await tapSelector(selector);
    await delay(240);
  }

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 392, height: 854, deviceScaleFactor: 2, mobile: true, screenWidth: 392, screenHeight: 854 });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.removeItem('zoodoku-progress-v1')` });
  await send('Page.navigate', { url: APP_ORIGIN });
  await delay(1800);

  const record = {
    date: '2026-12-06',
    source: {
      officialRules: 'https://play.google.com/store/apps/details?id=com.nebula.zoodoku',
      observedTutorial: 'https://www.youtube.com/watch?v=7kaByCyzFGA&t=35s',
      attribution: 'Third-party gameplay upload; not developer-published footage.',
      frames: '00:35–00:37.2 shows the dimmed solved board, jumping dog and orange Unbelievable ribbon; success copy and the yellow Level 1 button appear during approximately 00:37.2–00:39.5.'
    },
    viewport: { width: 392, height: 854, deviceScaleFactor: 2, mobile: true, touchPoints: 1 },
    input: 'Chrome DevTools Protocol Input.dispatchTouchEvent start/move/end',
    screenshots: [],
    checks: {},
    runtimeErrors: errors
  };

  record.checks.freshTutorial = await evaluate(`(() => ({level:document.querySelector('#levelName').textContent,animals:document.querySelectorAll('.cell.has-animal').length,given:document.querySelectorAll('.cell.given').length,marked:document.querySelectorAll('.cell.marked').length,tip:document.querySelector('#gestureTip').textContent,tipVisible:getComputedStyle(document.querySelector('#gestureTip')).visibility==='visible',target:document.querySelectorAll('.tutorial-target').length,storage:localStorage.getItem('zoodoku-progress-v1')}))()`);
  if (record.checks.freshTutorial.animals !== 0 || record.checks.freshTutorial.given !== 0 || record.checks.freshTutorial.target !== 1) throw new Error('The fresh tutorial should begin with an empty board and one highlighted target.');
  await screenshot('tutorial-empty-first-dog-392x854-dpr2.png');
  record.screenshots.push('tutorial-empty-first-dog-392x854-dpr2.png');

  await tapCellTwice(0, 1);
  record.checks.firstDog = await evaluate(`(() => ({animals:document.querySelectorAll('.cell.has-animal').length,given:document.querySelectorAll('.cell.given').length,tip:document.querySelector('#gestureTip').textContent,tipVisible:getComputedStyle(document.querySelector('#gestureTip')).visibility==='visible',toastVisible:document.querySelector('#toast').classList.contains('show')}))()`);
  if (record.checks.firstDog.animals !== 1 || !record.checks.firstDog.tip.includes('Swipe') || record.checks.firstDog.toastVisible) throw new Error('First dog placement did not advance cleanly to swipe-mark guidance.');
  await screenshot('tutorial-first-dog-392x854-dpr2.png');
  record.screenshots.push('tutorial-first-dog-392x854-dpr2.png');

  const swipePoints = await evaluate(`(() => [
    ...[[1,0],[1,1]].map(([r,c])=>{const e=document.querySelector('.cell[data-row="'+r+'"][data-col="'+c+'"]');const b=e.getBoundingClientRect();return{x:b.x+b.width/2,y:b.y+b.height/2}})
  ])()`);
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...swipePoints[0], radiusX: 3, radiusY: 3, force: 1, id: 1 }] });
  await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ ...swipePoints[1], radiusX: 3, radiusY: 3, force: 1, id: 1 }] });
  await delay(90);
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await delay(300);
  record.checks.spacingReminder = await evaluate(`(() => ({marks:document.querySelectorAll('.cell.marked').length,tip:document.querySelector('#gestureTip').textContent,tipVisible:getComputedStyle(document.querySelector('#gestureTip')).visibility==='visible',toastVisible:document.querySelector('#toast').classList.contains('show'),storage:JSON.parse(localStorage.getItem('zoodoku-progress-v1')||'{}')}))()`);
  if (record.checks.spacingReminder.marks < 2 || !record.checks.spacingReminder.tip.includes('diagonals') || record.checks.spacingReminder.toastVisible) throw new Error('Swipe did not show the diagonal-spacing reminder cleanly.');
  await screenshot('tutorial-space-reminder-392x854-dpr2.png');
  record.screenshots.push('tutorial-space-reminder-392x854-dpr2.png');

  await delay(1900);
  record.checks.tutorialSettled = await evaluate(`(() => ({tipVisible:getComputedStyle(document.querySelector('#gestureTip')).visibility==='visible',animals:document.querySelectorAll('.cell.has-animal').length,marks:document.querySelectorAll('.cell.marked').length,storage:JSON.parse(localStorage.getItem('zoodoku-progress-v1')||'{}')}))()`);
  if (record.checks.tutorialSettled.tipVisible || !record.checks.tutorialSettled.storage.tutorialDone) throw new Error('Tutorial reminder did not dismiss and persist completion.');

  await tapCellTwice(1, 3);
  await tapCellTwice(2, 0);
  await tapCellTwice(3, 2);
  await delay(600);
  record.checks.handoffCelebration = await evaluate(`(() => ({dialog:!document.querySelector('#overlay').hidden,title:document.querySelector('#dialogTitle')?.textContent,ribbon:document.querySelector('.intro-win-dialog .win-ribbon')?.textContent,copyHidden:document.querySelector('#introWinCopy')?.hidden,levelOneButtonHidden:document.querySelector('#startLevelOneButton')?.hidden,animals:document.querySelectorAll('.cell.has-animal').length}))()`);
  if (record.checks.handoffCelebration.ribbon !== 'Unbelievable!' || !record.checks.handoffCelebration.copyHidden || !record.checks.handoffCelebration.levelOneButtonHidden || record.checks.handoffCelebration.animals !== 4) throw new Error('Tutorial win did not begin with the source-like dog-and-ribbon celebration stage.');
  await screenshot('handoff-celebration-open-392x854-dpr2.png');
  record.screenshots.push('handoff-celebration-open-392x854-dpr2.png');
  let copyStage = null;
  for (let attempt = 0; attempt < 60; attempt += 1) {
    copyStage = await evaluate(`(() => ({copyVisible:!document.querySelector('#introWinCopy')?.hidden,buttonHidden:document.querySelector('#startLevelOneButton')?.hidden,copy:document.querySelector('#introWinCopy')?.textContent,elapsedMs:Math.round(performance.now()-Number(document.querySelector('#dialog').dataset.introWinOpenedAt||performance.now())),copyAt:document.querySelector('#dialog').dataset.introWinCopyAt||null,actionAt:document.querySelector('#dialog').dataset.introWinActionAt||null}))()`);
    if (copyStage.copyVisible) break;
    await delay(100);
  }
  record.checks.successCopyStage = copyStage;
  if (!record.checks.successCopyStage.copyVisible || !record.checks.successCopyStage.buttonHidden) throw new Error(`Success copy should appear before the Level 1 action: ${JSON.stringify(record.checks.successCopyStage)}`);
  await screenshot('handoff-success-copy-392x854-dpr2.png');
  record.screenshots.push('handoff-success-copy-392x854-dpr2.png');
  await delay(800);
  record.checks.levelOneActionStage = await evaluate(`(() => {const d=document.querySelector('#dialog');const copyAt=Number(d.dataset.introWinCopyAt);const actionAt=Number(d.dataset.introWinActionAt);return{buttonVisible:!document.querySelector('#startLevelOneButton')?.hidden,button:document.querySelector('#startLevelOneButton')?.textContent,elapsedMs:Math.round(performance.now()-Number(d.dataset.introWinOpenedAt||performance.now())),copyToActionMs:Math.round(actionAt-copyAt)}})()`);
  if (!record.checks.levelOneActionStage.buttonVisible || record.checks.levelOneActionStage.copyToActionMs < 600 || record.checks.levelOneActionStage.copyToActionMs > 1300) throw new Error('Level 1 action did not follow the success copy with the source-like delay.');
  await screenshot('handoff-level-one-action-392x854-dpr2.png');
  record.screenshots.push('handoff-level-one-action-392x854-dpr2.png');
  await tapSelector('#startLevelOneButton');
  record.checks.levelOne = await evaluate(`(() => ({level:document.querySelector('#levelName').textContent,animals:document.querySelectorAll('.cell.has-animal').length,given:document.querySelectorAll('.cell.given').length,hearts:document.querySelectorAll('.heart:not(.lost)').length,tutorial:document.querySelector('#gestureTip').classList.contains('is-visible'),storage:JSON.parse(localStorage.getItem('zoodoku-progress-v1')||'{}')}))()`);
  if (record.checks.levelOne.level !== 'Level 1' || record.checks.levelOne.animals !== 1 || record.checks.levelOne.given !== 1 || record.checks.levelOne.hearts !== 3) throw new Error('Level 1 did not restore the source-observed single given dog and three hearts.');
  await screenshot('level-one-given-dog-392x854-dpr2.png');
  record.screenshots.push('level-one-given-dog-392x854-dpr2.png');

  record.runtimeErrors = errors;
  fs.writeFileSync(path.join(OUT, 'touch-replay.json'), JSON.stringify(record, null, 2) + '\n');
  fs.writeFileSync(path.join(OUT, 'runtime-errors.json'), JSON.stringify(errors, null, 2) + '\n');
  console.log(JSON.stringify(record, null, 2));
  await send('Page.close').catch(() => {});
  socket.close();
}

main().catch((error) => {
  console.error(error.stack || error);
  process.exit(1);
});
