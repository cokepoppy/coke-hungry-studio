#!/usr/bin/env node
// Starts a clean headless Chrome, seeds the documented Level 4 state, records
// matched 392x854 source screenshots, then plays the known 13-move sequence
// using mobile-emulated CDP touch events without changing viewport mid-run.
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { readFile, mkdir, writeFile, rm } from 'node:fs/promises';
import { join, dirname, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const appDir = resolve(here, '../../../..');
const sourceUrl = 'http://127.0.0.1:8767/';
const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const profile = '/tmp/nut-sort-pass09-chrome-profile';
const reportPath = join(here, 'pass09-touch-replay.json');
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

async function tap(x, y) {
  await touch('touchStart', x, y);
  await touch('touchEnd', x, y);
  await sleep(90);
}

async function screenshot(name) {
  const result = await send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: false });
  await writeFile(join(here, name), Buffer.from(result.data, 'base64'));
}

try {
  await rm(profile, { recursive: true, force: true });
  await mkdir(profile, { recursive: true });
  server = spawn('python3', ['-m', 'http.server', '8767', '--bind', '127.0.0.1'], { cwd: join(appDir, 'nut-sort-go'), stdio: 'ignore' });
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
  await sleep(350);
  await screenshot('pass09-level4-opening-local-392x854.png');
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
    [2,4],[2,4],[2,4],[0,2],[0,2],[0,2],[3,0],[3,0],[3,4],[1,3],[1,3],[1,0],[1,3],
  ];
  const checkpoints = [];
  const actions = [];
  const sourceCadenceDelaysMs = moves.map((_, index) => index < 6 ? 545 : index < 9 ? 280 : index === 12 ? 361 : 330);
  const replayStartedAt = await evaluate('window.__nutSortReplayStartedAt = performance.now()');
  const audioStartOffsetMs = +(replayStartedAt - await evaluate('window.__nutSortAudioCaptureStartedAt')).toFixed(1);
  for (let index = 0; index < moves.length; index += 1) {
    const [from, to] = moves[index];
    await sleep(sourceCadenceDelaysMs[index]);
    const centers = await evaluate(`(() => [${from},${to}].map(i=>{const r=document.querySelectorAll('.bolt')[i].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}))()`);
    actions.push({ move: index + 1, from, to, sourceCenter: centers[0].map((v) => +v.toFixed(2)), destinationCenter: centers[1].map((v) => +v.toFixed(2)), selectionEvent: 'touchStart/touchEnd', destinationEvent: 'touchStart/touchEnd' });
    await tap(...centers[0]);
    await tap(...centers[1]);
    await sleep(180);
    checkpoints.push(await evaluate(`({move:${index+1},elapsedMs:+(performance.now()-${replayStartedAt}).toFixed(1),progress:document.querySelector('#progressCount').textContent,counts:[...document.querySelectorAll('.bolt')].map(b=>b.querySelectorAll('.nut').length),clear:!document.querySelector('#clearEffect').hidden,winVisible:!document.querySelector('#winModal').hidden})`));
    if (index === 5) {
      await screenshot('pass09-level4-first-stack-local-392x854.png');
    }
    if (index === 8) {
      await screenshot('pass09-level4-second-stack-local-392x854.png');
    }
    if (index === 12) {
      await sleep(210);
      await screenshot('pass09-level4-clear-local-392x854.png');
    }
  }
  await waitForPage(`!document.querySelector('#winModal').hidden`, 5000);
  const resultAtWallet12 = await evaluate(`({elapsedMs:+(performance.now()-${replayStartedAt}).toFixed(1),wallet:document.querySelector('#winWalletValue').textContent,reward:document.querySelector('#rewardValue').textContent,visible:!document.querySelector('#winModal').hidden,viewport:[innerWidth,innerHeight,devicePixelRatio]})`);
  await screenshot('pass09-level4-result-wallet12-local-392x854.png');
  await sleep(1850);
  const resultAtWallet28 = await evaluate(`({elapsedMs:+(performance.now()-${replayStartedAt}).toFixed(1),wallet:document.querySelector('#winWalletValue').textContent,reward:document.querySelector('#rewardValue').textContent,settled:document.querySelector('#winModal').classList.contains('reward-settled')})`);
  const milestones = await evaluate(`Object.fromEntries(Object.entries(window.__nutSortMilestones).map(([key,value])=>[key,+((value-${replayStartedAt})).toFixed(1)]))`);
  const clearWallTime = await evaluate('window.__nutSortMilestones.clearEffectAt');
  const winOscillatorEvents = await evaluate(`window.__nutSortOscillatorEvents.filter(event=>event.wallMs>=${clearWallTime-250}&&event.wallMs<=${clearWallTime+1000}).map(event=>({...event,elapsedMs:+(event.wallMs-${replayStartedAt}).toFixed(1)}))`);
  await screenshot('pass09-level4-result-wallet28-local-392x854.png');
  const audioCapture = await evaluate(`window.__nutSortStopAudioCapture?.()`, true);
  let audioEvidence = null;
  if (audioCapture?.base64) {
    const audioPath = join(here, 'pass09-level4-local-audio-capture-392x854.webm');
    const audioBytes = Buffer.from(audioCapture.base64, 'base64');
    await writeFile(audioPath, audioBytes);
    audioEvidence = { file: 'pass09-level4-local-audio-capture-392x854.webm', mime: audioCapture.mime, bytes: audioCapture.bytes, durationMs: audioCapture.durationMs, settings: audioSettings, sha256: createHash('sha256').update(audioBytes).digest('hex') };
  }

  const result = {
    date: new Date().toISOString(),
    browser: await evaluate('navigator.userAgent'),
    touchReplay: { viewport: [392,854,1], mobile: true, touch: true, event: 'CDP Input.dispatchTouchEvent', sourceCadenceDelaysMs, sourceCadenceNote: 'Harness waits align move 6/9/13 with observed Level 4 source milestones at 52.0/54.1/57.1 seconds after the 46.3 second opening; they do not assert original per-move animation durations.', moves: actions, checkpoints },
    opening: { ...opening, mobileScreenshot: 'pass09-level4-opening-local-392x854.png' },
    resultAtWallet12, resultAtWallet28, milestones, winOscillatorEvents, audioEvidence: audioEvidence && { ...audioEvidence, startOffsetMs: audioStartOffsetMs, analysis: audioCapture.analysis }, errors,
  };
  await writeFile(reportPath, JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify({ opening: result.opening, checkpointCount: checkpoints.length, lastCheckpoint: checkpoints.at(-1), resultAtWallet12, resultAtWallet28, milestones, winOscillatorEvents, audioEvidence: audioEvidence && { ...audioEvidence, startOffsetMs: audioStartOffsetMs, analysis: audioCapture.analysis && { sampleRate: audioCapture.analysis.sampleRate, channels: audioCapture.analysis.channels, durationSeconds: audioCapture.analysis.durationSeconds, peakWindows: audioCapture.analysis.peakWindows } }, errors, files: [reportPath] }, null, 2));
} finally {
  if (socket) socket.close();
  if (chrome && !chrome.killed) chrome.kill('SIGTERM');
  if (server && !server.killed) server.kill('SIGTERM');
}
