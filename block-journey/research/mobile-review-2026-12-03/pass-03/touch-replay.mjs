import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const outputDirectory = path.dirname(fileURLToPath(import.meta.url));
const baseUrl = process.env.BLOCK_JOURNEY_BASE_URL || 'http://127.0.0.1:4173/block-journey/';
const debugPort = Number(process.env.CHROME_DEBUG_PORT || 19250);
const storageKey = 'hungry-studio-block-journey-v1';
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const targets = await (await fetch('http://127.0.0.1:' + debugPort + '/json/list')).json();
const page = targets.find((target) => target.type === 'page');
if (!page) throw new Error('No Chrome page target on CDP port ' + debugPort);

const socket = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.onopen = resolve;
  socket.onerror = reject;
});

let requestId = 0;
const pending = new Map();
const runtimeErrors = [];
socket.onmessage = (event) => {
  const message = JSON.parse(event.data);
  if (message.method === 'Runtime.exceptionThrown') runtimeErrors.push(message.params.exceptionDetails.text);
  if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
    runtimeErrors.push(message.params.args.map((arg) => arg.value || arg.description || '').join(' '));
  }
  if (!message.id || !pending.has(message.id)) return;
  const task = pending.get(message.id);
  pending.delete(message.id);
  message.error ? task.reject(new Error(message.error.message)) : task.resolve(message.result);
};

const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++requestId;
  pending.set(id, { resolve, reject });
  socket.send(JSON.stringify({ id, method, params }));
});
const evaluate = async (expression) => {
  const response = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.exception?.description || response.exceptionDetails.text);
  return response.result.value;
};
const touch = async (type, point) => {
  const touchPoints = point ? [{ id: 1, x: point.x, y: point.y, radiusX: 2, radiusY: 2, force: 1 }] : [];
  await send('Input.dispatchTouchEvent', { type, touchPoints });
  await wait(type === 'touchMove' ? 55 : 80);
};
const tap = async (point) => {
  await touch('touchStart', point);
  await touch('touchEnd', null);
};
const screenshot = async (name) => {
  const result = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  const bytes = Buffer.from(result.data, 'base64');
  fs.writeFileSync(path.join(outputDirectory, name), bytes);
  return crypto.createHash('sha256').update(bytes).digest('hex');
};
const enterJourney = async () => {
  const homeButton = await evaluate('document.querySelector("#startJourneyButton").getBoundingClientRect().toJSON()');
  await tap({ x: homeButton.x + homeButton.width / 2, y: homeButton.y + homeButton.height / 2 });
  await wait(120);
  const playButton = await evaluate('document.querySelector("#journeyLevelButton").getBoundingClientRect().toJSON()');
  const title = await evaluate('document.querySelector(".journey-hub-title").textContent');
  const hubScreenshot = await screenshot('journey-hub-390x844.png');
  await tap({ x: playButton.x + playButton.width / 2, y: playButton.y + playButton.height / 2 });
  await wait(160);
  return { title, hubScreenshot };
};

