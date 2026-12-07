import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const appRoot = path.resolve('block-blast-lite');
const outDir = path.dirname(new URL(import.meta.url).pathname);
const stage = process.env.STAGE || 'before';
const height = Number(process.env.HEIGHT || 640);
const port = 4260;
const debugPort = 19340;
const baseUrl = 'http://127.0.0.1:4260/block-blast-lite/';
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'bb-lite-pass06-'));
const gameSource = process.env.GAME_JS_PATH ? fs.readFileSync(process.env.GAME_JS_PATH) : null;
const fixture = `\nwindow.__bbLiteReview={state,PALETTE,drawBoard,renderTray};\n`;
const mime = { '.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.json':'application/json' };
const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, baseUrl).pathname);
  const relative = pathname.replace(/^\/block-blast-lite\/?/, '') || 'index.html';
  const file = path.resolve(appRoot, relative);
  if (!file.startsWith(appRoot + path.sep)) { res.writeHead(403).end(); return; }
  fs.readFile(file, (error, bytes) => {
    if (error) { res.writeHead(404).end(); return; }
    if (path.basename(file) === 'game.js') bytes = Buffer.concat([gameSource || bytes, Buffer.from(fixture)]);
    res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(bytes);
  });
});

let chrome, socket, targetId, id = 0;
const pending = new Map();
const errors = [];
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const requestId = ++id;
  pending.set(requestId, { resolve, reject });
  socket.send(JSON.stringify({ id: requestId, method, params }));
});
const evaluate = async expression => {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
  return result.result?.value;
};
const until = async (expression, timeoutMs = 12000) => {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    if (await evaluate(expression)) return;
    await wait(50);
  }
  throw new Error('Timed out waiting for ' + expression);
};

