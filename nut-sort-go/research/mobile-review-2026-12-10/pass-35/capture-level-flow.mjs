#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const here = dirname(fileURLToPath(import.meta.url));
const appDir = process.env.NUT_SORT_APP_DIR || resolve(here, '../../../..');
const width = ['294', '360', '392', '506'].includes(process.env.NUT_SORT_WIDTH) ? Number(process.env.NUT_SORT_WIDTH) : 390;
const height = width === 506 ? 900 : width === 392 ? 854 : width === 390 ? 844 : 640;
const requestedLevel = Number(process.env.NUT_SORT_LEVEL);
const level = [1, 3, 4, 7, 8, 11, 24].includes(requestedLevel) ? requestedLevel : 4;
const openingOnly = process.env.NUT_SORT_OPENING_ONLY === '1';
const sublevel = level === 1 && process.env.NUT_SORT_SUBLEVEL === '2' ? 2 : 1;
const offlineMode = process.env.NUT_SORT_OFFLINE === '1';
const dragFirstMove = process.env.NUT_SORT_DRAG === '1';
const roomLoop = process.env.NUT_SORT_ROOM === '1';
const captureSourceFrames = process.env.NUT_SORT_CAPTURE_SOURCE === '1';
const testResultHome = process.env.NUT_SORT_TEST_RESULT_HOME === '1';
const testResultNext = process.env.NUT_SORT_TEST_RESULT_NEXT === '1';
const sourceTimedRoute = process.env.NUT_SORT_SOURCE_TIMED_ROUTE === '1';
const directCapture = process.env.NUT_SORT_DIRECT_CAPTURE === '1';
const captureClearPhase = process.env.NUT_SORT_CAPTURE_CLEAR_PHASE || null;
const clearCapturePhases = ['clear-onset-000ms', 'clear-score-200ms', 'clear-ribbon-400ms', 'clear-expanded-900ms', 'clear-settled-1300ms', 'clear-effects-2100ms'];
if (captureClearPhase && (!sourceTimedRoute || !clearCapturePhases.includes(captureClearPhase))) throw new Error(`Unsupported clear capture phase: ${captureClearPhase}`);
const routeStepDelayMs = Math.min(3000, Math.max(250, Number(process.env.NUT_SORT_STEP_DELAY_MS) || 1500));
const inputVariant = `${dragFirstMove ? '-drag-first' : ''}${roomLoop ? '-room-loop' : ''}`;
const port = 8777;
const url = `http://127.0.0.1:${port}/`;
const passNumber = ['16', '17', '18', '19', '20', '21', '22', '23', '24', '25', '26', '27', '28', '29', '30', '31', '33', '34', '35'].includes(process.env.NUT_SORT_PASS) ? Number(process.env.NUT_SORT_PASS) : level === 8 ? 16 : 15;
const passPrefix = `pass${passNumber}`;
const outputDir = passNumber >= 16 ? resolve(here, `../pass-${passNumber}`) : here;
await mkdir(outputDir, { recursive: true });
const profile = `/tmp/nut-sort-pass${passNumber}-level${level}-mobile-${width}-${offlineMode ? 'offline' : 'online'}-profile`;
const screenshotName = `${passPrefix}-level${level}-${width}x${height}-${offlineMode ? 'offline' : 'online'}${inputVariant}.png`;
const reportName = `${passPrefix}-level${level}-${width}x${height}-${offlineMode ? 'offline' : 'online'}${inputVariant}.json`;
const moves = [[3,4],[3,4],[0,5],[0,5],[0,5],[0,4],[1,0],[1,0],[1,4],[1,0],[2,1],[2,1],[3,1],[3,0],[2,1],[2,5]];
const routeFixtures = {
  1: [{ from: 1, to: 2 }, { from: 0, to: 2 }, { from: 0, to: 1 }, { from: 0, to: 2 }, { from: 0, to: 2 }],
  3: [{ from: 2, to: 3 }, { from: 2, to: 3 }, { from: 2, to: 3 }, { from: 0, to: 2 }, { from: 0, to: 2 }, { from: 0, to: 2 }, { from: 1, to: 0 }, { from: 1, to: 0 }, { from: 1, to: 0 }, { from: 1, to: 3 }],
};
const preset = {
  level, sublevel, screws: level === 1 && sublevel === 2 ? 4 : 0, runScrews: 0, runSolvedCount: 0,
  buildStage: 0, roomBuildPrompt: false, tutorialSeen: !sourceTimedRoute,
  musicEnabled: true, effectsEnabled: true, vibrationEnabled: false,
  pendingWin: false, pendingReward: 0, run: null,
};
const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const constrainedProcessMode = process.env.NUT_SORT_SINGLE_PROCESS === '1';
await rm(profile, { recursive: true, force: true });
await mkdir(profile, { recursive: true });
const server = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: join(appDir, 'nut-sort-go'), stdio: 'ignore' });
const chrome = spawn(chromePath, [
  '--headless=new', '--no-first-run', '--no-default-browser-check',
  '--remote-debugging-port=0', `--user-data-dir=${profile}`,
  '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
  ...(constrainedProcessMode ? ['--single-process', '--no-zygote'] : []),
  '--disable-background-networking', '--disable-component-update', '--disable-gpu',
], { stdio: 'ignore' });

let socket;
let nextId = 1;
const pending = new Map();
let captureWinDelayOverrideMs = null;
let captureClearDelayOverrideMs = null;
const errors = [];
const browserContextExceptions = [];
const sleep = (ms) => new Promise((resolvePromise) => setTimeout(resolvePromise, ms));

async function waitFor(fn, label, timeoutMs = 10000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const value = await fn();
    if (value) return value;
    await sleep(80);
  }
  throw new Error(`Timed out waiting for ${label}`);
}