try {
  fs.mkdirSync(outputDirectory, { recursive: true });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  await send('Network.setBypassServiceWorker', { bypass: true });
  await send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: true,
    screenWidth: 390,
    screenHeight: 844
  });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await send('Page.navigate', { url: baseUrl });
  await wait(700);

  await evaluate('localStorage.clear(); sessionStorage.clear()');
  await send('Page.reload', { ignoreCache: true });
  await wait(700);
  const freshHome = await evaluate('({level:document.querySelector("#homeJourneyLevel").textContent,viewport:[innerWidth,innerHeight,devicePixelRatio,navigator.maxTouchPoints]})');
  await enterJourney();
  const levelOne = await evaluate('({target:document.querySelector("#journeyTargetCount").textContent,occupied:document.querySelectorAll(".journey-cell .journey-block,.journey-cell .journey-heart-block").length,pieces:document.querySelectorAll(".journey-piece-slot").length})');

  await evaluate('localStorage.setItem(' + JSON.stringify(storageKey) + ',' + JSON.stringify(JSON.stringify({ best: 0, journeyLevel: 1, journeyCoins: 0, music: false, sound: false, vibration: true })) + ')');
  await send('Page.reload', { ignoreCache: true });
  await wait(700);
  await evaluate("window.__touchTrace=[];for(const type of ['pointerdown','pointermove','pointerup','pointercancel'])window.addEventListener(type,event=>window.__touchTrace.push({type,pointerType:event.pointerType,x:Math.round(event.clientX),y:Math.round(event.clientY)}),true)");
  const hub = await enterJourney();

  const opening = await evaluate('(()=>{const board=document.querySelector("#journeyBoard").getBoundingClientRect();return {board:{x:board.x,y:board.y,width:board.width,height:board.height},target:document.querySelector("#journeyTargetCount").textContent,heartCells:document.querySelectorAll(".journey-cell .journey-heart-block").length,pieces:[...document.querySelectorAll(".journey-piece-slot")].map((slot)=>slot.getAttribute("aria-label"))}})()');
  const openingScreenshot = await screenshot('level2-opening-390x844.png');

  const cellSize = opening.board.width / 8;
  const drop = async (slotIndex, row, col) => {
    const selector = '#journeyPieceTray .journey-piece-slot:nth-child(' + (slotIndex + 1) + ') .journey-piece-cell';
    const piece = await evaluate('document.querySelector(' + JSON.stringify(selector) + ').getBoundingClientRect().toJSON()');
    const from = { x: piece.x + piece.width / 2, y: piece.y + piece.height / 2 };
    const to = { x: opening.board.x + (col + 0.5) * cellSize, y: opening.board.y + (row + 0.5) * cellSize };
    await touch('touchStart', from);
    await touch('touchMove', { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 });
    await touch('touchMove', to);
    await touch('touchEnd', null);
    return { from, to };
  };

  const redLDrop = await drop(0, 3, 0);
  await wait(180);
  const afterRedL = await evaluate('({target:document.querySelector("#journeyTargetCount").textContent,occupied:document.querySelectorAll(".journey-cell .journey-block,.journey-cell .journey-heart-block").length,slot:document.querySelectorAll(".journey-piece-slot")[0].getAttribute("aria-label")})');
  const blueLineDrop = await drop(2, 5, 5);
  await wait(430);
  const duringHeartFlight = await evaluate('({target:document.querySelector("#journeyTargetCount").textContent,flyers:document.querySelectorAll(".journey-heart-flyer").length,clearingCells:document.querySelectorAll(".journey-cell.is-clearing").length})');
  const heartFlightScreenshot = await screenshot('heart-flight-390x844.png');
  await wait(780);
  const afterClear = await evaluate('({target:document.querySelector("#journeyTargetCount").textContent,aria:document.querySelector("#journeyTargetCount").getAttribute("aria-label"),occupied:document.querySelectorAll(".journey-cell .journey-block,.journey-cell .journey-heart-block").length})');
  const afterClearScreenshot = await screenshot('after-heart-clear-390x844.png');

  const pieceSelector = '#journeyPieceTray .journey-piece-slot:nth-child(2) .journey-piece-cell';
  const edgePiece = await evaluate('document.querySelector(' + JSON.stringify(pieceSelector) + ').getBoundingClientRect().toJSON()');
  const edgeStart = { x: edgePiece.x + edgePiece.width / 2, y: edgePiece.y + edgePiece.height / 2 };
  const invalidEdge = { x: opening.board.x + 7.5 * cellSize, y: opening.board.y + 7.5 * cellSize };
  await touch('touchStart', edgeStart);
  await touch('touchMove', invalidEdge);
  await touch('touchEnd', null);
  await wait(120);
  const afterInvalidEdge = await evaluate('({target:document.querySelector("#journeyTargetCount").textContent,occupied:document.querySelectorAll(".journey-cell .journey-block,.journey-cell .journey-heart-block").length,slot:document.querySelectorAll(".journey-piece-slot")[1].getAttribute("aria-label")})');

  const cancelPiece = await evaluate('document.querySelector(' + JSON.stringify(pieceSelector) + ').getBoundingClientRect().toJSON()');
  await touch('touchStart', { x: cancelPiece.x + cancelPiece.width / 2, y: cancelPiece.y + cancelPiece.height / 2 });
  await touch('touchMove', { x: opening.board.x + opening.board.width / 2, y: opening.board.y + opening.board.height / 2 });
  await touch('touchCancel', null);
  await wait(120);
  const afterPointerCancel = await evaluate('({target:document.querySelector("#journeyTargetCount").textContent,occupied:document.querySelectorAll(".journey-cell .journey-block,.journey-cell .journey-heart-block").length,slot:document.querySelectorAll(".journey-piece-slot")[1].getAttribute("aria-label"),pointerCancelEvents:window.__touchTrace.filter((event)=>event.type==="pointercancel").length,inputTrace:window.__touchTrace})');

  const report = {
    runtime: {
      chrome: 'Headless Chrome 158.0.8127.91',
      userAgent: await evaluate('navigator.userAgent'),
      viewportCss: [390, 844],
      deviceScaleFactor: 1,
      maxTouchPoints: 1,
      note: 'Chromium touch emulation on macOS; this is not a physical Android Chrome device.'
    },
    sourceAnchor: {
      video: 'https://www.youtube.com/watch?v=H10hwYY9xy0',
      frameSeconds: 64,
      frameSize: [720, 1280],
      sourceBoardPx: { x: 69, y: 339, width: 582, height: 582 },
      widthScaleTo390: 390 / 720,
      sourceBoardAt390: { x: 69 * 390 / 720, y: 339 * 390 / 720, width: 582 * 390 / 720, height: 582 * 390 / 720 }
    },
    freshInstall: { home: freshHome, levelOne },
    journeyHubTitle: hub.title,
    levelTwoOpening: opening,
    touchSequence: {
      redLDrop,
      afterRedL,
      blueLineDrop,
      duringHeartFlight,
      afterClear,
      afterInvalidEdge,
      afterPointerCancel
    },
    runtimeErrors,
    screenshots: {
      hub: { file: 'journey-hub-390x844.png', sha256: hub.hubScreenshot },
      levelTwoOpening: { file: 'level2-opening-390x844.png', sha256: openingScreenshot },
      heartFlight: { file: 'heart-flight-390x844.png', sha256: heartFlightScreenshot },
      afterHeartClear: { file: 'after-heart-clear-390x844.png', sha256: afterClearScreenshot }
    }
  };
  fs.writeFileSync(path.join(outputDirectory, 'touch-replay.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report, null, 2));
} finally {
  socket.close();
}
