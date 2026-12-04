import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const reviewDirectory = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(reviewDirectory, '../../../..');
const appRoot = path.join(repoRoot, 'tap-tile');
const baseUrl = 'http://127.0.0.1:4261/tap-tile/';
const debugPort = 19307;
const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'tap-tile-pass07-'));
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mime = { '.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.mjs':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.webmanifest':'application/manifest+json' };
const fixture = `
window.__tapTilePass07Seed = () => {
  state.busy = false; state.ended = false; state.tray = []; state.flyingId = null;
  state.tiles.forEach(tile => { tile.taken = false; tile.gone = false; });
  const visible = state.tiles.filter(isAvailable).slice(0, 5);
  if (visible.length !== 5) throw new Error('Need five available tile targets');
  visible.forEach((tile, index) => { tile.typeId = index < 2 ? 'grapes' : 'B'; });
  renderAll();
  const visiblePoint = tile => { const r=document.querySelector('[data-tile-id="'+tile.id+'"]').getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; };
  window.__tapTilePass07Ids = { grapes:visible.slice(0,2).map(tile=>tile.id), letterB:visible.slice(2).map(tile=>tile.id) };
  window.__tapTilePass07MatchStartedAt = null;
  const observer = new MutationObserver(() => { if (ui.tray.classList.contains('matching') && window.__tapTilePass07MatchStartedAt === null) window.__tapTilePass07MatchStartedAt=performance.now(); });
  observer.observe(ui.tray,{attributes:true,attributeFilter:['class']});
  return { level:state.level,total:state.tiles.length,initialAvailable:state.tiles.filter(isAvailable).length,layout:{cols:state.cols,rows:state.rows,tiles:state.tiles.map(({id,row,col,layer,typeId})=>({id,row,col,layer,typeId}))},selected:visible.map(tile=>({id:tile.id,typeId:tile.typeId,point:visiblePoint(tile)})),seed:20261203 };
};
window.__tapTilePass07Snapshot = () => ({
  now:performance.now(),level:state.level,busy:state.busy,ended:state.ended,
  remainingBoardTiles:state.tiles.filter(tile=>!tile.gone&&!tile.taken).length,
  takenTiles:state.tiles.filter(tile=>tile.taken).length,goneTiles:state.tiles.filter(tile=>tile.gone).length,
  tray:state.tray.map(entry=>entry.typeId),trayCount:state.tray.length,
  matching:ui.tray.classList.contains('matching'),particles:ui.particles.querySelectorAll('.particle').length,
  modalOpen:!ui.modal.hidden,available:[...document.querySelectorAll('.tile.available:not(:disabled)')].map(button=>+button.dataset.tileId)
});
window.__tapTilePass07EnableTrace = () => {
  window.__tapTilePass07PointerTrace=[];
  for (const type of ['pointerdown','pointerup','pointercancel']) window.addEventListener(type,event=>window.__tapTilePass07PointerTrace.push({type,pointerType:event.pointerType,timeStampMs:+event.timeStamp.toFixed(2),x:+event.clientX.toFixed(2),y:+event.clientY.toFixed(2)}),true);
};
const __pass07ClearTriple = clearTriple;
clearTriple = (typeId) => {
  if (window.__tapTilePass07HoldMatch && window.__tapTilePass07MatchScheduledAt === null) {
    window.__tapTilePass07MatchScheduledAt = performance.now();
    state.busy = false;
    renderAll();
    setTimeout(() => { state.busy = true; __pass07ClearTriple(typeId); }, 500);
    return true;
  }
  return __pass07ClearTriple(typeId);
};
`;
const server = http.createServer((request,response)=>{
  const pathname=decodeURIComponent(new URL(request.url,baseUrl).pathname);
  const relativePath=pathname.replace(/^\/tap-tile\/?/,'');
  const filePath=path.resolve(appRoot,relativePath||'index.html');
  if(!filePath.startsWith(appRoot+path.sep)&&filePath!==path.join(appRoot,'index.html')){response.writeHead(403).end('Forbidden');return;}
  fs.readFile(filePath,(error,content)=>{
    if(error){response.writeHead(404).end('Not found');return;}
    if(path.basename(filePath)==='index.html')content=Buffer.from(content.toString().replace('./game.js','./game.js?pass07=1'));
    if(path.basename(filePath)==='game.js'){content=Buffer.concat([content,Buffer.from(fixture)]);}
    response.writeHead(200,{'Content-Type':mime[path.extname(filePath)]||'application/octet-stream','Cache-Control':'no-store'});response.end(content);
  });
});
let chrome,socket,targetId,requestId=0;
const pending=new Map(),runtimeErrors=[];
const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++requestId;pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});
const evaluate=async(expression)=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
const waitForDebugger=async()=>{for(let i=0;i<120;i++){try{const list=await(await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();const t=list.find(x=>x.id===targetId);if(t?.webSocketDebuggerUrl)return t.webSocketDebuggerUrl;}catch{}await wait(100);}throw Error('CDP target timeout');};
const waitUntil=async(expression,timeout=8000)=>{const until=Date.now()+timeout;while(Date.now()<until){if(await evaluate(expression))return;await wait(10);}throw Error('Timed out waiting for '+expression);};
const touch=async(type,point)=>{const points=point?[{id:1,x:point.x,y:point.y,radiusX:2,radiusY:2,force:1}]:[];await send('Input.dispatchTouchEvent',{type,touchPoints:points});};
const tapTile=async(id)=>{const point=await evaluate(`(()=>{const b=document.querySelector('[data-tile-id="${id}"]');const r=b.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);const started=await evaluate('performance.now()');await touch('touchStart',point);await wait(45);await touch('touchEnd',null);return{id,point,started};};
const snapshot=()=>evaluate('window.__tapTilePass07Snapshot()');
const screenshot=async(file)=>{const r=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});const bytes=Buffer.from(r.data,'base64');fs.writeFileSync(path.join(reviewDirectory,file),bytes);return crypto.createHash('sha256').update(bytes).digest('hex');};
const measureLayout=()=>evaluate(`(()=>{const rect=e=>{const r=e.getBoundingClientRect();return{x:+r.x.toFixed(2),y:+r.y.toFixed(2),width:+r.width.toFixed(2),height:+r.height.toFixed(2),centerX:+(r.x+r.width/2).toFixed(2),centerY:+(r.y+r.height/2).toFixed(2)}};return{title:rect(document.querySelector('.level-title')),tray:rect(document.querySelector('#tray')),stage:rect(document.querySelector('#boardStage')),board:rect(document.querySelector('#board')),firstTile:rect(document.querySelector('.tile')),tools:[...document.querySelectorAll('.tool-button')].map(rect)}})()`);

try{
 await new Promise(resolve=>server.listen(4261,'127.0.0.1',resolve));
 chrome=spawn(chromePath,['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-allow-origins=*',`--remote-debugging-port=${debugPort}`,`--user-data-dir=${profilePath}`,'about:blank'],{stdio:'ignore'});
 for(let i=0;i<120;i++){try{const r=await fetch(`http://127.0.0.1:${debugPort}/json/new?about:blank`,{method:'PUT'});targetId=(await r.json()).id;break;}catch{await wait(100);}}
 if(!targetId)throw Error('Could not create Chrome page');
 socket=new WebSocket(await waitForDebugger());await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
socket.onmessage=event=>{const m=JSON.parse(event.data);if(m.method==='Runtime.exceptionThrown')runtimeErrors.push(JSON.stringify(m.params.exceptionDetails));if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')runtimeErrors.push(m.params.args.map(a=>a.value||a.description||'').join(' '));if(!m.id||!pending.has(m.id))return;const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);};
 await send('Page.enable');await send('Runtime.enable');await send('Network.enable');await send('Network.setBypassServiceWorker',{bypass:true});await send('Network.setCacheDisabled',{cacheDisabled:true});
 await send('Emulation.setDeviceMetricsOverride',{width:406,height:720,deviceScaleFactor:1,mobile:true,screenWidth:406,screenHeight:720});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 await send('Emulation.setUserAgentOverride',{userAgent:'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.8127.91 Mobile Safari/537.36',platform:'Android'});
 await send('Page.addScriptToEvaluateOnNewDocument',{source:`(()=>{let s=20261203;Math.random=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};})();`});
 await send('Page.navigate',{url:baseUrl});await wait(250);await evaluate("localStorage.setItem('coke-hungry-tap-tile-v1',JSON.stringify({level:3,music:false,sound:false}))");await send('Page.reload',{ignoreCache:true});await waitUntil("document.querySelectorAll('.tile.available').length>0");await wait(250);
 const version=await send('Browser.getVersion');
 await evaluate('window.__tapTilePass07EnableTrace()');
 const seeded=await evaluate('window.__tapTilePass07Seed()');
 const initial=await snapshot();
 const localLayout=await measureLayout();
 const openingSha=await screenshot('local-406x720-board-opening.png');
 const actions=[];
 const grapeIds=await evaluate('window.__tapTilePass07Ids.grapes');
 const letterBIds=await evaluate('window.__tapTilePass07Ids.letterB');
 for(const [index,id] of grapeIds.entries()){
  const tapResult=await tapTile(id);await waitUntil('!window.__tapTilePass07Snapshot().busy');actions.push({...tapResult,label:`Grapes ${index+1}`,state:await snapshot()});
 }
 const twoGrapesSha=await screenshot('local-406x720-two-grapes-in-tray.png');
 for(const [index,id] of letterBIds.slice(0,2).entries()){
  const tapResult=await tapTile(id);await waitUntil('!window.__tapTilePass07Snapshot().busy');actions.push({...tapResult,label:`Letter B ${index+1}`,state:await snapshot()});
 }
 const beforeThirdSha=await screenshot('local-406x720-before-third-letter-b.png');
 await evaluate('window.__tapTilePass07HoldMatch=true;window.__tapTilePass07MatchScheduledAt=null');
 const finalTap=await tapTile(letterBIds[2]);actions.push({...finalTap,label:'Letter B 3 (starts match)',state:'waiting for tray.matching'});
 await waitUntil('window.__tapTilePass07MatchScheduledAt!==null');
 await wait(320);
 const sourceSampleState=await snapshot();
 const sourceSampleFile='local-406x720-source-sample-state.png';
 const sourceSampleSha=await screenshot(sourceSampleFile);
 await waitUntil('document.querySelector("#tray").classList.contains("matching")');
 const clearStart=await evaluate('window.__tapTilePass07MatchStartedAt');
 const clearStartState=await snapshot();
 const matchStartCaptureElapsedMs=await evaluate(`performance.now()-${clearStart}`);
 const matchStartFile='local-406x720-match-start-000ms.png';
 const matchStartSha=await screenshot(matchStartFile);
 const phaseFiles=[];
 for(const offset of [250,500,750]){
  await waitUntil(`performance.now()-${clearStart}>=${offset}`);
  const callElapsedMs=await evaluate(`performance.now()-${clearStart}`);
  const file=`local-406x720-match-clear-${offset}ms.png`;
  const sha256=await screenshot(file);
  const returnedElapsedMs=await evaluate(`performance.now()-${clearStart}`);
  phaseFiles.push({offsetMs:offset,callElapsedMs,returnedElapsedMs,file,sha256,state:await snapshot()});
 }
 await waitUntil(`performance.now()-${clearStart}>=1500`);
 const settledFile='local-406x720-match-clear-1500ms.png';
 const settledSha=await screenshot(settledFile);
 const settledState=await snapshot();
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true,screenWidth:390,screenHeight:844});
 await waitUntil('window.innerWidth===390&&window.innerHeight===844');
 await wait(100);
 const responsiveLayout=await evaluate(`(()=>{const rect=e=>{const r=e.getBoundingClientRect();return{x:+r.x.toFixed(2),y:+r.y.toFixed(2),right:+r.right.toFixed(2),bottom:+r.bottom.toFixed(2),width:+r.width.toFixed(2),height:+r.height.toFixed(2)}};const tray=rect(document.querySelector('#tray'));const controls=[...document.querySelectorAll('.tool-button')].map(rect);return{viewportCssPx:[window.innerWidth,window.innerHeight],documentScrollWidth:document.documentElement.scrollWidth,bodyScrollWidth:document.body.scrollWidth,noHorizontalOverflow:document.documentElement.scrollWidth===window.innerWidth,tray,trayFits:tray.x>=0&&tray.right<=window.innerWidth,controls,controlsFit:controls.every(r=>r.x>=0&&r.right<=window.innerWidth&&r.y>=0&&r.bottom<=window.innerHeight),board:rect(document.querySelector('#board')),gameShell:rect(document.querySelector('#gameShell'))}})()`);
 const responsiveFile='local-390x844-responsive-check.png';
 const responsiveSha=await screenshot(responsiveFile);
 const result={
  capturedAt:new Date().toISOString(),browser:version.product,userAgent:await evaluate('navigator.userAgent'),viewportCssPx:[406,720],deviceScaleFactor:1,mobileTouchEmulation:true,physicalAndroidChrome:false,seed:20261203,localLayout,
  source:{url:'https://www.youtube.com/watch?v=oS9VwToQfDk',videoSha256:'0f6ce7d692302c3348d965f624455c6482efd4e255b041cb374f75c84da808fa',sourceTimeScale:15360,referencePhases:[{seconds:1.5,pts:23040,fullFrameSha256:'016970ceb68017244c4db25e9e0f72a3bc3b5b4d35dafd94d83bc6826fa23df4'},{seconds:1.75,pts:26880,fullFrameSha256:'c9103c2595b5ae8cb982827f2fd287d019b078a64aaf428b9c04689fa742fc7e'},{seconds:2,pts:30720,fullFrameSha256:'53533fa83a2b354782579517ab38dcc92eb26c4b74c08218205faeeeb3b780ac'},{seconds:2.25,pts:34560,fullFrameSha256:'2a0891d71b2d16983d4f980754cd38aabfdc409a105fdae321291ed7b3127bc3'},{seconds:3,pts:46080,fullFrameSha256:'5a8a5e64f8901884a23c8b80b99a2975120c71d897da9c7fd73ff322899c975a'}]},
  stagedState:seeded,initialState:initial,openingCapture:{file:'local-406x720-board-opening.png',sha256:openingSha,state:initial},actions,preMatch:{file:'local-406x720-before-third-letter-b.png',sha256:beforeThirdSha,state:await snapshot()},sourceSample:{file:sourceSampleFile,sha256:sourceSampleSha,state:sourceSampleState,matchScheduledAtMs:await evaluate('window.__tapTilePass07MatchScheduledAt')},
  matchingStartedAtMs:clearStart,matchingState:clearStartState,matchStartCapture:{offsetMs:matchStartCaptureElapsedMs,file:matchStartFile,sha256:matchStartSha},burstPhases:phaseFiles,
  twoGrapesCapture:{file:'local-406x720-two-grapes-in-tray.png',sha256:twoGrapesSha},settled:{file:settledFile,sha256:settledSha,state:settledState},responsiveCheck:{file:responsiveFile,sha256:responsiveSha,...responsiveLayout},pointerTrace:await evaluate('window.__tapTilePass07PointerTrace'),runtimeErrors
 };
 fs.writeFileSync(path.join(reviewDirectory,'touch-replay.json'),JSON.stringify(result,null,2)+'\n');
 console.log(JSON.stringify({browser:result.browser,viewport:result.viewportCssPx,seeded:{level:seeded.level,total:seeded.total,initialAvailable:seeded.initialAvailable,layout:{cols:seeded.layout.cols,rows:seeded.layout.rows,basePositions:seeded.layout.tiles.filter(tile=>tile.layer===0).length,upperLayerTiles:seeded.layout.tiles.filter(tile=>tile.layer>0).length}},actions:actions.map(a=>({label:a.label,id:a.id,point:a.point,state:a.state&&typeof a.state==='object'?{tray:a.state.tray,matching:a.state.matching,remaining:a.state.remainingBoardTiles}:a.state})),burst:phaseFiles.map(p=>({offsetMs:p.offsetMs,callElapsedMs:p.callElapsedMs,sha256:p.sha256,tray:p.state.tray,particles:p.state.particles})),settled:{tray:settledState.tray,remainingBoardTiles:settledState.remainingBoardTiles,particles:settledState.particles,modalOpen:settledState.modalOpen},responsiveCheck:result.responsiveCheck,runtimeErrors},null,2));
}finally{if(socket)socket.close();if(chrome)chrome.kill('SIGKILL');await new Promise(resolve=>server.close(resolve));await wait(250);try{fs.rmSync(profilePath,{recursive:true,force:true,maxRetries:8,retryDelay:150});}catch{}}
