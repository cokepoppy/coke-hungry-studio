const targets = await (await fetch('http://127.0.0.1:19264/json/list')).json();
const page = targets.find((item) => item.type === 'page');
if (!page) throw new Error('Headless Chrome page target was not found');
const socket = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
let commandId = 0;
const pending = new Map();
socket.onmessage = ({ data }) => {
  const message = JSON.parse(data);
  if (!message.id || !pending.has(message.id)) return;
  const callbacks = pending.get(message.id); pending.delete(message.id);
  message.error ? callbacks.reject(new Error(message.error.message)) : callbacks.resolve(message.result);
};
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++commandId; pending.set(id, { resolve, reject }); socket.send(JSON.stringify({ id, method, params }));
});
const evaluate = async (expression) => {
  const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
  return result.result.value;
};
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
await send('Network.setBypassServiceWorker', { bypass: false });
await send('Page.reload', { ignoreCache: true });
await wait(700);
const serviceWorker = await evaluate(`(async()=>{
  const registration=await navigator.serviceWorker.ready;
  const keys=await caches.keys();
  const cache=await caches.open('word-solitaire-go-shell-v3');
  return {activeScript:registration.active?.scriptURL||null, controlled:Boolean(navigator.serviceWorker.controller), caches:keys, cachedPaths:(await cache.keys()).map((request)=>new URL(request.url).pathname), gameJsCached:Boolean(await cache.match('./game.js'))};
})()`);
await send('Page.navigate', { url: 'http://127.0.0.1:8125/' });
await wait(350);
const controlled = await evaluate(`({controller:Boolean(navigator.serviceWorker.controller),level:document.querySelector('#levelValue')?.textContent||null})`);
let offline = null;
try {
  await send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  await send('Page.navigate', { url: 'http://127.0.0.1:8125/' });
  await wait(600);
  offline = await evaluate(`({bodyReady:document.readyState === 'complete',controller:Boolean(navigator.serviceWorker.controller),level:document.querySelector('#levelValue')?.textContent||null,tableau:Boolean(document.querySelector('#tableau'))})`);
} catch (error) {
  offline = { error: error.message };
} finally {
  await send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
}
const report = { serviceWorker, controlled, offline };
console.log(JSON.stringify(report, null, 2));
socket.close();
