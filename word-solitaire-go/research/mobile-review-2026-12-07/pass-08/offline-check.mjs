const port = Number(process.env.CHROME_DEBUG_PORT || 19279);
const appUrl = process.env.WORD_SOLITAIRE_URL || 'http://127.0.0.1:18139/';
const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const page = targets.find((item) => item.type === 'page');
if (!page) throw new Error('Headless Chrome page target was not found');
const socket = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
let nextId = 0;
const pending = new Map();
socket.addEventListener('message', ({ data }) => {
  const message = JSON.parse(data);
  if (!message.id || !pending.has(message.id)) return;
  const callback = pending.get(message.id); pending.delete(message.id);
  message.error ? callback.reject(new Error(message.error.message)) : callback.resolve(message.result || {});
});
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++nextId; pending.set(id, { resolve, reject }); socket.send(JSON.stringify({ id, method, params }));
});
const evaluate = async (expression) => {
  const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
  return result.result?.value;
};
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const waitFor = async (expression) => {
  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    if (await evaluate(expression)) return;
    await sleep(100);
  }
  throw new Error(`Timed out waiting for ${expression}`);
};
await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
await send('Network.setBypassServiceWorker', { bypass: false });
await send('Page.navigate', { url: appUrl });
await waitFor('document.readyState === "complete" && !!document.querySelector("#tableau")');
const online = await evaluate(`(async()=>{
  const registration=await navigator.serviceWorker.ready;
  const keys=await caches.keys();
  const cache=await caches.open('word-solitaire-go-shell-v10');
  const paths=(await cache.keys()).map((request)=>new URL(request.url).pathname);
  return {controlled:Boolean(navigator.serviceWorker.controller),activeScript:registration.active?.scriptURL||null,caches:keys,cachedPaths:paths,gameJs:paths.some((path)=>path.endsWith('/game.js')),styles:paths.some((path)=>path.endsWith('/styles.css'))};
})()`);
if (!online.controlled || !online.caches.includes('word-solitaire-go-shell-v10') || !online.gameJs || !online.styles) {
  throw new Error(`v9 shell cache is incomplete: ${JSON.stringify(online)}`);
}
await send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
await send('Page.navigate', { url: appUrl });
await waitFor('document.readyState === "complete" && !!document.querySelector("#tableau")');
const offline = await evaluate('({ready:document.readyState === "complete",controlled:Boolean(navigator.serviceWorker.controller),level:document.querySelector("#levelValue")?.textContent||null,stock:document.querySelector("#stockSlot")?.getAttribute("aria-label")||null,trayWidth:getComputedStyle(document.querySelector(".stock-tray")).width})');
await send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
console.log(JSON.stringify({ online, offline }, null, 2));
socket.close();