async function send(method, params = {}) {
  const id = nextId++;
  const resultPromise = new Promise((resolvePromise, reject) => {
    pending.set(id, { resolve: resolvePromise, reject });
    setTimeout(() => {
      if (pending.has(id)) { pending.delete(id); reject(new Error(`CDP timeout: ${method}`)); }
    }, 15000).unref();
  });
  socket.send(JSON.stringify({ id, method, params }));
  const response = await resultPromise;
  if (response.error) throw new Error(response.error.message);
  return response.result;
}

async function evaluate(expression) {
  const response = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.text || 'Runtime.evaluate failed');
  return response.result?.value;
}

async function touch(type, x, y) {
  const touchPoints = type === 'touchEnd' ? [] : [{ x, y, id: 1, radiusX: 1, radiusY: 1, force: 1 }];
  return send('Input.dispatchTouchEvent', { type, touchPoints });
}

async function tap(x, y, settleMs = 75) {
  await Promise.all([touch('touchStart', x, y), touch('touchEnd', x, y)]);
  await sleep(settleMs);
}

async function drag(fromX, fromY, toX, toY, settleMs = 100) {
  await touch('touchStart', fromX, fromY);
  await sleep(45);
  await touch('touchMove', toX, toY);
  await sleep(45);
  await touch('touchEnd', toX, toY);
  await sleep(settleMs);
}

const frameCaptures = [];
const triggeredCaptureJobs = [];
let latestScreencastFrame = null;
let screencastFrameCount = 0;
let screencastStarted = false;
let screencastFrames = [];
let requestedScreencastCaptures = [];
async function captureFrame(phase) {
  const shot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: false });
  const screenshot = Buffer.from(shot.data, 'base64');
  const file = `${passPrefix}-level${level}-${width}x${height}-${offlineMode ? 'offline' : 'online'}-frame-${phase}.png`;
  await writeFile(join(outputDir, file), screenshot);
  const sinceClearMs = sourceTimedRoute ? await evaluate(`window.__clearStartMs==null?null:+(performance.now()-window.__clearStartMs).toFixed(1)`) : null;
  const capture = { phase, file, sha256: createHash('sha256').update(screenshot).digest('hex'), ...(sourceTimedRoute ? { sinceClearMs } : {}) };
  frameCaptures.push(capture);
  return capture;
}

async function captureTriggeredFrame({ phase, requestedAtMs, requestedAtWallMs }, freshScreenshot = false) {
  const frame = freshScreenshot ? null : latestScreencastFrame;
  const shot = frame ? null : await send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: false });
  const screenshot = frame?.data || Buffer.from(shot.data, 'base64');
  const file = `${passPrefix}-level${level}-${width}x${height}-${offlineMode ? 'offline' : 'online'}-frame-${phase}.png`;
  await writeFile(join(outputDir, file), screenshot);
  const capturedAt = sourceTimedRoute && requestedAtMs !== null ? await evaluate(`({ms:+(performance.now()-window.__clearStartMs).toFixed(1),wall:performance.timeOrigin+performance.now()})`) : null;
  frameCaptures.push({
    phase,
    file,
    sha256: createHash('sha256').update(screenshot).digest('hex'),
    requestedAtMs,
    ...(sourceTimedRoute ? { requestedAtWallMs, ...(capturedAt ? { capturedAtMs: capturedAt.ms, frameOffsetMs: Number((capturedAt.ms - requestedAtMs).toFixed(2)) } : {}), captureMethod: frame ? 'Page.startScreencast' : 'Page.captureScreenshot', screencastFrameNumber: frame?.frameNumber ?? null, screencastTimestamp: frame?.metadata?.timestamp ?? null, screencastReceivedAtMs: frame?.receivedAtMs ?? null } : {}),
  });
}

async function persistScreencastCaptures() {
  for (const target of requestedScreencastCaptures) {
    const targetTimestamp = target.requestedAtWallMs / 1000;
    const frame = screencastFrames.reduce((best, candidate) => {
      if (!best) return candidate;
      return Math.abs(candidate.metadata.timestamp - targetTimestamp) < Math.abs(best.metadata.timestamp - targetTimestamp) ? candidate : best;
    }, null);
    if (!frame) throw new Error(`No screencast frame was captured for ${target.phase}`);
    const file = `${passPrefix}-level${level}-${width}x${height}-${offlineMode ? 'offline' : 'online'}-frame-${target.phase}.png`;
    await writeFile(join(outputDir, file), frame.data);
    frameCaptures.push({
      phase: target.phase,
      file,
      sha256: createHash('sha256').update(frame.data).digest('hex'),
      requestedAtMs: target.requestedAtMs,
      requestedAtWallMs: target.requestedAtWallMs,
      captureMethod: 'Page.startScreencast',
      screencastFrameNumber: frame.frameNumber,
      screencastTimestamp: frame.metadata.timestamp,
      frameOffsetMs: Number(((frame.metadata.timestamp * 1000 - target.requestedAtWallMs)).toFixed(2)),
      screencastReceivedAtMs: frame.receivedAtMs,
    });
  }
}

