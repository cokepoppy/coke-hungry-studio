#!/usr/bin/env node
// Starts a clean headless Chrome, seeds the documented Level 4 state, records
// matched 392x854 source checkpoints, then replays the frame-reconstructed
// 16-move route using mobile-emulated CDP touch events.
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { readFile, mkdir, writeFile, rm } from 'node:fs/promises';
import { join, dirname, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const appDir = process.env.NUT_SORT_APP_DIR || resolve(here, '../../../..');
const sourceUrl = 'http://127.0.0.1:8776/';
const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const profile = '/tmp/nut-sort-pass15-chrome-profile';
const resultOnly = process.env.NUT_SORT_RESULT_ONLY === '1';
const captureMode = process.env.NUT_SORT_CAPTURE || (resultOnly ? 'none' : 'all');
const reportPath = join(here, `pass15-${captureMode}-replay.json`);
const shouldCapture = (name) => captureMode === 'all' || captureMode === name;
const errors = [];
const audioInstrumentation = String.raw`(() => {
  const NativeContext = window.AudioContext || window.webkitAudioContext;
  if (!NativeContext) return;
  window.__nutSortNativeAudioContext = NativeContext;
  const nativeConnect = AudioNode.prototype.connect;
  const InstrumentedContext = function (...args) {
    const context = new NativeContext(...args);
    if (!window.__nutSortAudioDestination) window.__nutSortAudioDestination = context.createMediaStreamDestination();
    window.__nutSortOscillatorEvents ||= [];
    const nativeCreateOscillator = context.createOscillator.bind(context);
    context.createOscillator = () => {
      const oscillator = nativeCreateOscillator();
      const nativeSetFrequency = oscillator.frequency.setValueAtTime.bind(oscillator.frequency);
      oscillator.frequency.setValueAtTime = (value, time) => {
        window.__nutSortOscillatorEvents.push({ frequency: +value.toFixed(2), contextTime: +time.toFixed(3), wallMs: +performance.now().toFixed(1) });
        return nativeSetFrequency(value, time);
      };
      return oscillator;
    };
    window.__nutSortAudioContext = context;
    return context;
  };
  InstrumentedContext.prototype = NativeContext.prototype;
  try { Object.setPrototypeOf(InstrumentedContext, NativeContext); } catch (_) {}
  window.AudioContext = InstrumentedContext;
  AudioNode.prototype.connect = function (destination, ...args) {
    const result = nativeConnect.call(this, destination, ...args);
    if (window.__nutSortAudioDestination && destination instanceof AudioDestinationNode) {
      try { nativeConnect.call(this, window.__nutSortAudioDestination, ...args); } catch (_) {}
    }
    return result;
  };
  window.__nutSortStartAudioCapture = () => {
    const stream = window.__nutSortAudioDestination?.stream;
    if (!stream || !window.MediaRecorder) return null;
    const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm;codecs=opus' });
    const chunks = [];
    recorder.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
    recorder.start(500);
    window.__nutSortAudioRecorder = recorder;
    window.__nutSortAudioChunks = chunks;
    return stream.getAudioTracks()[0]?.getSettings() || {};
  };
  window.__nutSortStopAudioCapture = async () => {
    const recorder = window.__nutSortAudioRecorder;
    if (!recorder) return null;
    await new Promise((resolve) => { recorder.addEventListener('stop', resolve, { once: true }); recorder.stop(); });
    const blob = new Blob(window.__nutSortAudioChunks, { type: recorder.mimeType });
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let binary = '';
    for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, Math.min(i + 0x8000, bytes.length)));
    let analysis = null;
    try {
      const context = new window.__nutSortNativeAudioContext();
      const decoded = await context.decodeAudioData(bytes.buffer.slice(0));
      const channelData = Array.from({ length: decoded.numberOfChannels }, (_, channel) => decoded.getChannelData(channel));
      const windowSize = Math.round(decoded.sampleRate / 10);
      const rms100ms = [];
      for (let start = 0; start < decoded.length; start += windowSize) {
        const end = Math.min(decoded.length, start + windowSize);
        let sum = 0;
        for (const channel of channelData) for (let i = start; i < end; i += 1) sum += channel[i] * channel[i];
        rms100ms.push(+Math.sqrt(sum / ((end - start) * decoded.numberOfChannels)).toFixed(5));
      }
      const peakWindows = rms100ms.map((rms, index) => ({ startMs: index * 100, rms })).sort((a, b) => b.rms - a.rms).slice(0, 12).sort((a, b) => a.startMs - b.startMs);
      analysis = { sampleRate: decoded.sampleRate, channels: decoded.numberOfChannels, durationSeconds: +decoded.duration.toFixed(3), windowMs: 100, rms100ms, peakWindows };
      await context.close();
    } catch (error) { analysis = { error: String(error) }; }
    return { mime: blob.type, bytes: blob.size, base64: btoa(binary), durationMs: Math.round(performance.now() - window.__nutSortAudioCaptureStartedAt), settings: window.__nutSortAudioSettings, analysis };
  };
})();`;
let server;
let chrome;
let socket;
let nextId = 1;
const pending = new Map();
const screenshotJobs = [];
const phaseAlignedCaptures = [];

async function waitFor(fn, timeoutMs = 10000, label = 'condition') {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const value = await fn();
    if (value) return value;
    await sleep(100);
  }
  throw new Error(`Timed out waiting for ${label}`);
}

