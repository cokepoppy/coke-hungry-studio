import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const out = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(out, '../../../..');
const app = path.join(root, 'block-journey');
const httpPort = 4187;
const cdpPort = 20048;
const viewportWidth = Number(process.env.BJ_PASS09_WIDTH || 390);
const viewportHeight = Number(process.env.BJ_PASS09_HEIGHT || 844);
const url = `http://127.0.0.1:${httpPort}/block-journey/`;
const useServiceWorker = process.env.BJ_PASS09_USE_SW === '1';
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'bj-hub-pass09-'));
const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const mime = { '.css':'text/css', '.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.svg':'image/svg+xml', '.webmanifest':'application/manifest+json' };
const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, url).pathname);
  const rel = pathname.replace(/^\/block-journey\/?/, '') || 'index.html';
  const file = path.resolve(app, rel);
  if (!file.startsWith(`${app}${path.sep}`) && file !== path.join(app, 'index.html')) return res.writeHead(403).end();
  fs.readFile(file, (error, data) => {
    if (error) return res.writeHead(404).end();
    res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream', 'Cache-Control':'no-store' }).end(data);
  });
});
let chrome;
let socket;
let id = 0;
const pending = new Map();
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const send = (method, params={}) => new Promise((resolve, reject) => {
  const requestId = ++id;
  pending.set(requestId, { resolve, reject });
  socket.send(JSON.stringify({ id: requestId, method, params }));
});
const evalValue = async (expression) => {
  const value = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (value.exceptionDetails) throw new Error(value.exceptionDetails.exception?.description || value.exceptionDetails.text);
  return value.result.value;
};