try {
  await waitFor(async () => { try { return (await fetch(url)).ok; } catch { return false; } }, 'local server');
  const activePortFile = join(profile, 'DevToolsActivePort');
  const portLines = await waitFor(async () => {
    try { return (await readFile(activePortFile, 'utf8')).trim().split('\n'); } catch { return null; }
  }, 'Chrome DevTools endpoint');
  const targets = await waitFor(async () => {
    try { return await (await fetch(`http://127.0.0.1:${portLines[0]}/json/list`)).json(); } catch { return null; }
  }, 'Chrome page');
  const page = targets.find((target) => target.type === 'page');
  if (!page) throw new Error('Chrome has no page target');
  socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolvePromise, reject) => {
    socket.addEventListener('open', resolvePromise, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.exceptionThrown') {
      const detail = message.params.exceptionDetails || {};
      const entry = { text: detail.text, exception: detail.exception?.description, line: detail.lineNumber, url: detail.url };
      if (detail.url?.startsWith('chrome-error://')) browserContextExceptions.push(entry);
      else errors.push(entry);
    }
    if (message.method === 'Runtime.bindingCalled' && message.params.name === '__nutSortClearCapture') {
      try {
        const capture = JSON.parse(message.params.payload);
        if (screencastStarted && capture.phase !== 'opening') triggeredCaptureJobs.push(captureTriggeredFrame(capture, true));
        else triggeredCaptureJobs.push(captureTriggeredFrame(capture));
      }
      catch (error) { errors.push({ type: 'capture-trigger', message: error.message }); }
    }
    if (message.method === 'Page.screencastFrame') {
      screencastFrameCount += 1;
      latestScreencastFrame = {
        data: Buffer.from(message.params.data, 'base64'),
        frameNumber: screencastFrameCount,
        metadata: message.params.metadata || {},
        receivedAtMs: Date.now(),
      };
      screencastFrames.push(latestScreencastFrame);
      void send('Page.screencastFrameAck', { sessionId: message.params.sessionId }).catch((error) => errors.push({ type: 'screencast-ack', message: error.message }));
    }
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
      errors.push({ type: 'console.error', message: message.params.args?.map((item) => item.value || item.description || '').join(' ') });
    }
    if (message.id && pending.has(message.id)) {
      const slot = pending.get(message.id);
      pending.delete(message.id);
      slot.resolve(message);
    }
  });

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Runtime.addBinding', { name: '__nutSortClearCapture' });
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: true, screenWidth: width, screenHeight: height });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('nut-sort-go-progress-v1', ${JSON.stringify(JSON.stringify(preset))});` });
  await send('Page.navigate', { url });
  await send('Page.bringToFront');
  await waitFor(async () => evaluate(`document.readyState === 'complete' && !!document.querySelector('#playButton')`), 'initial app load');
  const controller = offlineMode
    ? await waitFor(async () => evaluate('navigator.serviceWorker.controller?.scriptURL || null'), 'service worker control')
    : await waitFor(async () => evaluate('navigator.serviceWorker.controller?.scriptURL || null'), 'service worker control');
  const cacheState = await evaluate(`(async()=>({keys:await caches.keys(),css:!!await caches.match(new URL('./styles.css',location.href).href),game:!!await caches.match(new URL('./game.js',location.href).href),cacheVersion:(await caches.keys()).find(key=>key.startsWith('nut-sort-go-'))||null,assets:await Promise.all(['bolt-hardware.png','bolt-tip.png','nut-mask.svg','progress-token.png','nut-red.png','nut-yellow.png','nut-green.png','nut-cyan.png','tool-undo.png','tool-hint.png','tool-add-bolt.png','reward-wheel.png','result-wordmark-wallet12.png','result-wordmark-wallet28.png'].map(async name=>({name,ok:!!await caches.match(new URL('./assets/nut-sort/'+name,location.href).href)}))) }))()`);
  let offlineReload = null;
  if (offlineMode) {
    await send('Network.enable');
    await send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0, connectionType: 'none' });
    await send('Page.reload', { ignoreCache: true });
    await waitFor(async () => evaluate(`document.readyState === 'complete' && !!document.querySelector('#playButton') && !!navigator.serviceWorker.controller`), 'offline reload');
    offlineReload = await evaluate(`({href:location.href,css:[...document.styleSheets].some(sheet=>sheet.href?.endsWith('/styles.css')),gameScript:!!document.querySelector('script[src$="game.js"]'),controller:navigator.serviceWorker.controller?.scriptURL})`);
  }

  const startRect = await evaluate(`(()=>{const r=document.querySelector('#playButton').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);
  await tap(startRect.x, startRect.y);
  const expectedBolts = level === 1 ? 3 : level === 3 ? 5 : [7, 8, 11, 24].includes(level) ? 8 : 6;
  await waitFor(async () => evaluate(`!document.querySelector('#gameScreen').hidden && document.querySelectorAll('#boltField .bolt').length===${expectedBolts}`), `Level ${level} board`);
  const boardOpeningMs = await evaluate('performance.now()');
  const opening = await evaluate(`(()=>{
    const tip=document.querySelector('#moveCallout'),style=getComputedStyle(tip),r=tip.getBoundingClientRect();
    const hand=document.querySelector('#tutorialHand'),handStyle=getComputedStyle(hand),handRect=hand.getBoundingClientRect();
    return {
      title:document.querySelector('#levelTitle').textContent,
      viewport:[innerWidth,innerHeight,devicePixelRatio],
      bolts:[...document.querySelectorAll('#boltField .bolt')].map((b,i)=>{
        const r=b.getBoundingClientRect();
        return{i,x:+(r.x+r.width/2).toFixed(2),y:+(r.y+r.height/2).toFixed(2),count:b.querySelectorAll('.nut').length,colors:[...b.querySelectorAll('.nut')].map(n=>[...n.classList].find(name=>name.startsWith('color-'))?.slice(6)||null)}
      }),
      tutorialGuide:{
        message:tip.innerText.trim(),visible:tip.classList.contains('is-visible')&&Number(style.opacity)>0.5,
        handVisible:!hand.hidden&&handStyle.display!=='none'&&Number(handStyle.opacity)>0.5,
        handHidden:hand.hidden,handDisplay:handStyle.display,handOpacity:handStyle.opacity,
        handRect:[+handRect.x.toFixed(1),+handRect.y.toFixed(1),+handRect.width.toFixed(1),+handRect.height.toFixed(1)],
        rect:[+r.x.toFixed(1),+r.y.toFixed(1),+r.width.toFixed(1),+r.height.toFixed(1)]
      },
      overflow:{document:document.documentElement.scrollWidth,body:document.body.scrollWidth}
    }
  })()`);
  if (captureSourceFrames && sourceTimedRoute) {
    await evaluate(`window.__nutSortClearCapture(JSON.stringify({phase:'opening',requestedAtMs:null}))`);
    await waitFor(async () => triggeredCaptureJobs.length > 0, 'opening screenshot capture dispatch');
    await Promise.all(triggeredCaptureJobs.splice(0));
  }
  else if (captureSourceFrames && !openingOnly) await captureFrame('opening');
  if (openingOnly) {
    const shot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: false });
    const screenshot = Buffer.from(shot.data, 'base64');
    const openingFile = `${passPrefix}-level${level}-${width}x${height}-opening-only.png`;
    await writeFile(join(outputDir, openingFile), screenshot);
    let touchCheck = null;
    if (process.env.NUT_SORT_TOUCH_CHECK === '1') {
      const before = await evaluate(`([...document.querySelectorAll('#boltField .bolt')].map((bolt)=>bolt.querySelectorAll('.nut').length))`);
      const points = await evaluate(`(()=>{const bolts=[...document.querySelectorAll('#boltField .bolt')],from=0,to=bolts.findIndex((bolt)=>!bolt.querySelector('.nut'));return{from,to,coords:[from,to].map((i)=>{const r=bolts[i].getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})}})()`);
      await tap(points.coords[0].x, points.coords[0].y);
      await tap(points.coords[1].x, points.coords[1].y);
      const after = await evaluate(`([...document.querySelectorAll('#boltField .bolt')].map((bolt)=>bolt.querySelectorAll('.nut').length))`);
      touchCheck = { action: `tap top nut from bolt ${points.from + 1} onto empty bolt ${points.to + 1}`, before, after, passed: before[points.from] === 4 && before[points.to] === 0 && after[points.from] === 3 && after[points.to] === 1 };
    }
    const report = {
      date: new Date().toISOString(), browser: 'Chrome headless touch emulation; not a physical handset',
      viewportCssPx: [width, height], level, opening, noOverflow: opening.overflow.document <= width && opening.overflow.body <= width,
      offlineMode, serviceWorkerController: controller, cacheState, offlineReload,
      screenshot: { file: openingFile, sha256: createHash('sha256').update(screenshot).digest('hex') },
      frameCaptures, touchCheck,
    };
    await writeFile(join(outputDir, `${passPrefix}-level${level}-${width}x${height}-opening-only.json`), JSON.stringify(report, null, 2) + '\n');
    console.log(JSON.stringify(report, null, 2));
    if (touchCheck && !touchCheck.passed) throw new Error('Mobile tap route did not move one nut to the empty bolt');
  } else {
  if (captureSourceFrames && sourceTimedRoute && !directCapture) {
    await send('Page.startScreencast', { format: 'png', everyNthFrame: 1, maxWidth: width, maxHeight: height });
    screencastStarted = true;
  }
  const checkpoints = [];
  const storedSolutionPath = level === 4 ? null : await evaluate(`(()=>{try{return JSON.parse(localStorage.getItem('nut-sort-go-progress-v1')||'{}').run?.solutionPath||null}catch{return null}})()`);
  const routeMoves = level === 4 ? moves.map(([from,to])=>({from,to})) : (routeFixtures[level] || storedSolutionPath || []);
  const routeSource = level === 4 || routeFixtures[level] ? 'source-backed-route-fixture' : 'saved-run';
  const routeMoveCount = routeMoves.length;
  let finalMoveElapsedMs = null;
  let finalTutorialCheckpoint = null;
  if (captureSourceFrames && sourceTimedRoute) await evaluate(`(()=>{window.__clearStartMs=null;window.__clearCaptureCount=0;window.__clearTimingSamples=[];const effect=document.querySelector('#clearEffect');new MutationObserver(()=>{if(effect.hidden||window.__clearStartMs!==null)return;window.__clearStartMs=performance.now();window.__clearStartWallMs=performance.timeOrigin+window.__clearStartMs;const phases=[[0,'clear-onset-000ms'],[200,'clear-score-200ms'],[400,'clear-ribbon-400ms'],[900,'clear-expanded-900ms'],[1300,'clear-settled-1300ms'],[2100,'clear-effects-2100ms']];const phaseOffsets=Object.fromEntries(phases.map(([offset,phase])=>[phase,offset])),capturePhaseFilter=${JSON.stringify(captureClearPhase)};for(const[offset,phase]of phases)if(!capturePhaseFilter||phase===capturePhaseFilter)setTimeout(()=>{const requestedAtMs=+(performance.now()-window.__clearStartMs).toFixed(1);window.__nutSortClearCapture(JSON.stringify({phase,requestedAtMs,requestedAtWallMs:window.__clearStartWallMs+requestedAtMs}));window.__clearCaptureCount++},offset);for(const offset of [0,100,200,400,900,1300,2100].filter(value=>!capturePhaseFilter||value<phaseOffsets[capturePhaseFilter]))setTimeout(()=>{const banner=document.querySelector('.clear-banner'),rect=banner.getBoundingClientRect(),rays=document.querySelector('.clear-rays'),animation=rays.getAnimations()[0],nut=document.querySelector('.clear-reward-nut'),nutStyle=getComputedStyle(nut),nutRect=nut.getBoundingClientRect(),nutAnimation=nut.getAnimations()[0],pop=document.querySelector('.clear-banner-pop'),popStyle=getComputedStyle(pop),popAnimation=pop.getAnimations()[0],label=document.querySelector('.clear-banner-label'),labelStyle=getComputedStyle(label),labelAnimation=label.getAnimations()[0];window.__clearTimingSamples.push({popOpacity:popStyle.opacity,popAnimationName:popStyle.animationName,popAnimationTime:popAnimation?.currentTime??null,popAnimationDuration:popStyle.animationDuration,popAnimationDelay:popStyle.animationDelay,labelOpacity:labelStyle.opacity,labelAnimationName:labelStyle.animationName,labelAnimationTime:labelAnimation?.currentTime??null,labelAnimationDuration:labelStyle.animationDuration,labelAnimationDelay:labelStyle.animationDelay,nutOpacity:nutStyle.opacity,nutTransform:nutStyle.transform,nutRect:[+nutRect.x.toFixed(1),+nutRect.y.toFixed(1),+nutRect.width.toFixed(1),+nutRect.height.toFixed(1)],nutAnimationTime:nutAnimation?.currentTime??null,offsetMs:offset,elapsedMs:+(performance.now()-window.__clearStartMs).toFixed(1),progress:document.querySelector('#progressCount').textContent,bannerOpacity:getComputedStyle(banner).opacity,bannerWidth:+rect.width.toFixed(1),rayOpacity:getComputedStyle(rays).opacity,rayAnimationName:getComputedStyle(rays).animationName,rayAnimationTime:animation?.currentTime??null,rayAnimationState:animation?.playState??null})},offset)}).observe(effect,{attributes:true,attributeFilter:['hidden']})})()`);
  for (let index = 0; index < routeMoveCount; index += 1) {
    const move = routeMoves[index] || null;
    if (!move) break;
    const { from, to } = move;
    if (captureSourceFrames && [1, 3].includes(level) && index === routeMoveCount - 1) {
      captureWinDelayOverrideMs = sourceTimedRoute ? null : 3000;
      captureClearDelayOverrideMs = null;
      if (!sourceTimedRoute) await evaluate(`(()=>{const original=window.setTimeout.bind(window);window.setTimeout=(callback,delay,...args)=>original(callback,delay===2500?${captureWinDelayOverrideMs}:delay,...args)})()`);
    }
    const centers = await evaluate(`(()=>[${from},${to}].map(i=>{const r=document.querySelectorAll('#boltField .bolt')[i].getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}}))()`);
    if (index === 0 && dragFirstMove) await drag(centers[0].x, centers[0].y, centers[1].x, centers[1].y);
    else {
      await tap(centers[0].x, centers[0].y, 55);
      await tap(centers[1].x, centers[1].y, 65);
    }
    if (sourceTimedRoute && index === routeMoveCount - 1) {
      finalMoveElapsedMs = await evaluate(`performance.now()-${boardOpeningMs}`);
      finalTutorialCheckpoint = await evaluate(`(()=>{const tip=document.querySelector('#moveCallout'),style=getComputedStyle(tip),hand=document.querySelector('#tutorialHand');return{visible:tip.classList.contains('is-visible')&&Number(style.opacity)>.5,text:tip.innerText.trim(),handVisible:!hand.hidden&&getComputedStyle(hand).display!=='none'&&Number(getComputedStyle(hand).opacity)>.5}})()`);
    }
    checkpoints.push(await evaluate(`({move:${index+1},progress:document.querySelector('#progressCount').textContent,counts:[...document.querySelectorAll('#boltField .bolt')].map(b=>b.querySelectorAll('.nut').length)})`));
    if (captureSourceFrames && !sourceTimedRoute) {
      if (index === routeMoveCount - 1) await captureFrame('move-final-pre-clear');
      else await captureFrame(`move-${String(index + 1).padStart(2, '0')}`);
    }
    if (sourceTimedRoute && index < routeMoveCount - 1) await sleep(routeStepDelayMs);
  }
  await waitFor(async () => evaluate(`!document.querySelector('#clearEffect').hidden`), 'clear animation');
  if (!sourceTimedRoute && [1, 3].includes(level)) {
    await waitFor(async () => evaluate(`document.querySelector('#progressCount').textContent==='12'`), 'early clear reward score');
  }
  let clearScreenshot = null;
  if (level === 8 || (captureSourceFrames && !sourceTimedRoute)) {
    const clearShot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: false });
    const clearImage = Buffer.from(clearShot.data, 'base64');
    const clearFile = `${passPrefix}-level${level}-${width}x${height}-${offlineMode ? 'offline' : 'online'}-clear.png`;
    await writeFile(join(outputDir, clearFile), clearImage);
    clearScreenshot = { file: clearFile, sha256: createHash('sha256').update(clearImage).digest('hex') };
    if (captureSourceFrames) frameCaptures.push({ phase: 'clear', ...clearScreenshot });
  }
  // Keep the page's animation timeline advancing while CDP captures frames.
  await evaluate(`(()=>{const loop=()=>{if(!document.querySelector('#winModal').hidden)return;requestAnimationFrame(loop)};requestAnimationFrame(loop)})()`);
  // Let Chromium commit the newly unhidden celebration layer before reading
  // its animation state or choosing compositor frames.
  await evaluate('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))');
  if (captureSourceFrames && sourceTimedRoute) await waitFor(async () => evaluate(`window.__clearStartMs!==null&&performance.now()>=window.__clearStartMs+900`), 'clear +900 ms state', 5000);
  const clearState = await evaluate(`(()=>{const banner=document.querySelector('.clear-banner'),style=getComputedStyle(banner),animation=banner.getAnimations()[0],rect=banner.getBoundingClientRect(),bolts=[...document.querySelectorAll('#boltField .bolt')];return{progress:document.querySelector('#progressCount').textContent,banner:banner.textContent,bannerStyle:banner.classList.contains('is-level-eight'),earlyBannerStyle:banner.classList.contains('is-early-level'),bannerVisual:{opacity:style.opacity,display:style.display,transform:style.transform,animationName:style.animationName,animationDuration:style.animationDuration,animationCurrentTime:animation?.currentTime??null,animationPlayState:animation?.playState??null,rect:[+rect.x.toFixed(1),+rect.y.toFixed(1),+rect.width.toFixed(1),+rect.height.toFixed(1)]},clearHidden:document.querySelector('#clearEffect').hidden,winModalHidden:document.querySelector('#winModal').hidden,clearStartMs:window.__clearStartMs??null,toastVisible:document.querySelector('#moveCallout').classList.contains('is-visible'),toastText:document.querySelector('#moveCallout').textContent,colors:bolts.map(b=>{const n=b.querySelector('.nut');return n?[...n.classList].find(name=>name.startsWith('color-'))?.slice(6)||null:null}),completed:bolts.filter(b=>b.classList.contains('is-complete')).length,bolts:bolts.length}})()`);
  if (captureSourceFrames && !sourceTimedRoute) {
    const phases = [[0,'clear-onset-000ms'],[200,'clear-score-200ms'],[400,'clear-ribbon-400ms'],[900,'clear-expanded-900ms'],[1300,'clear-settled-1300ms'],[2100,'clear-effects-2100ms']];
    for (const [offset, phase] of phases) {
      if (offset > 0 && sourceTimedRoute) await waitFor(async () => evaluate(`window.__clearStartMs!==null&&performance.now()>=window.__clearStartMs+${offset}`), `clear +${offset} ms`, 5000);
      else if (offset > 0) await sleep(offset === 200 ? 200 : offset === 400 ? 200 : offset === 800 ? 400 : offset === 900 ? 100 : offset === 1300 ? 400 : 800);
      await captureFrame(phase);
    }
  }
  await waitFor(async () => evaluate(`!document.querySelector('#winModal').hidden`), 'result screen', 5000);
  if (captureSourceFrames && sourceTimedRoute && screencastStarted) {
    await send('Page.stopScreencast');
    screencastStarted = false;
    await Promise.all(triggeredCaptureJobs);
    await persistScreencastCaptures();
  }
  const resultWalletAtReveal = await evaluate(`(()=>{const pointer=document.querySelector('.win-pointer'),style=getComputedStyle(pointer),capture=document.querySelector('#sourceResultCapture'),captureStyle=getComputedStyle(capture),pointerOpacity=Number(style.opacity),walletStyle=getComputedStyle(document.querySelector('#winModal .win-wallet')),wordmarkStyle=getComputedStyle(document.querySelector('#winModal h1')),rewardRect=document.querySelector('#winModal .screw-reward').getBoundingClientRect(),actionsRect=document.querySelector('#winModal .win-actions').getBoundingClientRect(),sourceFrame=captureStyle.backgroundImage.match(/source-frames\\/([^"\\)]+)/)?.[1]||null;return{wallet:document.querySelector('#winWalletValue').textContent,walletVisible:walletStyle.display!=='none'&&walletStyle.visibility!=='hidden'&&Number(walletStyle.opacity)>0,wordmarkVisible:wordmarkStyle.display!=='none'&&wordmarkStyle.visibility!=='hidden',rewardRect:[+rewardRect.x.toFixed(1),+rewardRect.y.toFixed(1),+rewardRect.width.toFixed(1),+rewardRect.height.toFixed(1)],actionsRect:[+actionsRect.x.toFixed(1),+actionsRect.y.toFixed(1),+actionsRect.width.toFixed(1),+actionsRect.height.toFixed(1)],reward:document.querySelector('#rewardValue').textContent,progress:document.querySelector('#progressCount').textContent,settled:document.querySelector('#winModal').classList.contains('reward-settled'),earlyResultStyle:document.querySelector('#winModal').classList.contains('early-result'),lateResultStyle:document.querySelector('#winModal').classList.contains('late-result'),firstRoomResultStyle:document.querySelector('#winModal').classList.contains('first-room-result'),levelThreeStyle:document.querySelector('#winModal').classList.contains('level-three-result'),sourceFrame,pointerOpacity,pointerVisible:style.display!=='none'&&pointerOpacity>0.5||sourceFrame==='l12-result-home-tutorial-21.0.png'}})()`);
  if (captureSourceFrames) await captureFrame('result-reveal');
  await sleep(400);
  const resultPointerAfter400ms = await evaluate(`(()=>{const pointer=document.querySelector('.win-pointer'),style=getComputedStyle(pointer),captureStyle=getComputedStyle(document.querySelector('#sourceResultCapture')),opacity=Number(style.opacity),sourceFrame=captureStyle.backgroundImage.match(/source-frames\\/([^"\\)]+)/)?.[1]||null,hit=(selector)=>{const el=document.querySelector(selector),r=el.getBoundingClientRect(),top=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return{target:top?.closest(selector)?.id||null,active:Boolean(top?.closest(selector))}};return{opacity,sourceFrame,visible:style.display!=='none'&&opacity>0.5||sourceFrame==='l12-result-home-tutorial-21.0.png',homeHit:hit('#winHomeButton'),nextHit:hit('#nextButton')}})()`);
  if (captureSourceFrames && (level === 3 || (level === 1 && sublevel === 2))) await captureFrame('result-home-tutorial');
  if (captureSourceFrames && sourceTimedRoute) {
    await Promise.all(triggeredCaptureJobs);
    const onset = frameCaptures.find((capture) => capture.phase === 'clear-onset-000ms');
    if (onset) clearScreenshot = { file: onset.file, sha256: onset.sha256 };
  }
  const clearTimingSamples = captureSourceFrames && sourceTimedRoute ? await evaluate('window.__clearTimingSamples||[]') : [];
  await sleep(1300);
  const resultWalletAfter1700ms = await evaluate(`(()=>{const wallet=document.querySelector('#winModal .win-wallet'),style=getComputedStyle(wallet);return{wallet:document.querySelector('#winWalletValue').textContent,walletVisible:style.display!=='none'&&style.visibility!=='hidden'&&Number(style.opacity)>0,reward:document.querySelector('#rewardValue').textContent,settled:document.querySelector('#winModal').classList.contains('reward-settled')}})()`);
  const shot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: false });
  const screenshot = Buffer.from(shot.data, 'base64');
  await writeFile(join(outputDir, screenshotName), screenshot);
  let resultActionEvidence = null;
  if (testResultHome || testResultNext) {
    const actionSelector = testResultHome ? '#winHomeButton' : '#nextButton';
    const action = await evaluate(`(()=>{const r=document.querySelector('${actionSelector}').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);
    await tap(action.x,action.y);
    if (testResultHome) {
      await waitFor(async () => evaluate(`!document.querySelector('#homeScreen').hidden && document.querySelector('#gameScreen').hidden && document.querySelector('#winModal').hidden`), 'result Home transition');
    } else {
      const expectedGameLevel = level === 1 ? 3 : level + 1;
      await waitFor(async () => evaluate(`document.querySelector('#homeScreen').hidden && !document.querySelector('#gameScreen').hidden && document.querySelector('#winModal').hidden && document.querySelector('#levelTitle').textContent==='LEVEL ${expectedGameLevel}'`), 'result NEXT transition');
    }
    resultActionEvidence = { action: testResultHome ? 'home' : 'next', ...await evaluate(`({level:${testResultHome ? "document.querySelector('#homeLevel').textContent" : "document.querySelector('#levelTitle').textContent"},buildPrompt:!document.querySelector('#homeScreen').hidden&&!document.querySelector('#buildButton').hidden,modalHidden:document.querySelector('#winModal').hidden,homeVisible:!document.querySelector('#homeScreen').hidden,gameVisible:!document.querySelector('#gameScreen').hidden})`) };
    const actionScreenshotFile = `${passPrefix}-level${level}-${width}x${height}-online-result-${testResultHome ? 'home' : 'next'}.png`;
    const actionShot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: false });
    const actionScreenshot = Buffer.from(actionShot.data, 'base64');
    await writeFile(join(outputDir, actionScreenshotFile), actionScreenshot);
    resultActionEvidence.screenshot = { file: actionScreenshotFile, sha256: createHash('sha256').update(actionScreenshot).digest('hex') };
  }
  let roomLoopEvidence = null;
  if (roomLoop) {
    const next = await evaluate(`(()=>{const r=document.querySelector('#winHomeButton').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);
    await tap(next.x,next.y);
    await waitFor(async () => evaluate(`!document.querySelector('#homeScreen').hidden && document.querySelector('#gameScreen').hidden && !document.querySelector('#buildButton').hidden`), 'room build prompt');
    const roomBefore = await evaluate(`({level:document.querySelector('#homeLevel').textContent,wallet:document.querySelector('#homeScrews').textContent,stage:document.querySelector('#roomDiorama').dataset.stage,buildLabel:document.querySelector('#buildLabel').textContent,cost:document.querySelector('#buildCost').textContent,viewport:[innerWidth,innerHeight]})`);
    const buildPoint = await evaluate(`(()=>{const r=document.querySelector('#buildButton').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);
    await touch('touchStart',buildPoint.x,buildPoint.y);
    await sleep(2700);
    await touch('touchEnd',buildPoint.x,buildPoint.y);
    await sleep(120);
    const roomAfter = await evaluate(`({wallet:document.querySelector('#homeScrews').textContent,stage:document.querySelector('#roomDiorama').dataset.stage,buildButtonHidden:document.querySelector('#buildButton').hidden,playButtonVisible:!document.querySelector('#playButton').hidden})`);
    const roomShot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: false });
    const roomScreenshot = Buffer.from(roomShot.data, 'base64');
    const roomScreenshotFile = `${passPrefix}-level${level}-${width}x${height}-${offlineMode ? 'offline' : 'online'}${inputVariant}-room-built.png`;
    await writeFile(join(outputDir, roomScreenshotFile), roomScreenshot);
    const roomStartWallet = level === 1 ? '12' : '28';
    const roomEndWallet = level === 1 ? '0' : '16';
    roomLoopEvidence = { roomBefore, roomAfter, complete: roomBefore.wallet === roomStartWallet && roomBefore.stage === '0' && roomAfter.wallet === roomEndWallet && roomAfter.stage === '3' && roomAfter.buildButtonHidden, screenshot: { file: roomScreenshotFile, sha256: createHash('sha256').update(roomScreenshot).digest('hex') } };
  }
  const finalBoard = checkpoints.at(-1);
  const clearStartScore = clearTimingSamples.find(({ offsetMs }) => offsetMs === 0)?.progress ?? null;
  const clearDelayedScore = clearTimingSamples.find(({ offsetMs }) => offsetMs === 200)?.progress ?? null;
  const clearScorePacing = clearStartScore === '8' && clearDelayedScore === '12';
  const routeComplete = level === 4
    ? finalBoard.counts.join(',') === '4,4,0,0,4,4' && resultWalletAtReveal.walletVisible && resultWalletAtReveal.reward === 'x16' && resultWalletAfter1700ms.wallet === '28'
    : level === 24
      ? finalBoard.counts.length === 8 && finalBoard.counts.filter((count) => count === 4).length === 6 && finalBoard.counts.filter((count) => count === 0).length === 2 && clearState.completed === 6 && clearState.bolts === 8 && clearState.progress === '24' && resultWalletAtReveal.lateResultStyle && !resultWalletAtReveal.walletVisible && !resultWalletAtReveal.wordmarkVisible && !resultWalletAtReveal.pointerVisible && resultWalletAtReveal.reward === 'x24'
    : level === 7
      ? finalBoard.counts.length === 8 && finalBoard.counts.filter((count) => count === 4).length === 6 && finalBoard.counts.filter((count) => count === 0).length === 2 && clearState.completed === 6 && clearState.bolts === 8 && clearState.progress === '24'
    : level === 8
      ? finalBoard.counts.join(',') === '4,0,4,0,4,4,4,4' && clearState.progress === '24' && clearState.banner === 'AWESOME' && clearState.bannerStyle && clearState.colors.join(',') === 'purple,,red,,pink,cyan,green,yellow' && clearState.completed === 6 && clearState.bolts === 8
      : level === 1
        ? opening.bolts.map(({ colors }) => colors.join('/')).join('|') === 'red/red/yellow/red|yellow/yellow/yellow/red|' && finalBoard.counts.join(',') === '0,4,4' && clearState.progress === '12' && clearState.banner === 'WELL DONE' && clearState.earlyBannerStyle && !clearState.toastVisible && clearState.completed === 2 && clearState.bolts === 3 && (!sourceTimedRoute || opening.tutorialGuide.visible && opening.tutorialGuide.message === 'A nut can only go on top of\na nut of the same color' && finalTutorialCheckpoint && !finalTutorialCheckpoint.handVisible && finalMoveElapsedMs < 7100 && clearScorePacing) && resultWalletAtReveal.wallet === '0' && resultWalletAtReveal.reward === 'x12' && resultWalletAtReveal.earlyResultStyle && resultWalletAtReveal.firstRoomResultStyle && !resultWalletAtReveal.pointerVisible && resultPointerAfter400ms.visible && resultPointerAfter400ms.homeHit.active && resultPointerAfter400ms.nextHit.active
        : opening.bolts.map(({ colors }) => colors.join('/')).join('|') === 'red/yellow/yellow/yellow|green/red/red/red|yellow/green/green/green||' && finalBoard.counts.join(',') === '4,0,4,4,0' && clearState.progress === '12' && clearState.banner === 'WELL DONE' && clearState.earlyBannerStyle && !clearState.toastVisible && clearState.colors.join(',') === 'red,,yellow,green,' && clearState.completed === 3 && clearState.bolts === 5 && [...new Set([...checkpoints.map(({ progress }) => Number(progress)), ...clearTimingSamples.map(({ progress }) => Number(progress)), Number(clearState.progress)].filter((progress) => progress > 0))].join(',') === '4,8,12' && (!sourceTimedRoute || clearScorePacing) && resultWalletAtReveal.wallet === '0' && resultWalletAtReveal.reward === 'x12' && resultWalletAtReveal.earlyResultStyle && !resultWalletAtReveal.firstRoomResultStyle && resultWalletAtReveal.levelThreeStyle && !resultWalletAtReveal.pointerVisible && !resultPointerAfter400ms.visible && resultPointerAfter400ms.homeHit.active && resultPointerAfter400ms.nextHit.active;
  const noOverflow = opening.overflow.document <= width && opening.overflow.body <= width && opening.bolts.every((bolt) => bolt.x > 0 && bolt.x < width);
  const expectedNextLevel = level === 1 ? '3' : String(level + 1);
  const resultActionPassed = !(testResultHome || testResultNext) || (testResultHome
    ? Boolean(resultActionEvidence?.homeVisible && resultActionEvidence?.modalHidden && resultActionEvidence?.level === `LEVEL ${expectedNextLevel}`)
    : Boolean(resultActionEvidence?.gameVisible && !resultActionEvidence?.homeVisible && resultActionEvidence?.modalHidden && resultActionEvidence?.level === `LEVEL ${expectedNextLevel}`));
  const result = {
    date: new Date().toISOString(), browser: `Chrome headless touch emulation${constrainedProcessMode ? ' single-process' : ''}; not a physical handset`, viewportCssPx: [width, height], offlineMode, sourceTimedRoute, directCapture, routeStepDelayMs: sourceTimedRoute ? routeStepDelayMs : null, routeSource, input: { firstMove: dragFirstMove ? 'touchStart→touchMove→touchEnd drag' : 'tap source then tap destination', remainingMoves: 'tap source then tap destination' },
    serviceWorkerController: controller, cacheState, offlineReload, opening, checkpoints, routeMoveCount,
    clearState, clearScreenshot, clearTimingSamples, clearScorePacing, boardOpeningMs, finalMoveElapsedMs, finalTutorialCheckpoint, frameCaptures, captureWinDelayOverrideMs, captureClearDelayOverrideMs, finalBoard, resultWalletAtReveal, resultPointerAfter400ms, resultWalletAfter1700ms, resultActionEvidence, roomLoopEvidence, noOverflow, routeComplete, runtimeErrors: errors, browserContextExceptions,
    screenshot: { file: screenshotName, sha256: createHash('sha256').update(screenshot).digest('hex') },
  };
  await writeFile(join(outputDir, reportName), JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify({ level, viewportCssPx: [width,height], offlineMode, sourceTimedRoute, routeSource, routeMoveCount, input: result.input, serviceWorkerController: controller, cacheKeys: cacheState.keys, clearState, clearScreenshot, clearTimingSamples, clearScorePacing, boardOpeningMs, finalMoveElapsedMs, finalTutorialCheckpoint, frameCaptures, captureWinDelayOverrideMs, captureClearDelayOverrideMs, finalBoard, resultWalletAtReveal, resultPointerAfter400ms, resultWalletAfter1700ms, resultActionEvidence, roomLoopEvidence, noOverflow, routeComplete, runtimeErrors: errors, browserContextExceptions, screenshot: result.screenshot, report: reportName }, null, 2));
  if (!routeComplete || !noOverflow || errors.length || !resultActionPassed || (roomLoop && !roomLoopEvidence?.complete)) throw new Error('Route, result action, room loop, viewport fit, or runtime-error assertion failed');
  }
} finally {
  if (socket) socket.close();
  chrome.kill('SIGTERM');
  server.kill('SIGTERM');
}
