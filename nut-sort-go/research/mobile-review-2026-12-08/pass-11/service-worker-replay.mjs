import { spawn } from 'node:child_process';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const here = dirname(fileURLToPath(import.meta.url));
const appDir = resolve(here, '../../../..');
const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const profile = '/tmp/nut-sort-pass11-sw-profile';
await rm(profile, { recursive: true, force: true });
await mkdir(profile, { recursive: true });
const server = spawn('python3', ['-m', 'http.server', '8771', '--bind', '127.0.0.1'], { cwd: join(appDir, 'nut-sort-go'), stdio: 'ignore' });
const chrome = spawn(chromePath, [
  '--headless=new', '--no-first-run', '--no-default-browser-check',
  '--remote-debugging-port=0', `--user-data-dir=${profile}`,
  '--disable-background-networking', '--disable-component-update', '--disable-gpu',
], { stdio: 'ignore' });

let socket;
let nextId = 1;
const pending = new Map();
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitFor(fn, label, timeoutMs = 10000) {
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
  const promise = new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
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
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.text);
  return response.result?.value;
}

try {
  await waitFor(async () => { try { return (await fetch('http://127.0.0.1:8771/')).ok; } catch { return false; } }, 'local server');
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
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const slot = pending.get(message.id);
      pending.delete(message.id);
      slot.resolve(message);
    }
  });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await send('Page.navigate', { url: 'http://127.0.0.1:8771/' });
  await waitFor(async () => evaluate(`document.readyState === 'complete' && !!document.querySelector('#playButton')`), 'first page load');
  const online = await waitFor(async () => evaluate(`navigator.serviceWorker.controller ? {controller:navigator.serviceWorker.controller.scriptURL} : null`), 'service worker control');
  const cacheNames = await evaluate('caches.keys()');
  const cacheStatus = await evaluate(`(async()=>({
    controller:navigator.serviceWorker.controller?.scriptURL,
    css:!!await caches.match(new URL('./styles.css',location.href).href),
    game:!!await caches.match(new URL('./game.js',location.href).href),
    boltHardware:!!await caches.match(new URL('./assets/nut-sort/bolt-hardware.png',location.href).href),
    boltTip:!!await caches.match(new URL('./assets/nut-sort/bolt-tip.png',location.href).href),
    progressToken:!!await caches.match(new URL('./assets/nut-sort/progress-token.png',location.href).href),
    nutSprites:await Promise.all(['red','yellow','green','cyan'].map(async color=>!!await caches.match(new URL('./assets/nut-sort/nut-'+color+'.png',location.href).href)))
  }))()`);
  await send('Network.enable');
  await send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0, connectionType: 'none' });
  await send('Page.reload', { ignoreCache: true });
  await waitFor(async () => evaluate(`document.readyState === 'complete' && !!document.querySelector('#playButton') && !!document.querySelector('#gameScreen')`), 'offline reload');
  const offline = await evaluate(`({href:location.href,title:document.querySelector('#homeLevel').textContent,cssLoaded:[...document.styleSheets].some(s=>s.href&&s.href.endsWith('/styles.css')),scriptLoaded:!!document.querySelector('script[src$="game.js"]'),controller:navigator.serviceWorker.controller?.scriptURL})`);
  const shot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: false });
  const screenshot = Buffer.from(shot.data, 'base64');
  await writeFile(join(here, 'pass11-offline-reload-390x844.png'), screenshot);
  const result = {
    browser: 'Chrome headless mobile emulation',
    viewportCssPx: [390, 844],
    online: { controller: online.controller, caches: cacheNames, cachedAssets: cacheStatus },
    offlineNavigationSucceeded: offline.href === 'http://127.0.0.1:8771/' && offline.cssLoaded && offline.scriptLoaded && !!offline.controller,
    offline,
    screenshot: { file: 'pass11-offline-reload-390x844.png', sha256: createHash('sha256').update(screenshot).digest('hex') },
  };
  await writeFile(join(here, 'service-worker-replay.json'), JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify(result, null, 2));
} finally {
  if (socket) socket.close();
  chrome.kill('SIGTERM');
  server.kill('SIGTERM');
}