try {
  await new Promise((resolve) => server.listen(httpPort, '127.0.0.1', resolve));
  chrome = spawn(chromePath, ['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-allow-origins=*',`--remote-debugging-port=${cdpPort}`,`--user-data-dir=${profile}`,'about:blank'], { stdio:'ignore' });
  let target;
  for (let attempt=0;attempt<120&&!target;attempt++) {
    try { target=(await (await fetch(`http://127.0.0.1:${cdpPort}/json/new?about:blank`,{method:'PUT'})).json()); } catch {}
    if (!target) await pause(100);
  }
  if (!target?.id) throw new Error('Could not create CDP tab');
  let wsUrl;
  for (let attempt=0;attempt<120&&!wsUrl;attempt++) {
    try { wsUrl=(await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json()).find((x)=>x.id===target.id)?.webSocketDebuggerUrl; } catch {}
    if (!wsUrl) await pause(100);
  }
  socket = new WebSocket(wsUrl);
  await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
  socket.onmessage=(event)=>{
    const message=JSON.parse(event.data);
    if (!message.id || !pending.has(message.id)) return;
    const request=pending.get(message.id); pending.delete(message.id);
    message.error?request.reject(new Error(message.error.message)):request.resolve(message.result);
  };
  await send('Page.enable'); await send('Runtime.enable');
  await send('Network.enable');
  await send('Network.setBypassServiceWorker',{bypass:!useServiceWorker});
  await send('Emulation.setDeviceMetricsOverride',{width:viewportWidth,height:viewportHeight,deviceScaleFactor:1,mobile:true,screenWidth:viewportWidth,screenHeight:viewportHeight});
  await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  await send('Page.navigate',{url:useServiceWorker?url:`${url}?fidelityReplay=1`});
  await pause(700);
  let cacheVerification=null;
  if(useServiceWorker){
    let worker=await evalValue("(async()=>({controller:Boolean(navigator.serviceWorker?.controller),cacheNames:await caches.keys()}))()");
    if(!worker.controller){await send('Page.reload',{ignoreCache:true});await pause(650);worker=await evalValue("(async()=>({controller:Boolean(navigator.serviceWorker?.controller),cacheNames:await caches.keys()}))()");}
    if(!worker.controller||!worker.cacheNames.includes('block-journey-shell-v26'))throw new Error(`Expected v26 controller/cache, got ${JSON.stringify(worker)}`);
    cacheVerification=await evalValue("(async()=>({url:location.href,title:document.title,serviceWorkerType:typeof navigator.serviceWorker,controller:Boolean(navigator.serviceWorker?.controller),controllerScriptURL:navigator.serviceWorker?.controller?.scriptURL||null,cacheType:typeof window.caches,cacheNames:window.caches?await window.caches.keys():[],stylesheet:document.querySelector('link[rel=stylesheet]')?.getAttribute('href'),homeVisible:Boolean(document.getElementById('homeScreen')&&!document.getElementById('homeScreen').classList.contains('is-hidden'))}))()");
    if(!cacheVerification.controller||!cacheVerification.cacheNames.includes('block-journey-shell-v26')||!cacheVerification.homeVisible||!cacheVerification.stylesheet?.includes('v=25'))throw new Error(`Fresh service-worker shell check failed: ${JSON.stringify(cacheVerification)}`);
  }
  await evalValue('localStorage.clear();sessionStorage.clear()');
  const homeDetails=await evalValue(`(()=>{const ids=['homeScreen','home-title','journey-mark','home-actions','startJourneyButton','startClassicButton'];return Object.fromEntries(ids.map((id)=>{const el=document.getElementById(id)||document.querySelector('.'+id);if(!el)return[id,null];const r=el.getBoundingClientRect();const s=getComputedStyle(el);return[id,{rect:{x:r.x,y:r.y,width:r.width,height:r.height},font:s.font,color:s.color,background:s.backgroundColor,hidden:el.hidden}]}))})()`);
  const homeShot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
  const viewportName=`${viewportWidth}x${viewportHeight}`;
  fs.writeFileSync(path.join(out,`local-home-${viewportName}.png`),Buffer.from(homeShot.data,'base64'));
  const playRect=await evalValue("document.getElementById('startJourneyButton').getBoundingClientRect().toJSON()");
  const playPoint={x:playRect.x+playRect.width/2,y:playRect.y+playRect.height/2};
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:1,x:playPoint.x,y:playPoint.y,radiusX:2,radiusY:2,force:1}]});
  await pause(50);
  await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await pause(200);
  const details=await evalValue(`(()=>{const ids=['journeyHub','journeyHubBack','journey-hub-title','journey-hub-scene','journeyLevelButton'];return Object.fromEntries(ids.map((id)=>{const el=document.getElementById(id)||document.querySelector('.'+id);if(!el)return[id,null];const r=el.getBoundingClientRect();const s=getComputedStyle(el);return[id,{rect:{x:r.x,y:r.y,width:r.width,height:r.height},font:s.font,color:s.color,background:s.backgroundColor,hidden:el.hidden}]}))})()`);
  const screenshot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
  fs.writeFileSync(path.join(out,`local-hub-${viewportName}.png`),Buffer.from(screenshot.data,'base64'));
  const backRect=await evalValue("document.getElementById('journeyHubBack').getBoundingClientRect().toJSON()");
  const backPoint={x:backRect.x+backRect.width/2,y:backRect.y+backRect.height/2};
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:1,x:backPoint.x,y:backPoint.y,radiusX:2,radiusY:2,force:1}]});
  await pause(50);
  await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  const navigation=await evalValue("({homeVisible:!document.getElementById('homeScreen').classList.contains('is-hidden'),hubHidden:document.getElementById('journeyHub').hidden,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight})");
  if(!navigation.homeVisible||!navigation.hubHidden||navigation.scrollWidth>viewportWidth||navigation.scrollHeight>viewportHeight) throw new Error(`Mobile menu navigation failed: ${JSON.stringify(navigation)}`);
  const classicRect=await evalValue("document.getElementById('startClassicButton').getBoundingClientRect().toJSON()");
  const classicPoint={x:classicRect.x+classicRect.width/2,y:classicRect.y+classicRect.height/2};
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:1,x:classicPoint.x,y:classicPoint.y,radiusX:2,radiusY:2,force:1}]});
  await pause(50);
  await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await pause(180);
  const classicLaunch=await evalValue("({homeHidden:document.getElementById('homeScreen').classList.contains('is-hidden'),hubHidden:document.getElementById('journeyHub').hidden,boardRect:document.getElementById('boardCanvas').getBoundingClientRect().toJSON(),score:document.getElementById('scoreValue')?.textContent||document.getElementById('score')?.textContent||null,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight})");
  if(!classicLaunch.homeHidden||!classicLaunch.hubHidden||classicLaunch.boardRect.width<=0||classicLaunch.scrollWidth>viewportWidth||classicLaunch.scrollHeight>viewportHeight) throw new Error(`Classic menu launch failed: ${JSON.stringify(classicLaunch)}`);
  const classicShot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
  fs.writeFileSync(path.join(out,`local-classic-start-${viewportName}.png`),Buffer.from(classicShot.data,'base64'));
  fs.writeFileSync(path.join(out,`local-hub-layout-${viewportName}.json`),JSON.stringify({url,viewportCssPx:[viewportWidth,viewportHeight],dpr:1,useServiceWorker,cacheVerification,homeDetails,hubDetails:details,touchNavigation:{journeyButton:playPoint,hubBackButton:backPoint,result:navigation},classicEntry:{button:classicPoint,result:classicLaunch}},null,2)+'\n');
  console.log(JSON.stringify({viewportCssPx:[viewportWidth,viewportHeight],useServiceWorker,cacheVerification,homeDetails,hubDetails:details,touchNavigation:navigation,classicLaunch,screenshots:[`local-home-${viewportName}.png`,`local-hub-${viewportName}.png`,`local-classic-start-${viewportName}.png`]},null,2));
} finally {
  if(socket)socket.close();
  if(chrome)chrome.kill('SIGKILL');
  await new Promise((resolve)=>server.close(resolve));
  fs.rmSync(profile,{recursive:true,force:true,maxRetries:8,retryDelay:150});
}
