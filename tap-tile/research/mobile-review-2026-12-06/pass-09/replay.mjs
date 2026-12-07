import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const reportDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(reportDir, '../../../..');
const appRoot = path.join(repoRoot, 'tap-tile');
const baseUrl = 'http://127.0.0.1:4263/tap-tile/';
const debugPort = 19309;
const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'tap-tile-pass09-'));
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mime = { '.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.mjs':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.webmanifest':'application/manifest+json' };
const fixture = `
window.__pass09Snapshot=()=>({level:state.level,busy:state.busy,ended:state.ended,undoCount:state.undoCount,remaining:state.tiles.filter(t=>!t.gone&&!t.taken).length,tiles:state.tiles.length,tray:state.tray.map(e=>e.typeId),matching:ui.tray.classList.contains('matching'),particles:ui.particles.querySelectorAll('.particle').length});
window.__pass09TileState=id=>{const tile=state.tiles.find(t=>t.id===id);return tile?{id,taken:tile.taken,gone:tile.gone,available:isAvailable(tile)}:null;};
window.__pass09HoldNextMatch=true;window.__pass09PreMatchReady=false;
const __pass09OriginalClear=clearTriple;clearTriple=(typeId)=>{if(window.__pass09HoldNextMatch){window.__pass09HoldNextMatch=false;state.busy=false;renderAll();window.__pass09PreMatchReady=true;setTimeout(()=>{state.busy=true;const nativeTimeout=window.setTimeout;window.setTimeout=(callback,delay,...args)=>nativeTimeout(callback,delay===360?1800:delay,...args);try{__pass09OriginalClear(typeId);}finally{window.setTimeout=nativeTimeout;}},3000);return true;}return __pass09OriginalClear(typeId);};
window.__pass09StageSourceSequence=()=>{state.busy=false;state.ended=false;state.tray=[{tileId:-1,typeId:'grapes',pickOrder:-2},{tileId:-2,typeId:'B',pickOrder:-1}];state.pickSequence=0;window.__pass09HoldNextMatch=true;const points=[[176,213],[336,214],[361,184]];const types=['B','grapes','B'];const firstId=Math.max(...state.tiles.map(t=>t.id))+1;window.__pass09TargetIds=points.map((p,i)=>firstId+i);for(let i=0;i<points.length;i++){const [x,y]=points[i];state.tiles.push({id:firstId+i,row:100+i,col:100,layer:2,gone:false,taken:false,typeId:types[i],x,y,sourceCenter:true,pass09Synthetic:true});}renderAll();return{targets:window.__pass09TargetIds.map((id,i)=>({id,typeId:types[i],sourceCenter:points[i]})),initial:window.__pass09Snapshot()};};
window.__pass09Trace=[];for(const type of ['pointerdown','pointerup','pointercancel'])window.addEventListener(type,e=>window.__pass09Trace.push({type,pointerType:e.pointerType,x:+e.clientX.toFixed(2),y:+e.clientY.toFixed(2),timeMs:+e.timeStamp.toFixed(2)}),true);
`;

const server = http.createServer((request,response)=>{
  const pathname=decodeURIComponent(new URL(request.url,baseUrl).pathname);
  const relativePath=pathname.replace(/^\/tap-tile\/?/,'');
  const filePath=path.resolve(appRoot,relativePath||'index.html');
  if(!filePath.startsWith(appRoot+path.sep)&&filePath!==path.join(appRoot,'index.html')){response.writeHead(403).end('Forbidden');return;}
  fs.readFile(filePath,(error,content)=>{
    if(error){response.writeHead(404).end('Not found');return;}
    if(path.basename(filePath)==='game.js')content=Buffer.concat([content,Buffer.from(fixture)]);
    response.writeHead(200,{'Content-Type':mime[path.extname(filePath)]||'application/octet-stream','Cache-Control':'no-store'});response.end(content);
  });
});
let chrome,socket,targetId,requestId=0;
const pending=new Map(),runtimeErrors=[];
const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++requestId;pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});
const evaluate=async(expression)=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
const waitForDebugger=async()=>{for(let i=0;i<120;i++){try{const list=await(await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();const t=list.find(x=>x.id===targetId);if(t?.webSocketDebuggerUrl)return t.webSocketDebuggerUrl;}catch{}await wait(100);}throw Error('CDP target timeout');};
const waitUntil=async(expression,timeout=8000)=>{const until=Date.now()+timeout;while(Date.now()<until){if(await evaluate(expression))return;await wait(15);}throw Error('Timed out waiting for '+expression);};
const touch=async(type,point)=>{const points=point?[{id:1,x:point.x,y:point.y,radiusX:2,radiusY:2,force:1}]:[];await send('Input.dispatchTouchEvent',{type,touchPoints:points});};
const tapTile=async(id)=>{const point=await evaluate(`(()=>{const b=document.querySelector('[data-tile-id="${id}"]');const r=b.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);const started=await evaluate('performance.now()');await touch('touchStart',point);await wait(45);await touch('touchEnd',null);return{id,point,started};};
const tapButton=async(id)=>{const point=await evaluate(`(()=>{const b=document.getElementById('${id}');const r=b.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);await touch('touchStart',point);await wait(45);await touch('touchEnd',null);return{id,point};};
const snapshot=()=>evaluate('window.__pass09Snapshot()');
const screenshot=async(name)=>{const r=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});const bytes=Buffer.from(r.data,'base64');fs.writeFileSync(path.join(reportDir,name),bytes);return{file:name,sha256:crypto.createHash('sha256').update(bytes).digest('hex')};};
const rects=()=>evaluate(`(()=>{const rect=e=>{const r=e.getBoundingClientRect();return{x:+r.x.toFixed(2),y:+r.y.toFixed(2),right:+r.right.toFixed(2),bottom:+r.bottom.toFixed(2),width:+r.width.toFixed(2),height:+r.height.toFixed(2)}};return{viewport:[innerWidth,innerHeight],scrollWidth:document.documentElement.scrollWidth,stage:rect(document.querySelector('#boardStage')),board:rect(document.querySelector('#board')),tiles:[...document.querySelectorAll('.tile')].map(rect)}})()`);
async function runSequence(width,height,prefix){
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true,screenWidth:width,screenHeight:height});
  await send('Page.navigate',{url:baseUrl});
  await waitUntil("window.__pass09Snapshot().level===3&&window.__pass09Snapshot().tiles===48");
  const staged=await evaluate('window.__pass09StageSourceSequence()');
  const captures={start:await screenshot(`${prefix}-start.png`)};
  const actions=[];
  const expected=[['grapes','B','B'],['grapes','grapes','B','B'],['grapes','grapes','B','B','B']];
  for(let i=0;i<3;i++){
    const id=staged.targets[i].id;
    const action=await tapTile(id);
    if(i<2){await waitUntil('!window.__pass09Snapshot().busy');const current=await snapshot();if(JSON.stringify(current.tray)!==JSON.stringify(expected[i]))throw Error(`Tray after pick ${i+1}: ${JSON.stringify(current.tray)}`);captures[`afterPick${i+1}`]=await screenshot(`${prefix}-after-pick-${i+1}.png`);actions.push({...action,sourceCenter:staged.targets[i].sourceCenter,state:current});if(i===0){const undoTouch=await tapButton('undoButton');await waitUntil('!window.__pass09Snapshot().busy');const restored=await snapshot();const restoredTile=await evaluate(`window.__pass09TileState(${id})`);if(JSON.stringify(restored.tray)!==JSON.stringify(['grapes','B'])||!restoredTile||restoredTile.taken||!restoredTile.available)throw Error(`Grouped undo did not restore the latest B tile: ${JSON.stringify({restored,restoredTile})}`);captures.afterUndo=await screenshot(`${prefix}-after-grouped-undo.png`);actions.push({label:'Undo latest grouped B',...undoTouch,state:restored,restoredTile});const repick=await tapTile(id);await waitUntil('!window.__pass09Snapshot().busy');const repicked=await snapshot();if(JSON.stringify(repicked.tray)!==JSON.stringify(['grapes','B','B']))throw Error(`Repick after undo: ${JSON.stringify(repicked.tray)}`);actions.push({label:'Retap restored B',...repick,sourceCenter:staged.targets[i].sourceCenter,state:repicked});}}
    else {await waitUntil('window.__pass09PreMatchReady');const preMatch=await snapshot();if(JSON.stringify(preMatch.tray)!==JSON.stringify(expected[i]))throw Error(`Tray before match: ${JSON.stringify(preMatch.tray)}`);captures.preMatch=await screenshot(`${prefix}-pre-match-five-tray.png`);actions.push({...action,sourceCenter:staged.targets[i].sourceCenter,state:preMatch});try{await waitUntil("document.querySelector('#tray').classList.contains('matching')");}catch{throw Error(`No match triggered after final tap: ${JSON.stringify(await snapshot())}; pointers=${JSON.stringify(await evaluate('window.__pass09Trace'))}`);}const matching=await snapshot();if(JSON.stringify(matching.tray)!==JSON.stringify(expected[i]))throw Error(`Tray during clear: ${JSON.stringify(matching.tray)}`);await wait(175);captures.matchBurst=await screenshot(`${prefix}-match-burst-175ms.png`);await waitUntil("!window.__pass09Snapshot().busy&&window.__pass09Snapshot().tray.length===2");const settled=await snapshot();if(JSON.stringify(settled.tray)!==JSON.stringify(['grapes','grapes']))throw Error(`Tray after clear: ${JSON.stringify(settled.tray)}`);captures.settled=await screenshot(`${prefix}-after-clear.png`);}
  }
  const layout=await rects();
  return{viewport:{width,height},staged,actions,captures,settled:await snapshot(),layout,pointerTrace:await evaluate('window.__pass09Trace')};
}

