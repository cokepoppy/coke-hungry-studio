import { spawn } from 'node:child_process';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '../../../../');
const baseUrl = 'http://127.0.0.1:4282/mahjong-blast-wonders/';
const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const profile = '/private/tmp/mahjong-pass12-offline-profile';
await rm(profile, { recursive: true, force: true });
await mkdir(profile, { recursive: true });
const server = spawn('python3', ['-m', 'http.server', '4282', '--bind', '127.0.0.1'], { cwd: repo, stdio: 'ignore' });
const chrome = spawn(chromePath, [
  '--headless=new', '--no-first-run', '--no-default-browser-check',
  '--remote-debugging-port=19262', `--user-data-dir=${profile}`,
  '--disable-background-networking', '--disable-component-update', '--disable-gpu',
], { stdio: 'ignore' });

let socket;
let nextId = 1;
const pending = new Map();
const errors = [];
const mainDocumentResponses = [];
const sleep = (ms) => new Promise((resolvePromise) => setTimeout(resolvePromise, ms));

async function waitFor(fn, label, timeoutMs = 12000) {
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
  const promise = new Promise((resolvePromise, reject) => {
    pending.set(id, { resolve: resolvePromise, reject });
    setTimeout(() => {
      if (pending.has(id)) { pending.delete(id); reject(new Error(`CDP timeout: ${method}`)); }
    }, 15000).unref();
  });
  socket.send(JSON.stringify({ id, method, params }));
  const response = await promise;
  if (response.error) throw new Error(response.error.message);
  return response.result;
}

async function evaluate(expression) {
  const response = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.text || 'Runtime.evaluate failed');
  return response.result?.value;
}

async function tap(x, y) {
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1, radiusX: 1, radiusY: 1, force: 1 }] });
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await sleep(100);
}

async function screenshot(file) {
  const result = await send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: false });
  const bytes = Buffer.from(result.data, 'base64');
  await writeFile(join(here, file), bytes);
  return { file, sha256: createHash('sha256').update(bytes).digest('hex') };
}

