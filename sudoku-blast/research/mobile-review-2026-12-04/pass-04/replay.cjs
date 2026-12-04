const fs = require('node:fs');
const path = require('node:path');

const CDP_PORT = Number(process.env.CDP_PORT || 19255);
const APP_ORIGIN = process.env.APP_ORIGIN || 'http://127.0.0.1:8127';
const OUT = __dirname;
const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));

async function newPage() {
  const response = await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?about:blank`, { method: 'PUT' });
  if (!response.ok) throw new Error(`Could not create Chrome page: ${response.status}`);
  const target = await response.json();
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  let id = 0;
  const pending = new Map();
  const events = [];
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const item = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) item.reject(new Error(message.error.message));
      else item.resolve(message.result);
    } else if (message.method) events.push(message);
  });
  function send(method, params = {}) {
    const commandId = ++id;
    return new Promise((resolve, reject) => {
      pending.set(commandId, { resolve, reject });
      socket.send(JSON.stringify({ id: commandId, method, params }));
    });
  }
  return { target, socket, send, events };
}

async function main() {
  const page = await newPage();
  const cdp = page.send;
  const errors = [];
  await cdp('Page.enable');
  await cdp('Runtime.enable');
  await cdp('Emulation.setDeviceMetricsOverride', {
    width: 390, height: 844, deviceScaleFactor: 2, mobile: true,
    screenWidth: 390, screenHeight: 844,
  });
  await cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await cdp('Page.addScriptToEvaluateOnNewDocument', {
    source: `localStorage.setItem('sudokuBlastStatsV1', JSON.stringify({solved:1,streak:0,lastDaily:'',bestSeconds:0,hints:0,miniGamesUnlocked:true}));localStorage.setItem('sudokuBlastMiniProgressV1', JSON.stringify({arrow:1,line:1}));`,
  });
  page.events.push = Array.prototype.push;
  const originalEvents = page.events;
  const cdpEvents = [];
  page.socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.exceptionThrown') errors.push({ type: 'exception', description: message.params.exceptionDetails.text });
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
      errors.push({ type: 'console', text: message.params.args.map((arg) => arg.value || arg.description || '').join(' ') });
    }
    if (message.method) cdpEvents.push(message);
  });
  await cdp('Page.navigate', { url: APP_ORIGIN });
  await delay(900);

  async function evaluate(expression) {
    const result = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
    return result.result.value;
  }
  async function screenshot(name) {
    const result = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false, fromSurface: true });
    fs.writeFileSync(path.join(OUT, name), Buffer.from(result.data, 'base64'));
    return name;
  }
  async function tap(x, y) {
    await cdp('Input.dispatchTouchEvent', {
      type: 'touchStart', touchPoints: [{ x, y, radiusX: 2, radiusY: 2, force: 1, id: 1 }],
    });
    await cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await delay(160);
  }
  async function tapSelector(selector) {
    const point = await evaluate(`(() => { const element = document.querySelector(${JSON.stringify(selector)}); if (!element) return null; const r = element.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2,visible:r.width>0&&r.height>0&&!element.closest('[hidden]')}; })()`);
    if (!point || !point.visible) throw new Error(`Not visible: ${selector}`);
    await tap(point.x, point.y);
  }
  async function currentArrowState() {
    return evaluate(`(() => { const tiles=[...document.querySelectorAll('.arrow-tile:not(.empty)')]; const arrows=tiles.map((e)=>({id:Number(e.dataset.arrowId),row:Number(e.dataset.row),col:Number(e.dataset.col),dir:e.dataset.direction,rect:(()=>{const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()})); const delta={'↑':[-1,0],'↓':[1,0],'←':[0,-1],'→':[0,1]}; const open=arrows.filter((a)=>{const [dr,dc]=delta[a.dir];let r=a.row+dr,c=a.col+dc;while(r>=0&&r<4&&c>=0&&c<4){if(arrows.some((b)=>b.row===r&&b.col===c))return false;r+=dr;c+=dc}return true}); return {count:arrows.length,arrows,open,status:document.querySelector('#miniGameStatus').textContent,level:document.querySelector('#miniGameLevel').textContent};})()`);
  }

  const record = {
    date: '2026-12-04',
    browser: 'Google Chrome headless, DevTools Protocol',
    viewport: { width: 390, height: 844, deviceScaleFactor: 2, mobile: true, touchPoints: 1 },
    input: 'Input.dispatchTouchEvent touchStart/touchMove/touchEnd',
    sourceBasis: 'Apple App Store description and screenshot; exact mini-game rules and boards are not supplied by the available source material.',
    screenshots: [],
    arrowLevels: [],
    oneLine: null,
    runtimeErrors: errors,
  };

  const home = await evaluate(`({title:document.title,home:!document.querySelector('#homeScreen').hidden,miniCards:[...document.querySelectorAll('[data-mini-game]')].map((e)=>({kind:e.dataset.miniGame,text:e.innerText.trim(),rect:(()=>{const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()})),miniVisible:!document.querySelector('#miniGameSection').hidden})`);
  if (!home.miniVisible || home.miniCards.length !== 2) throw new Error('Unlocked mini-game cards not present');
  await screenshot('home-unlocked-390x844-dpr2.png');
  record.screenshots.push('home-unlocked-390x844-dpr2.png');

  await tap(home.miniCards.find((card) => card.kind === 'arrow').rect.x, home.miniCards.find((card) => card.kind === 'arrow').rect.y);
  await delay(250);
  await screenshot('arrow-master-level1-390x844-dpr2.png');
  record.screenshots.push('arrow-master-level1-390x844-dpr2.png');

  for (let level = 1; level <= 3; level += 1) {
    let state = await currentArrowState();
    const levelRecord = { level, startCount: state.count, blockedTapChecked: false, taps: [] };
    if (level === 1) {
      const blocked = state.arrows.find((arrow) => !state.open.some((open) => open.id === arrow.id));
      if (blocked) {
        const before = state.count;
        await tap(blocked.rect.x, blocked.rect.y);
        state = await currentArrowState();
        levelRecord.blockedTapChecked = state.count === before && state.status.includes('blocked');
        if (!levelRecord.blockedTapChecked) throw new Error('Blocked arrow interaction did not preserve the board');
      }
    }
    let guard = 0;
    while ((state = await currentArrowState()).count && guard < 20) {
      const arrow = state.open[0];
      if (!arrow) throw new Error(`Arrow level ${level} has no available move`);
      await tap(arrow.rect.x, arrow.rect.y);
      levelRecord.taps.push(arrow.id);
      guard += 1;
    }
    if (guard >= 20) throw new Error(`Arrow level ${level} did not finish`);
    const completed = await evaluate(`({text:document.querySelector('#miniGameStatus').textContent,nextHidden:document.querySelector('#miniGameNext').hidden})`);
    if (completed.nextHidden) throw new Error(`Arrow level ${level} completion control missing`);
    levelRecord.completeText = completed.text;
    record.arrowLevels.push(levelRecord);
    if (level === 1) {
      await screenshot('arrow-master-level1-cleared-390x844-dpr2.png');
      record.screenshots.push('arrow-master-level1-cleared-390x844-dpr2.png');
    }
    if (level < 3) await tapSelector('#miniGameNext');
  }

  await tapSelector('#miniGameBack');
  const lineCard = await evaluate(`(() => { const e=document.querySelector('[data-mini-game="line"]'); const r=e.getBoundingClientRect(); return{x:r.x+r.width/2,y:r.y+r.height/2}; })()`);
  await tap(lineCard.x, lineCard.y);
  await delay(200);
  await screenshot('one-line-level1-start-390x844-dpr2.png');
  record.screenshots.push('one-line-level1-start-390x844-dpr2.png');

  const linePath = [0, 1, 2, 5, 4, 3, 6, 7, 8];
  const linePoints = await evaluate(`(() => [...document.querySelectorAll('.line-node')].map((e)=>{const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}}))()`);
  await cdp('Input.dispatchTouchEvent', {
    type: 'touchStart', touchPoints: [{ ...linePoints[linePath[0]], radiusX: 4, radiusY: 4, force: 1, id: 1 }],
  });
  for (const index of linePath.slice(1)) {
    await cdp('Input.dispatchTouchEvent', {
      type: 'touchMove', touchPoints: [{ ...linePoints[index], radiusX: 4, radiusY: 4, force: 1, id: 1 }],
    });
    await delay(90);
  }
  await cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await delay(300);
  record.oneLine = await evaluate(`({status:document.querySelector('#miniGameStatus').textContent,path:document.querySelector('#lineTrace').getAttribute('points'),nextVisible:!document.querySelector('#miniGameNext').hidden,visited:document.querySelectorAll('.line-node.visited').length})`);
  if (!record.oneLine.nextVisible || !record.oneLine.status.includes('clear')) throw new Error('One Line drag did not complete the level');
  await screenshot('one-line-level1-complete-390x844-dpr2.png');
  record.screenshots.push('one-line-level1-complete-390x844-dpr2.png');

  record.miniProgress = await evaluate(`localStorage.getItem('sudokuBlastMiniProgressV1')`);
  record.pageState = await evaluate(`({homeHidden:document.querySelector('#homeScreen').hidden,miniHidden:document.querySelector('#miniGameScreen').hidden,viewport:{w:innerWidth,h:innerHeight},dpr:devicePixelRatio})`);
  record.runtimeErrors = errors;
  fs.writeFileSync(path.join(OUT, 'touch-replay.json'), JSON.stringify(record, null, 2) + '\n');
  fs.writeFileSync(path.join(OUT, 'runtime-errors.json'), JSON.stringify(errors, null, 2) + '\n');
  console.log(JSON.stringify(record, null, 2));

  await cdp('Page.close').catch(() => {});
  page.socket.close();
}

main().catch((error) => {
  console.error(error.stack || error);
  process.exit(1);
});
