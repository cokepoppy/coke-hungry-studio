import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, '../../../..');
const baseUrl = 'http://127.0.0.1:4358/splash-buster/';
const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const profile = '/private/tmp/splash-buster-pass07-profile';
const port = 19325;
const label = process.env.CAPTURE_LABEL || 'official-flame-baseline';
const width = Number(process.env.VIEWPORT_WIDTH || 390);
const height = Number(process.env.VIEWPORT_HEIGHT || 694);
const server = spawn('python3', ['-m', 'http.server', '4358', '--bind', '127.0.0.1'], { cwd: repo, stdio: 'ignore' });
const chrome = spawn(chromePath, ['--headless=new', '--no-first-run', '--no-default-browser-check', '--disable-background-networking', '--disable-component-update', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`], { stdio: 'ignore' });
let socket;
let id = 0;
const pending = new Map();
const errors = [];
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const waitFor = async (fn, label, timeout = 15000) => {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try { const value = await fn(); if (value) return value; } catch {}
    await sleep(100);
  }
  throw new Error(`Timed out waiting for ${label}`);
};
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const requestId = ++id;
  pending.set(requestId, { resolve, reject });
  socket.send(JSON.stringify({ id: requestId, method, params }));
});
const evaluate = async (expression) => {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text || 'Runtime.evaluate failed');
  return result.result?.value;
};
const tap = async (x, y) => {
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1, radiusX: 2, radiusY: 2, force: 1 }] });
  await sleep(60);
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
};
const capture = async (file) => {
  const result = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  const bytes = Buffer.from(result.data, 'base64');
  await writeFile(join(here, file), bytes);
  return { file, width, height, sha256: createHash('sha256').update(bytes).digest('hex'), bytes: bytes.length };
};

try {
  await mkdir(here, { recursive: true });
  await waitFor(async () => (await fetch(baseUrl)).ok, 'local web server');
  const version = await waitFor(async () => { try { return await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); } catch { return null; } }, 'Chrome DevTools');
  const targetResponse = await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(baseUrl)}`, { method: 'PUT' });
  if (!targetResponse.ok) throw new Error(`Could not create Chrome target: ${targetResponse.status}`);
  const target = await targetResponse.json();
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails?.text || 'JavaScript exception');
    if (message.id && pending.has(message.id)) {
      const item = pending.get(message.id); pending.delete(message.id);
      if (message.error) item.reject(new Error(message.error.message)); else item.resolve(message.result || {});
    }
  });
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Network.setBypassServiceWorker', { bypass: true });
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: true, screenWidth: width, screenHeight: height });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await send('Page.navigate', { url: baseUrl });
  await waitFor(async () => await evaluate("document.readyState === 'complete' && !!document.querySelector('#playfield')"), 'game boot');
  await evaluate("localStorage.setItem('splash-buster-progress-v1', JSON.stringify({level:1,coins:120,musicOn:false,effectsOn:false,tutorialSeen:true,woodIntroSeen:true}))");
  await send('Page.reload', { ignoreCache: true });
  await waitFor(async () => await evaluate("document.readyState === 'complete' && document.querySelector('#levelValue').textContent === '1' && document.querySelector('#ammoValue').textContent === '20'"), 'Level 1 state');
  await waitFor(async () => await evaluate("document.querySelector('#playfield').getContext('2d') && document.querySelector('#playfield').width === 390"), 'canvas resize');
  await sleep(400);
  const openingState = await evaluate(`({level:document.querySelector('#levelValue').textContent,ammo:document.querySelector('#ammoValue').textContent,targets:document.querySelector('#targetsValue').textContent,viewport:[innerWidth,innerHeight],canvas:(()=>{const r=document.querySelector('#playfield').getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}})(),touchStart:{x:195,y:${Math.round(height * 460 / 844)}},touchEnd:{x:195,y:${Math.round(height * 398 / 844)}},overflow:document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight})`);
  const captures = [await capture(`store-layout-${label}-before-touch-${width}x${height}.png`)];
  await waitFor(async () => await evaluate("document.querySelector('#timerValue').textContent === '00:03'"), 'source first-shot time at 3 seconds');
  const sourceShotSetup = await evaluate("({timer:document.querySelector('#timerValue').textContent,ammo:document.querySelector('#ammoValue').textContent,targets:document.querySelector('#targetsValue').textContent})");
  const startY = Math.round(height * 460 / 844);
  const endY = Math.round(height * 398 / 844);
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 195, y: startY, id: 1, radiusX: 2, radiusY: 2, force: 1 }] });
  await sleep(90);
  await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 195, y: endY, id: 1, radiusX: 2, radiusY: 2, force: 1 }] });
  await sleep(90);
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await waitFor(async () => await evaluate("document.querySelector('#ammoValue').textContent === '19'"), 'touch shot ammo decrement', 5000);
  await sleep(Number(process.env.CAPTURE_AFTER_SHOT_MS || 150));
  const afterShot = await evaluate("({timer:document.querySelector('#timerValue').textContent,ammo:document.querySelector('#ammoValue').textContent,targets:document.querySelector('#targetsValue').textContent,toast:document.querySelector('#toast').textContent,overflow:document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight})");
  captures.push(await capture(`store-layout-${label}-after-touch-${width}x${height}.png`));
  const report = { capturedAt: new Date().toISOString(), source: { video: 'https://www.youtube.com/watch?v=PgVV58heLI4', firstShotAtSeconds: 3.433333, officialScreenshot: '../mobile-review-2026-12-02/google-play-screen-2.jpg', officialScreenshotUrl: 'https://play.google.com/store/apps/details?id=com.nebula.splashbuster', officialScreenshotPixels: [166,296], screenshotRelation: 'static official promotional image of a different tower state; the moving projectile plume is inspected as a shared effect cue, not a same-state gameplay comparison' }, local: { baseUrl, viewportCssPixels: [width,height], deviceScaleFactor: 1, browser: version.Browser, input: 'CDP drag on the playfield canvas at the source-relative first-shot setup; service worker bypassed and cache disabled', capturedAfterShotMs: Number(process.env.CAPTURE_AFTER_SHOT_MS || 150), sourceShotSetup, state: openingState, afterShot, captures }, runtimeErrors: errors };
  await writeFile(join(here, `store-layout-${label}-touch-replay-${width}x${height}.json`), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report, null, 2));
} finally {
  socket?.close();
  chrome.kill('SIGTERM'); server.kill('SIGTERM');
}