try {
  await waitFor(async () => { try { return (await fetch(baseUrl)).ok; } catch { return false; } }, 'local server');
  await waitFor(async () => {
    try { return await (await fetch('http://127.0.0.1:19262/json/version')).json(); } catch { return null; }
  }, 'Chrome DevTools endpoint');
  const targetResponse = await fetch(`http://127.0.0.1:19262/json/new?${encodeURIComponent(baseUrl)}`, { method: 'PUT' });
  if (!targetResponse.ok) throw new Error(`Could not create Chrome page: ${targetResponse.status}`);
  const target = await targetResponse.json();
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolvePromise, reject) => {
    socket.addEventListener('open', resolvePromise, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails?.text || 'JavaScript exception');
    if (message.method === 'Network.responseReceived' && message.params.type === 'Document') {
      mainDocumentResponses.push({ url: message.params.response.url, fromServiceWorker: message.params.response.fromServiceWorker, status: message.params.response.status });
    }
    if (message.id && pending.has(message.id)) {
      const slot = pending.get(message.id);
      pending.delete(message.id);
      slot.resolve(message);
    }
  });

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 294, height: 640, deviceScaleFactor: 1, mobile: true, screenWidth: 294, screenHeight: 640 });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Page.navigate', { url: baseUrl });
  const savedState = {
    level: 2, best: 0, coins: 0, hints: 3, shuffles: 3, music: false, sound: true,
    vibration: false, highlightFree: false, tutorialDone: true, dailyDate: '',
  };
  await waitFor(async () => evaluate(`document.readyState === 'complete' && !!document.querySelector('#playButton')`), 'online first load');
  const online = await evaluate(`navigator.serviceWorker.getRegistration().then(async r => ({controller:!!navigator.serviceWorker.controller, activeState:r?.active?.state||'none', activeScript:r?.active?.scriptURL||null, caches:await caches.keys()}))`);
  if (online.activeState !== 'activated' || !online.caches.includes('mahjong-blast-wonders-v21')) throw new Error(`Unexpected v21 worker state: ${JSON.stringify(online)}`);

  await evaluate(`localStorage.setItem('coke-hungry-mahjong-blast-wonders-v1', ${JSON.stringify(JSON.stringify(savedState))})`);
  await send('Page.reload', { ignoreCache: true });
  await waitFor(async () => evaluate(`document.readyState === 'complete' && !!document.querySelector('#playButton')`), 'seeded Level 2 home');
  const seededHome = await evaluate(`({level:document.querySelector('#homeLevelLabel').textContent, controller:!!navigator.serviceWorker.controller})`);

  // Force a true no-network navigation even when Chromium does not immediately
  // expose the new controller to the first document after registration.
  await send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0, connectionType: 'none' });
  await send('Page.reload', { ignoreCache: true });
  await waitFor(async () => evaluate(`document.readyState === 'complete' && !!document.querySelector('#playButton') && !!navigator.serviceWorker.controller`), 'offline controlled reload');
  const offlineHome = await evaluate(`(async()=>{const cache=await caches.open('mahjong-blast-wonders-v21');const keys=await cache.keys();const gameScript=document.querySelector('script[src*="game.js"]')?.getAttribute('src')||null;return {url:location.href,title:document.title,controller:navigator.serviceWorker.controller?.scriptURL,css:!![...document.styleSheets].find(s=>s.href?.endsWith('/styles.css')),gameScript,gameModuleLoaded:performance.getEntriesByType('resource').some(r=>r.name.includes('game.js?v=21')),cachedFiles:keys.map(r=>new URL(r.url).pathname+new URL(r.url).search)}})()`);
  const homeScreenshot = await screenshot('offline-home-294x640.png');
  await tap(...await evaluate(`(()=>{const r=document.querySelector('#playButton').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`));
  await waitFor(async () => evaluate(`!document.querySelector('#gameScreen').hidden && document.querySelectorAll('#board .tile').length===96 && document.querySelector('#matchesValue').textContent==='2'`), 'offline Level 2 board');
  const opening = await evaluate(`({level:document.querySelector('#levelValue').textContent, score:document.querySelector('#scoreValue').textContent, matches:document.querySelector('#matchesValue').textContent, tileCount:document.querySelectorAll('#board .tile').length, freeCount:document.querySelectorAll('#board .tile.is-open').length})`);
  const openingScreenshot = await screenshot('offline-level-2-opening-294x640.png');

  for (const id of [52, 41]) {
    const point = await evaluate(`(()=>{const r=document.querySelector('[data-tile-id="${id}"]').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`);
    await tap(...point);
  }
  await waitFor(async () => evaluate(`document.querySelector('#scoreValue').textContent==='30' && document.querySelector('#matchesValue').textContent==='3'`), 'offline first pair clear');
  const firstMatch = await evaluate(`({score:document.querySelector('#scoreValue').textContent,matches:document.querySelector('#matchesValue').textContent,remainingTiles:document.querySelectorAll('#board .tile').length,freeCount:document.querySelectorAll('#board .tile.is-open').length})`);
  const matchScreenshot = await screenshot('offline-level-2-after-first-match-294x640.png');
  const workerAtMatch = await evaluate(`navigator.serviceWorker.controller?.scriptURL||null`);
  const result = {
    browser: 'Chrome 158 headless mobile emulation',
    viewportCssPx: [294, 640],
    networkCacheDisabled: true,
    serviceWorker: online,
    seededHome,
    offlineReloadSucceeded: !!offlineHome.controller && offlineHome.css && offlineHome.gameScript,
    offlineHome,
    offlineDocumentResponses: mainDocumentResponses.filter((entry) => entry.url === baseUrl),
    level2Opening: opening,
    firstMatch,
    controlledWorkerAfterOfflineMove: workerAtMatch,
    screenshots: [homeScreenshot, openingScreenshot, matchScreenshot],
    runtimeErrors: errors,
  };
  result.offlineReloadSucceeded = result.offlineReloadSucceeded && offlineHome.gameScript?.endsWith('game.js?v=21') && offlineHome.gameModuleLoaded && offlineHome.cachedFiles.some((path) => path.endsWith('/game.js?v=21')) && offlineHome.cachedFiles.some((path) => path.endsWith('/styles.css'));
  if (!result.offlineReloadSucceeded || opening.tileCount !== 96 || firstMatch.score !== '30' || firstMatch.matches !== '3' || errors.length) {
    throw new Error(`Offline mobile replay failed: ${JSON.stringify(result)}`);
  }
  await writeFile(join(here, 'offline-touch-replay.json'), JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify(result, null, 2));
} finally {
  if (socket) socket.close();
  chrome.kill('SIGTERM');
  server.kill('SIGTERM');
}
