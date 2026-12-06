import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const reportDirectory = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(reportDirectory, '../../../..');
const appRoot = path.join(repoRoot, 'block-blast');
const baseUrl = 'http://127.0.0.1:4254/block-blast/';
const debugPort = 19264;
const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const profilePath = fs.mkdtempSync(path.join(os.tmpdir(), 'block-blast-pass10-'));
const prefix = process.env.BB_PASS10_PREFIX || 'pass10';
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mime = { '.css': 'text/css; charset=utf-8', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const fixture = `
window.__bbPass11Seed = () => {
  state.mode = 'classic'; state.score = 471; state.best = 2894; state.combo = 6;
  state.selected = null; state.drag = null; state.clearing = null; state.particles = [];
  state.locked = false; state.gameOver = false; state.board = emptyBoard();
  const put = (r,c,color) => { state.board[r][c] = { color }; };
  // Frame 28 shows a clear column target, but its top rows are covered by the promo banner.
  // This source-derived fixture puts three visible/obscured seed cells above a vertical five-piece.
  [[0,4,4],[1,4,4],[2,4,4],
   [0,5,4],[0,6,4],[1,5,4],[1,6,1],[2,5,4],[2,6,1],
   [3,5,4],[3,6,1],[4,5,1],[4,6,1],[5,5,4],[5,6,4],[6,5,3],[6,6,4],
   [5,0,5],[5,1,5],[6,0,5],[6,1,5],[7,0,5],[7,1,5]]
    .forEach(([r,c,color])=>put(r,c,color));
  const verticalFive = SHAPES.find((item) => item.name === 'five line' && item.rows === 5);
  state.pieces = [{shape:verticalFive,color:2},{shape:verticalFive,color:1},{shape:SHAPES[0],color:0}];
  document.getElementById('gameShell').classList.remove('is-hidden','is-adventure');
  ui.score.textContent = '471'; ui.best.textContent = '2894';
  updateComboDisplay(); renderTray(); drawBoard(performance.now());
  return window.__bbPass06Snapshot();
};
window.__bbPass06Snapshot = () => ({
  now: performance.now(), score: ui.score.textContent, combo: ui.comboValue.textContent,
  feedback: ui.feedback.textContent.trim(), clearElapsedMs: state.clearing ? performance.now() - state.clearing.start : null,
  clearDurationMs: state.clearing?.duration ?? null, rows: state.clearing?.rows ?? [], cols: state.clearing?.cols ?? [],
  clearingCells: state.clearing ? [...state.clearing.cells] : [],
  board: state.board.map((row)=>row.map((cell)=>Boolean(cell))),
  boardRect: (()=>{const r=boardCanvas.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}})(),
  comboRect: (()=>{const r=ui.comboPill.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}})(),
  pieceCount: state.pieces.filter(Boolean).length
});
window.__bbPass06CaptureBoard = async (targets) => {
  const clearStart = state.clearing.start;
  const captures = [];
  for (const targetMs of targets) {
    await new Promise((resolve) => {
      const sample = () => {
        if (performance.now() - clearStart < targetMs) { requestAnimationFrame(sample); return; }
        drawBoard(performance.now()); drawParticles(0);
        const actualElapsedMs = performance.now() - clearStart;
        const crop = document.createElement('canvas'); crop.width = 540; crop.height = 540;
        const ctx = crop.getContext('2d'); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(boardCanvas, 0, 0, crop.width, crop.height);
        const rect = boardCanvas.getBoundingClientRect();
        ctx.drawImage(effectCanvas, rect.x * state.effectDpr, rect.y * state.effectDpr, rect.width * state.effectDpr, rect.height * state.effectDpr, 0, 0, crop.width, crop.height);
        captures.push({ targetElapsedMs: targetMs, actualElapsedMs,
          state: { score: ui.score.textContent, combo: ui.comboValue.textContent, clearElapsedMs: state.clearing ? performance.now() - clearStart : null,
            clearDurationMs: state.clearing?.duration ?? null, rows: state.clearing?.rows ?? [], cols: state.clearing?.cols ?? [] },
          dataUrl: crop.toDataURL('image/png') });
        resolve();
      };
      requestAnimationFrame(sample);
    });
  }
  return captures;
};
window.__bbPass06ArmCapture = () => {
  window.__bbPass06CapturePromise = null;
  window.addEventListener('pointerup', () => {
    if (state.clearing) window.__bbPass06CapturePromise = window.__bbPass06CaptureBoard([0,33,67,100,133,167,200,233,267,300,333]);
  }, { once: true });
};
`;
const server = http.createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, baseUrl).pathname);
  const relativePath = pathname.replace(/^\/block-blast\/?/, '');
  const filePath = path.resolve(appRoot, relativePath || 'index.html');
  if (!filePath.startsWith(appRoot + path.sep) && filePath !== path.join(appRoot, 'index.html')) { response.writeHead(403).end('Forbidden'); return; }
  fs.readFile(filePath, (error, content) => {
    if (error) { response.writeHead(404).end('Not found'); return; }
    if (path.basename(filePath) === 'game.js') {
      if (process.env.BB_PASS06_RENDERER_PATH) content = fs.readFileSync(process.env.BB_PASS06_RENDERER_PATH);
      content = Buffer.concat([content, Buffer.from(fixture)]);
    }
    response.writeHead(200, { 'Content-Type': mime[path.extname(filePath)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    response.end(content);
  });
});
let chrome; let socket; let requestId = 0; let targetId;
const pending = new Map(); const runtimeErrors = []; const touchTrace = [];
const send = (method, params = {}) => new Promise((resolve, reject) => { const id = ++requestId; pending.set(id,{resolve,reject}); socket.send(JSON.stringify({id,method,params})); });
const evaluate = async (expression) => { const response = await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true}); if(response.exceptionDetails) throw new Error(response.exceptionDetails.exception?.description || response.exceptionDetails.text); return response.result.value; };
const waitForDebugger = async () => { for(let i=0;i<120;i+=1){ try{const targets=await(await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json(); const target=targets.find(item=>item.id===targetId); if(target?.webSocketDebuggerUrl)return target.webSocketDebuggerUrl;}catch{} await wait(100);} throw new Error('Timed out waiting for Chrome DevTools target'); };
const touch = async (type, point) => send('Input.dispatchTouchEvent',{type,touchPoints:point?[{id:1,x:point.x,y:point.y,radiusX:2,radiusY:2,force:1}]:[]});
const tap = async (selector) => { const rect=await evaluate(`document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect().toJSON()`); const point={x:rect.x+rect.width/2,y:rect.y+rect.height/2}; await touch('touchStart',point);await wait(45);await touch('touchEnd',null);await wait(120);return point; };
const screenshot = async (name) => { const result=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false}); const bytes=Buffer.from(result.data,'base64');fs.writeFileSync(path.join(reportDirectory,name),bytes);return crypto.createHash('sha256').update(bytes).digest('hex'); };
const snapshot = () => evaluate('window.__bbPass06Snapshot()');
try {
  await new Promise((resolve)=>server.listen(4254,'127.0.0.1',resolve));
  chrome=spawn(chromePath,['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-allow-origins=*',`--remote-debugging-port=${debugPort}`,`--user-data-dir=${profilePath}`,'about:blank'],{stdio:'ignore'});
  for(let i=0;i<120&&!targetId;i+=1){try{const result=await(await fetch(`http://127.0.0.1:${debugPort}/json/new?about:blank`,{method:'PUT'})).json();targetId=result.id;}catch{await wait(100);}}
  if(!targetId) throw new Error('Timed out creating Chrome page');
  socket=new WebSocket(await waitForDebugger()); await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
  socket.onmessage=(event)=>{const message=JSON.parse(event.data);if(message.method==='Runtime.exceptionThrown')runtimeErrors.push(message.params.exceptionDetails.text);if(message.method==='Runtime.consoleAPICalled'&&message.params.type==='error')runtimeErrors.push(message.params.args.map(arg=>arg.value||arg.description||'').join(' '));if(!message.id||!pending.has(message.id))return;const task=pending.get(message.id);pending.delete(message.id);message.error?task.reject(new Error(message.error.message)):task.resolve(message.result);};
  await send('Page.enable');await send('Runtime.enable');await send('Network.enable');await send('Network.setCacheDisabled',{cacheDisabled:true});
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:693,deviceScaleFactor:1,mobile:true,screenWidth:390,screenHeight:693});
  await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  await send('Emulation.setUserAgentOverride',{userAgent:'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36',platform:'Android'});
  await send('Page.navigate',{url:baseUrl});await wait(500);await evaluate('localStorage.clear(); sessionStorage.clear()');await send('Page.reload',{ignoreCache:true});await wait(500);
  const version=await send('Browser.getVersion');const userAgent=await evaluate('navigator.userAgent');
  await tap('#openClassic');
  if (process.env.BB_PASS07_PREVIOUS_COMBO_ANCHOR === '1') await evaluate('window.__bbPass07SetPreviousComboAnchor()');
  const seeded=await evaluate('window.__bbPass11Seed()');
  const openingHash=await screenshot(`${prefix}-opening-390x693.png`);
  await evaluate(`window.__bbTouchTrace=[];for(const type of ['pointerdown','pointermove','pointerup','pointercancel'])window.addEventListener(type,e=>window.__bbTouchTrace.push({type,pointerType:e.pointerType,x:+e.clientX.toFixed(2),y:+e.clientY.toFixed(2)}),true);window.__bbComboAnimationStart=null;window.__bbComboAnimationPromise=new Promise(resolve=>document.getElementById('comboPill').addEventListener('animationstart',event=>{if(document.getElementById('comboValue').textContent!=='7'||window.__bbComboAnimationStart!==null)return;window.__bbComboAnimationStart=performance.now();resolve(window.__bbComboAnimationStart)}));window.__bbPass06ArmCapture()`);
  const board=seeded.boardRect;const firstCube=await evaluate("document.querySelector('#pieceTray .piece-slot:nth-child(1) .mini-cube').getBoundingClientRect().toJSON()");
  const start={x:firstCube.x+firstCube.width/2,y:firstCube.y+firstCube.height/2};const end={x:board.x+4.5*board.width/8,y:board.y+3.5*board.height/8};
  await touch('touchStart',start);await wait(45);await touch('touchMove',{x:(start.x+end.x)/2,y:(start.y+end.y)/2});await wait(45);await touch('touchMove',end);await wait(20);await touch('touchEnd',null);
  const comboAnimationStartMs=await evaluate('window.__bbComboAnimationPromise');
  const comboSnapshots=[];
  for(const targetMs of [0,33,67]){
    const metric=await evaluate(`(()=>{const pill=document.getElementById('comboPill'),animation=pill.getAnimations().find(item=>item.animationName==='combo-pop'),number=pill.querySelector('.combo-number'),numberAnimation=number.getAnimations().find(item=>item.animationName==='combo-number-pop');if(!animation||!numberAnimation)throw new Error('Combo or independent number CSS animation missing');animation.pause();animation.currentTime=${targetMs};numberAnimation.pause();numberAnimation.currentTime=${targetMs};return new Promise(resolve=>requestAnimationFrame(()=>{const r=pill.getBoundingClientRect(),n=number.getBoundingClientRect(),b=document.getElementById('boardCanvas').getBoundingClientRect(),style=getComputedStyle(pill),numberStyle=getComputedStyle(number);resolve({actualElapsedFromAnimationMs:animation.currentTime,comboRect:{x:r.x,y:r.y,width:r.width,height:r.height},widthToBoard:r.width/b.width,centerInBoard:{x:(r.x+r.width/2-b.x)/b.width,y:(r.y+r.height/2-b.y)/b.height},numberRect:{x:n.x,y:n.y,width:n.width,height:n.height},numberWidthToBoard:n.width/b.width,numberHeightToBoard:n.height/b.height,numberCenterInBoard:{x:(n.x+n.width/2-b.x)/b.width,y:(n.y+n.height/2-b.y)/b.height},numberTransform:numberStyle.transform,left:style.left,transform:style.transform,animationName:style.animationName})}))})()`);
    const file=`${prefix}-combo-${String(targetMs).padStart(3,'0')}ms-390x693.png`;
    const sha256=await screenshot(file);
    comboSnapshots.push({targetElapsedFromAnimationMs:targetMs,file,sha256,...metric});
  }
  const captures=await evaluate('window.__bbPass06CapturePromise');
  if(!captures||captures[0].state.cols.length!==1||captures[0].state.rows.length)throw new Error('Touch did not complete exactly one column: '+JSON.stringify(captures?.[0]?.state));
  for(const capture of captures){const file=`${prefix}-board-${String(capture.targetElapsedMs).padStart(3,'0')}ms-540x540.png`;const bytes=Buffer.from(capture.dataUrl.split(',')[1],'base64');fs.writeFileSync(path.join(reportDirectory,file),bytes);capture.file=file;capture.sha256=crypto.createHash('sha256').update(bytes).digest('hex');delete capture.dataUrl;}
  const endHash=await screenshot(`${prefix}-end-390x693.png`);
  const report={capturedAtLocal:new Date().toISOString(),prefix,runtime:{browser:version.product,userAgent,viewportCssPx:[390,693],deviceScaleFactor:1,mobileTouchEmulation:true,physicalAndroidChrome:false,comboAnchorVariant:'pass11-green-single-column',comboAnimationStartMs},reference:{url:'https://www.youtube.com/watch?v=v1fSYaYFghE',originalVideoSha256:'57d438a879d984f98e038bec6dcda1e32dfa03f3e8d98b12e944336e22b3b045',reviewCopy:'/private/tmp/block-blast-official.mp4 (not required to replay)',reviewCopySha256:'796ff0495e4489e6a70482a1bec425e1c5691d095782b1d4cd7dd140ce62adc5',reviewCopySize:[608,1080],sourceTimescale:15360,frameRate:30,sourceFrameLedger:'../../local-review-2026-12-04/pass-07/source-frames.csv',eventTimesSeconds:[26.833333,26.866667,26.9,26.933333,26.966667,27.0,27.033333,27.066667,27.1,27.133333,27.166667,27.2,27.233333,27.266667,27.3,27.333333,27.366667,27.4,27.433333,27.466667,27.5,27.533333,27.566667],sourceEventNote:'The official Block Blast challenge clip source frame 33 is at 27.366667 s / PTS 420352 on the 15360 timescale. It shows a green vertical piece and a colored vertical clear glow. The banner obscures the upper board, so this replay only measures one inferred green-column clear effect; it does not claim a full source-matched board state or a score-rule match.'},fixture:{method:'A test-only suffix seeded the visible lower board arrangement and inferred three upper seed cells in column 4, which are hidden by the source banner. A green vertical five piece was touch-dragged to row 3, column 4, clearing that single column. This is an effect-timing fixture, not an exact source deal reconstruction.'},opening:seeded,touch:{start,end,destinationRow:3,destinationCol:4,trace:await evaluate('window.__bbTouchTrace')},comboSnapshots,captures,finalState:await snapshot(),runtimeErrors,screenshots:{opening:{file:`${prefix}-opening-390x693.png`,sha256:openingHash},end:{file:`${prefix}-end-390x693.png`,sha256:endHash}}};
  fs.writeFileSync(path.join(reportDirectory,`${prefix}-touch-replay.json`),JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify({prefix,runtime:report.runtime,touch:report.touch,captures:captures.map(({targetElapsedMs,actualElapsedMs,state,file,sha256})=>({targetElapsedMs,actualElapsedMs,score:state.score,combo:state.combo,cols:state.cols,clearDurationMs:state.clearDurationMs,file,sha256})),finalState:report.finalState,runtimeErrors},null,2));
} finally {if(socket)socket.close();if(chrome)chrome.kill('SIGKILL');await new Promise(resolve=>server.close(resolve));await wait(250);try{fs.rmSync(profilePath,{recursive:true,force:true,maxRetries:8,retryDelay:150});}catch{}}