async function send(method, params = {}) {
  const id = nextId++;
  const packet = { id, method, params };
  const result = new Promise((resolvePromise, rejectPromise) => {
    pending.set(id, { resolve: resolvePromise, reject: rejectPromise });
    setTimeout(() => {
      if (pending.has(id)) { pending.delete(id); rejectPromise(new Error(`CDP timeout: ${method}`)); }
    }, 15000).unref();
  });
  socket.send(JSON.stringify(packet));
  const response = await result;
  if (response.error) throw new Error(`${method}: ${response.error.message}`);
  return response.result;
}

async function evaluate(expression, awaitPromise = false) {
  const response = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise });
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.text || 'Runtime.evaluate failed');
  return response.result?.value;
}

async function waitForPage(expression, timeoutMs = 5000) {
  return waitFor(async () => Boolean(await evaluate(expression)), timeoutMs, expression);
}

async function touch(type, x, y) {
  const touchPoints = type === 'touchEnd' ? [] : [{ x, y, id: 1, radiusX: 1, radiusY: 1, force: 1 }];
  await send('Input.dispatchTouchEvent', { type, touchPoints });
}

async function tap(x, y, settleMs = 80) {
  // Send the ordered start/end packets back-to-back over one WebSocket turn.
  // The browser still receives actual CDP touch input; this avoids variable
  // per-packet round-trip delay in the source-timed replay.
  await Promise.all([touch('touchStart', x, y), touch('touchEnd', x, y)]);
  await sleep(settleMs);
}

async function screenshot(name) {
  const requestAt = await evaluate('performance.now()');
  const hostRequestedAt = Date.now();
  const result = await send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: false });
  const hostReturnedAt = Date.now();
  const responseAt = await evaluate('performance.now()');
  await writeFile(join(here, name), Buffer.from(result.data, 'base64'));
  return { requestAt, responseAt, hostCommandLatencyMs: hostReturnedAt - hostRequestedAt };
}

async function waitUntilElapsed(targetMs, startedAt) {
  const elapsed = await evaluate(`performance.now() - ${startedAt}`);
  if (elapsed < targetMs) await sleep(targetMs - elapsed);
}

function recordPhaseCapture(name, targetElapsedMs, screenshotFile, timing, replayStartedAt) {
  const requestElapsedMs = +(timing.requestAt - replayStartedAt).toFixed(1);
  return { name, sourceTargetElapsedMs: targetElapsedMs, screenshotRequestElapsedMs: requestElapsedMs, deltaMs: +(requestElapsedMs - targetElapsedMs).toFixed(1), screenshot: screenshotFile, screenshotTiming: timing, timingNote: 'Page.captureScreenshot snapshots the rendered surface near command dispatch; hostCommandLatencyMs measures response/encoding and is not used as the phase timestamp.' };
}