try{
  await new Promise(resolve=>server.listen(4263,'127.0.0.1',resolve));
  chrome=spawn(chromePath,['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-allow-origins=*',`--remote-debugging-port=${debugPort}`,`--user-data-dir=${profilePath}`,'about:blank'],{stdio:'ignore'});
  for(let i=0;i<120;i++){try{const r=await fetch(`http://127.0.0.1:${debugPort}/json/new?about:blank`,{method:'PUT'});targetId=(await r.json()).id;break;}catch{await wait(100);}}
  if(!targetId)throw Error('Could not create Chrome page');
  socket=new WebSocket(await waitForDebugger());await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
  socket.onmessage=event=>{const m=JSON.parse(event.data);if(m.method==='Runtime.exceptionThrown')runtimeErrors.push(JSON.stringify(m.params.exceptionDetails));if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')runtimeErrors.push(m.params.args.map(a=>a.value||a.description||'').join(' '));if(!m.id||!pending.has(m.id))return;const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);};
  await send('Page.enable');await send('Runtime.enable');await send('Network.enable');await send('Network.setBypassServiceWorker',{bypass:true});await send('Network.setCacheDisabled',{cacheDisabled:true});
  await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  await send('Emulation.setUserAgentOverride',{userAgent:'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.8127.91 Mobile Safari/537.36',platform:'Android'});
  await send('Page.addScriptToEvaluateOnNewDocument',{source:`(()=>{let s=20261206;Math.random=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};})();`});
  await send('Page.navigate',{url:baseUrl});await waitUntil('document.readyState==="complete"');await evaluate("localStorage.setItem('coke-hungry-tap-tile-v1',JSON.stringify({level:3,music:false,sound:false}))");
  const browser=await send('Browser.getVersion');
  const runs=[];
  runs.push(await runSequence(406,720,'local-406x720'));
  runs.push(await runSequence(390,844,'local-390x844'));
  const result={capturedAt:new Date().toISOString(),browser:browser.product,userAgent:await evaluate('navigator.userAgent'),dpr:1,mobileTouchEmulation:true,physicalAndroidChrome:false,source:{url:'https://www.youtube.com/watch?v=oS9VwToQfDk',videoSha256:'0f6ce7d692302c3348d965f624455c6482efd4e255b041cb374f75c84da808fa',width:1280,height:720,fps:60,portraitCrop:{x:437,y:0,width:406,height:720},timeScale:15360,frames:[{pts:0,meaning:'clip begins with Grapes,B in tray'},{pts:6144,meaning:'Letter B leaves board'},{pts:7680,meaning:'tray shows G,B,B'},{pts:15360,meaning:'second Grapes pickup / G,G,B,B sequence'},{pts:23040,meaning:'pre-match tray G,G,B,B,B'},{pts:26880,meaning:'B match burst visible'},{pts:30720,meaning:'burst settled, tray G,G'}]},runs,runtimeErrors};
  fs.writeFileSync(path.join(reportDir,'touch-replay.json'),JSON.stringify(result,null,2)+'\n');
  console.log(JSON.stringify({browser:result.browser,runs:runs.map(r=>({viewport:r.viewport,tray:r.settled.tray,tiles:r.settled.tiles,remaining:r.settled.remaining,scrollWidth:r.layout.scrollWidth,targets:r.staged.targets,actions:r.actions,pointerEvents:r.pointerTrace.length,captures:r.captures})),runtimeErrors},null,2));
}finally{if(socket)socket.close();if(chrome)chrome.kill('SIGKILL');await new Promise(resolve=>server.close(resolve));await wait(250);try{fs.rmSync(profilePath,{recursive:true,force:true,maxRetries:8,retryDelay:150});}catch{}}