try {
  await fs.promises.mkdir(outDir, { recursive: true });
  await new Promise(resolve => server.listen(port, '127.0.0.1', resolve));
  chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
    '--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-allow-origins=*',
    `--remote-debugging-port=${debugPort}`,`--user-data-dir=${profile}`,'about:blank'
  ], { stdio: 'ignore' });
  for (let i=0; i<120; i++) {
    try {
      const response = await fetch(`http://127.0.0.1:${debugPort}/json/new?about:blank`, { method: 'PUT' });
      targetId = (await response.json()).id;
      break;
    } catch { await wait(100); }
  }
  if (!targetId) throw new Error('Chrome DevTools target was not created');
  for (let i=0; i<120; i++) {
    try {
      const targets = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
      const target = targets.find(item => item.id === targetId);
      if (target?.webSocketDebuggerUrl) { socket = new WebSocket(target.webSocketDebuggerUrl); break; }
    } catch {}
    await wait(100);
  }
  if (!socket) throw new Error('Chrome DevTools websocket was not found');
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
  socket.addEventListener('message', event => {
    const msg = JSON.parse(String(event.data));
    if (msg.method === 'Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails.text);
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') errors.push(msg.params.args.map(a => a.value || a.description).join(' '));
    if (!msg.id || !pending.has(msg.id)) return;
    const p = pending.get(msg.id); pending.delete(msg.id);
    msg.error ? p.reject(new Error(msg.error.message)) : p.resolve(msg.result || {});
  });
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Network.setBypassServiceWorker', { bypass: true });
  await send('Emulation.setDeviceMetricsOverride', { width:390,height,deviceScaleFactor:2,mobile:true,screenWidth:390,screenHeight:height });
  await send('Emulation.setTouchEmulationEnabled', { enabled:true,maxTouchPoints:1 });
  await send('Page.navigate', { url:baseUrl });
  await until("document.readyState==='complete'&&window.__bbLiteReview&&document.querySelector('#boardCanvas')");
  const stateExpr = `(()=>{const m={'.':null,C:0,B:1,G:2,Y:4,P:6};const rows=['........','Y..YY..Y','GY.YY.YG','CGY..YGC','BCG..GCB','PBC..CBP','.PBCCBP.','..PBBP..'];const s=window.__bbLiteReview.state;s.board=rows.map(row=>[...row].map(ch=>ch==='.'?null:{color:m[ch]}));s.score=360;s.best=3602;s.combo=0;s.clearing=null;s.selected=null;s.drag=null;document.querySelector('#scoreValue').textContent='360';document.querySelector('#bestScore').textContent='3602';window.__bbLiteReview.drawBoard(performance.now());const c=document.querySelector('#boardCanvas');const r=c.getBoundingClientRect();return{width:innerWidth,height:innerHeight,dpr:devicePixelRatio,board:{x:r.x,y:r.y,width:r.width,height:r.height},occupied:s.board.flat().filter(Boolean).length,errors:[]};})()`;
  const fixtureState = await evaluate(stateExpr);
  await wait(80);
  const shot = await send('Page.captureScreenshot', { format:'png',fromSurface:true });
  const bytes = Buffer.from(shot.data,'base64');
  const name = `board-${stage}-390x${height}-dpr2.png`;
  fs.writeFileSync(path.join(outDir,name),bytes);
  const touchStart = await evaluate(`(()=>{const s=window.__bbLiteReview.state;s.board=Array.from({length:8},()=>Array(8).fill(null));s.score=0;s.combo=0;s.clearing=null;s.selected=null;s.drag=null;s.locked=false;s.gameOver=false;s.pieces[0].shape={name:'single',cells:[[0,0]],rows:1,cols:1};s.pieces[0].color=0;document.querySelector('#scoreValue').textContent='0';window.__bbLiteReview.renderTray();window.__bbLiteReview.drawBoard(performance.now());const p=document.querySelector('.piece-slot').getBoundingClientRect();const b=document.querySelector('#boardCanvas').getBoundingClientRect();return{start:{x:p.x+p.width/2,y:p.y+p.height/2},end:{x:b.x+b.width/16,y:b.y+b.height/16},score:0};})()`);
  const touch = async (type, point) => send('Input.dispatchTouchEvent', { type, touchPoints:type==='touchEnd'?[]:[{id:1,x:point.x,y:point.y,radiusX:2,radiusY:2,force:1}] });
  await touch('touchStart',touchStart.start);
  for(let step=1;step<=5;step++){const t=step/5;await touch('touchMove',{x:touchStart.start.x+(touchStart.end.x-touchStart.start.x)*t,y:touchStart.start.y+(touchStart.end.y-touchStart.start.y)*t});await wait(20);}
  await touch('touchEnd',touchStart.end);
  await until("document.querySelector('#scoreValue').textContent==='1'&&window.__bbLiteReview.state.board[0][0]");
  await wait(120);
  const touchResult=await evaluate("({score:Number(document.querySelector('#scoreValue').textContent),placed:Boolean(window.__bbLiteReview.state.board[0][0]),errors:[]})");
  const touchShot=await send('Page.captureScreenshot',{format:'png',fromSurface:true});
  const touchBytes=Buffer.from(touchShot.data,'base64');
  const touchName=`touch-${stage}-390x${height}-dpr2.png`;
  fs.writeFileSync(path.join(outDir,touchName),touchBytes);
  const report={capturedAt:new Date().toISOString(),browser:'Chrome headless via CDP',source:'Official Google Play promotional screenshot 2; board fixture is a manual center-color transcription, not a recovered natural seed.',codeSource:gameSource?'GAME_JS_PATH supplied from git HEAD (pre-Pass 06 baseline)':'current working tree',stage,fixtureState,boardCapture:{file:name,sha256:crypto.createHash('sha256').update(bytes).digest('hex')},touch:{viewportCssPx:[390,height],dpr:2,protocol:'CDP touchStart/touchMove/touchEnd',start:touchStart.start,targetCell:[0,0],target:touchStart.end,state:touchResult,file:touchName,sha256:crypto.createHash('sha256').update(touchBytes).digest('hex')},runtimeErrors:errors,status:touchResult.score===1&&touchResult.placed&&!errors.length?'touch-placement-passed':'needs-review'};
  const reportName=`touch-replay-${stage}-390x${height}-dpr2.json`;
  await fs.promises.writeFile(path.join(outDir,reportName),JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify(report,null,2));
} finally {
  if(socket) socket.close();
  if(chrome) chrome.kill('SIGKILL');
  await new Promise(resolve=>server.close(resolve));
  try { fs.rmSync(profile,{recursive:true,force:true,maxRetries:8,retryDelay:100}); } catch {}
}