function queueScreenshot(name, requestElapsedMs) {
  const job = (async () => {
    const requestAt = Date.now();
    const result = await send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: false });
    const responseAt = Date.now();
    await writeFile(join(here, name), Buffer.from(result.data, 'base64'));
    return { requestElapsedMs, responseLatencyMs: +(responseAt - requestAt).toFixed(1) };
  })();
  screenshotJobs.push(job);
  return job;
}


try {
  await rm(profile, { recursive: true, force: true });
  await mkdir(profile, { recursive: true });
  server = spawn('python3', ['-m', 'http.server', '8776', '--bind', '127.0.0.1'], { cwd: join(appDir, 'nut-sort-go'), stdio: 'ignore' });
  await waitFor(async () => {
    try { return (await fetch(sourceUrl)).ok; } catch { return false; }
  }, 5000, 'local web server');

  chrome = spawn(chromePath, [
    '--headless=new', '--no-first-run', '--no-default-browser-check',
    '--remote-debugging-port=0', `--user-data-dir=${profile}`,
    '--disable-background-networking', '--disable-component-update', '--disable-gpu',
    '--hide-scrollbars', '--autoplay-policy=no-user-gesture-required',
  ], { stdio: 'ignore' });
  const activePortFile = join(profile, 'DevToolsActivePort');
  const active = await waitFor(async () => {
    try { return (await readFile(activePortFile, 'utf8')).trim().split('\n'); } catch { return null; }
  }, 10000, 'Chrome DevTools endpoint');
  const browserPort = active[0];
  const targets = await waitFor(async () => {
    try { return await (await fetch(`http://127.0.0.1:${browserPort}/json/list`)).json(); } catch { return null; }
  }, 5000, 'Chrome page target');
  const page = targets.find((target) => target.type === 'page');
  if (!page) throw new Error('Chrome has no page target');
  socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolvePromise, rejectPromise) => {
    socket.addEventListener('open', resolvePromise, { once: true });
    socket.addEventListener('error', rejectPromise, { once: true });
  });
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails?.text || 'JavaScript exception');
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
      errors.push(message.params.args?.map((item) => item.value || item.description || '').join(' '));
    }
    if (message.id && pending.has(message.id)) {
      const slot = pending.get(message.id);
      pending.delete(message.id);
      slot.resolve(message);
    }
  });

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await send('Emulation.setDeviceMetricsOverride', { width: 392, height: 854, deviceScaleFactor: 1, mobile: true, screenWidth: 392, screenHeight: 854 });
  const preset = {
    level: 4, sublevel: 1, screws: 0, runScrews: 0, runSolvedCount: 0,
    buildStage: 0, roomBuildPrompt: false, tutorialSeen: true,
    musicEnabled: true, effectsEnabled: true, vibrationEnabled: false,
    pendingWin: false, pendingReward: 0, run: null,
  };
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('nut-sort-go-progress-v1', ${JSON.stringify(JSON.stringify(preset))}); ${audioInstrumentation}` });
  await send('Page.navigate', { url: sourceUrl });
  await waitForPage(`document.readyState === 'complete' && document.querySelector('#playButton')`, 10000);
  await sleep(250);

  const opening = {
    title: await evaluate(`document.querySelector('#homeLevel').textContent`),
    viewport: await evaluate(`[innerWidth, innerHeight, devicePixelRatio, navigator.maxTouchPoints]`),
  };
  await send('Emulation.setDeviceMetricsOverride', { width: 392, height: 854, deviceScaleFactor: 1, mobile: true, screenWidth: 392, screenHeight: 854 });
  await tap(...await evaluate(`(() => {const r=document.querySelector('#playButton').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`));
  await waitForPage(`!document.querySelector('#gameScreen').hidden && document.querySelectorAll('.bolt').length === 6`, 5000);
  const replayClock = await evaluate('window.__nutSortReplayStartedAt = performance.now(); window.__nutSortReplayStartWallMs = Date.now(); ({ perf: window.__nutSortReplayStartedAt, wall: window.__nutSortReplayStartWallMs })');
  const replayStartedAt = replayClock.perf;
  const openingScreenshotJob = captureMode === 'all' ? queueScreenshot('pass15-level4-opening-local-392x854.png', 0) : Promise.resolve(null);
  const audioSettings = await evaluate(`window.__nutSortAudioSettings = window.__nutSortStartAudioCapture?.() || null; window.__nutSortAudioCaptureStartedAt = performance.now(); window.__nutSortAudioSettings`);
  opening.board = await evaluate(`({title:document.querySelector('#levelTitle').textContent,progress:document.querySelector('#progressCount').textContent,bolts:[...document.querySelectorAll('.bolt')].map((b,i)=>({i,colors:[...b.querySelectorAll('.nut')].map(n=>n.className.match(/color-([a-z]+)/)?.[1]),x:+(b.getBoundingClientRect().x+b.getBoundingClientRect().width/2).toFixed(2),y:+(b.getBoundingClientRect().y+b.getBoundingClientRect().height/2).toFixed(2)}))})`);

  await evaluate(`(() => {
    const milestones = {};
    window.__nutSortMilestones = milestones;
    const clear = document.querySelector('#clearEffect');
    const result = document.querySelector('#winModal');
    const observer = new MutationObserver(() => {
      const now = performance.now();
      if (!clear.hidden && milestones.clearEffectAt == null) milestones.clearEffectAt = now;
      if (!result.hidden && milestones.resultAt == null) milestones.resultAt = now;
      if (result.classList.contains('reward-settled') && milestones.rewardSettledAt == null) milestones.rewardSettledAt = now;
    });
    observer.observe(clear, { attributes: true, attributeFilter: ['hidden'] });
    observer.observe(result, { attributes: true, attributeFilter: ['hidden', 'class'] });
  })()`);
  const moves = [
    [3,4],[3,4],[0,5],[0,5],[0,5],[0,4],
    [1,0],[1,0],[1,4],[1,0],
    [2,1],[2,1],[3,1],[3,0],[2,1],[2,5],
  ];
  const checkpoints = [];
  const actions = [];
  const sourceAlignedCaptures = [];
  const sourceCadenceDelaysMs = [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0];
  const audioStartOffsetMs = +(await evaluate('window.__nutSortAudioCaptureStartedAt') - replayStartedAt).toFixed(1);
  // Anchor the first transfer to the source clip's opening 46.3 s frame. The
  // first pass landed each later checkpoint about 0.5–0.75 s late; keep only
  // a short settle margin here, then let the recorded touch cadence determine
  // the remaining timeline.
  await sleep(104);
  const moveStartTargetsMs = [150,700,1250,1800,2350,2900,3450,4000,4550,5100,5370,6100,6500,6900,7300,7800];
  for (let index = 0; index < moves.length; index += 1) {
    const [from, to] = moves[index];
    await waitUntilElapsed(moveStartTargetsMs[index], replayStartedAt);
    await sleep(sourceCadenceDelaysMs[index]);
    const shortCadence = index >= 10 && index < 15;
    const settleMs = shortCadence ? 60 : 80;
    const centers = await evaluate(`(() => [${from},${to}].map(i=>{const r=document.querySelectorAll('.bolt')[i].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}))()`);
    actions.push({ move: index + 1, from, to, sourceCenter: centers[0].map((v) => +v.toFixed(2)), destinationCenter: centers[1].map((v) => +v.toFixed(2)), selectionEvent: 'touchStart/touchEnd', destinationEvent: 'touchStart/touchEnd' });
    await tap(...centers[0], settleMs);
    if (index === 10 || index === 15) {
      const file = index === 10 ? 'pass15-level4-source-52s-local-392x854.png' : 'pass15-level4-source-54s-local-392x854.png';
      await waitUntilElapsed(index === 10 ? 5700 : 7800, replayStartedAt);
      const captureState = await evaluate(`({elapsedMs:+(performance.now()-${replayStartedAt}).toFixed(1),progress:document.querySelector('#progressCount').textContent,counts:[...document.querySelectorAll('.bolt')].map(b=>b.querySelectorAll('.nut').length),completionEffects:[...document.querySelectorAll('.bolt')].map((b,index)=>({index,newlyComplete:b.classList.contains('is-newly-complete'),delay:getComputedStyle(b).getPropertyValue('--sparkle-elapsed'),animation:getComputedStyle(b,'::after').animationName,opacity:getComputedStyle(b,'::after').opacity})).filter(effect=>effect.newlyComplete)})`);
      if (captureMode === 'all') {
        const screenshotJob = queueScreenshot(file, captureState.elapsedMs);
        sourceAlignedCaptures.push({ file, phase: 'selected-nut-before-drop', move: index + 1, ...captureState, screenshotJob });
      }
    }
    if (index === 15) await waitUntilElapsed(10500, replayStartedAt);
    await tap(...centers[1], settleMs);
    if (index < 15) await sleep(shortCadence ? 40 : 158);
    checkpoints.push(await evaluate(`({move:${index+1},elapsedMs:+(performance.now()-${replayStartedAt}).toFixed(1),progress:document.querySelector('#progressCount').textContent,counts:[...document.querySelectorAll('.bolt')].map(b=>b.querySelectorAll('.nut').length),clear:!document.querySelector('#clearEffect').hidden,winVisible:!document.querySelector('#winModal').hidden})`));
    if (index === 15) {
      await waitForPage(`!document.querySelector('#clearEffect').hidden`, 3000);
      const clearCaptureState = await evaluate(`({elapsedMs:+(performance.now()-${replayStartedAt}).toFixed(1),progress:document.querySelector('#progressCount').textContent,counts:[...document.querySelectorAll('.bolt')].map(b=>b.querySelectorAll('.nut').length)})`);
      sourceAlignedCaptures.push({ phase: 'clear-event', move: 16, ...clearCaptureState });
      if (shouldCapture('clear')) {
        await waitUntilElapsed(10800, replayStartedAt);
        const screenshotFile = 'pass15-level4-clear-local-392x854.png';
        const screenshotTiming = await screenshot(screenshotFile);
        phaseAlignedCaptures.push(recordPhaseCapture('clear', 10800, screenshotFile, screenshotTiming, replayStartedAt));
      }
    }
  }
  if (shouldCapture('result')) {
    await waitUntilElapsed(11900, replayStartedAt);
    await waitForPage(`!document.querySelector('#winModal').hidden && document.querySelector('#winWalletValue').textContent === '12'`, 2000);
    const resultShotTiming = await screenshot('pass15-level4-result-wallet12-local-392x854.png');
    phaseAlignedCaptures.push(recordPhaseCapture('result-wallet12', 11800, 'pass15-level4-result-wallet12-local-392x854.png', resultShotTiming, replayStartedAt));
  }
  await waitForPage(`!document.querySelector('#winModal').hidden`, 5000);
  const resultAtWallet12 = await evaluate(`({elapsedMs:+(performance.now()-${replayStartedAt}).toFixed(1),wallet:document.querySelector('#winWalletValue').textContent,reward:document.querySelector('#rewardValue').textContent,visible:!document.querySelector('#winModal').hidden,viewport:[innerWidth,innerHeight,devicePixelRatio]})`);
  const resultElapsedMs = resultAtWallet12.elapsedMs;
  if (shouldCapture('result') || shouldCapture('settled')) {
    await waitUntilElapsed(13700, replayStartedAt);
    const settledShotTiming = await screenshot('pass15-level4-settled-wallet28-local-392x854.png');
    phaseAlignedCaptures.push(recordPhaseCapture('settled-wallet28', 13700, 'pass15-level4-settled-wallet28-local-392x854.png', settledShotTiming, replayStartedAt));
    await writeFile(join(here, 'pass15-phase-captures.json'), JSON.stringify({ captureMode, sourceVideo: 'https://www.youtube.com/watch?v=IMDGCcRem4s', sourceOpeningSeconds: 46.3, captureClock: 'performance.now; Page.captureScreenshot request and response timing recorded separately from host transport latency', captures: phaseAlignedCaptures, clearEventMs: await evaluate(`window.__nutSortMilestones.clearEffectAt-${replayStartedAt}`), resultEventMs: await evaluate(`window.__nutSortMilestones.resultAt-${replayStartedAt}`), rewardSettledEventMs: await evaluate(`window.__nutSortMilestones.rewardSettledAt-${replayStartedAt}`) }, null, 2) + '\n');
  }
  await sleep(1600);
  const resultAtWallet28 = await evaluate(`({elapsedMs:+(performance.now()-${replayStartedAt}).toFixed(1),wallet:document.querySelector('#winWalletValue').textContent,reward:document.querySelector('#rewardValue').textContent,settled:document.querySelector('#winModal').classList.contains('reward-settled')})`);
  const milestones = await evaluate(`Object.fromEntries(Object.entries(window.__nutSortMilestones).map(([key,value])=>[key,+((value-${replayStartedAt})).toFixed(1)]))`);
  const clearWallTime = await evaluate('window.__nutSortMilestones.clearEffectAt');
  const winOscillatorEvents = await evaluate(`window.__nutSortOscillatorEvents.filter(event=>event.wallMs>=${clearWallTime-250}&&event.wallMs<=${clearWallTime+1000}).map(event=>({...event,elapsedMs:+(event.wallMs-${replayStartedAt}).toFixed(1)}))`);
  const audioCapture = await evaluate(`window.__nutSortStopAudioCapture?.()`, true);
  let audioEvidence = null;
  if (audioCapture?.base64) {
    const audioPath = join(here, 'pass15-level4-local-audio-capture-392x854.webm');
    const audioBytes = Buffer.from(audioCapture.base64, 'base64');
    await writeFile(audioPath, audioBytes);
    audioEvidence = { file: 'pass15-level4-local-audio-capture-392x854.webm', mime: audioCapture.mime, bytes: audioCapture.bytes, durationMs: audioCapture.durationMs, settings: audioSettings, sha256: createHash('sha256').update(audioBytes).digest('hex') };
  }

  const screenshotTimings = await Promise.all(screenshotJobs);
  await openingScreenshotJob;
  for (const capture of sourceAlignedCaptures) {
    if (capture.screenshotJob) {
      const timing = await capture.screenshotJob;
      capture.screenshotTiming = timing;
      delete capture.screenshotJob;
    }
  }
  const result = {
    date: new Date().toISOString(),
    browser: await evaluate('navigator.userAgent'),
    touchReplay: { viewport: [392,854,1], mobile: true, touch: true, event: 'CDP Input.dispatchTouchEvent', sourceCadenceDelaysMs, sourceCadenceNote: 'Route touches are scheduled against visible source anchors: selected-nut captures at 52.0 s and 54.1 s relative to the 46.3 s opening, then clear at 57.1 s. The 16 individual gesture times are inferred because the source video has no touch overlay.', moves: actions, checkpoints, sourceAlignedCaptures, animationFrames: 'pass15-animation-frames.json' },
    opening: { ...opening, mobileScreenshot: 'pass15-level4-opening-local-392x854.png' },
    resultAtWallet12, resultAtWallet28, phaseAlignedCaptures, screenshotTimings, milestones, winOscillatorEvents, audioEvidence: audioEvidence && { ...audioEvidence, startOffsetMs: audioStartOffsetMs, analysis: audioCapture.analysis }, errors,
  };
  await writeFile(reportPath, JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify({ opening: result.opening, checkpointCount: checkpoints.length, lastCheckpoint: checkpoints.at(-1), resultAtWallet12, resultAtWallet28, phaseAlignedCaptures, screenshotTimings, milestones, winOscillatorEvents, audioEvidence: audioEvidence && { ...audioEvidence, startOffsetMs: audioStartOffsetMs, analysis: audioCapture.analysis && { sampleRate: audioCapture.analysis.sampleRate, channels: audioCapture.analysis.channels, durationSeconds: audioCapture.analysis.durationSeconds, peakWindows: audioCapture.analysis.peakWindows } }, errors, files: [reportPath] }, null, 2));
} finally {
  if (socket) socket.close();
  if (chrome && !chrome.killed) chrome.kill('SIGTERM');
  if (server && !server.killed) server.kill('SIGTERM');
}
