import { SplashBusterAudio } from './audio.js';

const $ = (selector) => document.querySelector(selector);
const STORAGE_KEY = 'splash-buster-progress-v1';
const W = 400;
const H = 760;
const GROUND = 516;
const GRAVITY = 920;
const MUZZLE = { x: 67, y: 568 };
const COLORS = {
  wood: ['#d89555', '#a86537', '#f1bd72'], glass: ['#7ee3dc', '#40aeb9', '#b9fff2'],
  stone: ['#8da5bb', '#627d97', '#c2d1d9'], ice: ['#9be9f1', '#4eb4cb', '#ddffff'],
  can: ['#ef6f62', '#b94554', '#ffd18a'], fruit: ['#f7bb50', '#d97548', '#ffe394'], duck: ['#ffe06a', '#e3a945', '#fff2a4'],
  barrel: ['#d96f54', '#944b52', '#ffbf6a'],
};

const LEVELS = {
  1: { name: 'First Splash', shots: 5, threeAt: 3, twoAt: 1, group: 'cans', bodies: [
    body('plank-a', 'wood', 250, 498, 132, 22, false, 'cans'),
    body('can-a', 'can', 202, 466, 27, 38, true, 'cans', ['plank-a']), body('can-b', 'can', 234, 466, 27, 38, true, 'cans', ['plank-a']),
    body('can-c', 'can', 266, 466, 27, 38, true, 'cans', ['plank-a']), body('can-d', 'can', 298, 466, 27, 38, true, 'cans', ['plank-a']),
  ] },
  2: { name: 'Glass Garden', shots: 6, threeAt: 4, twoAt: 2, bodies: [
    body('box-left', 'wood', 224, 489, 58, 30, false, 'tower'), body('box-right', 'wood', 282, 489, 58, 30, false, 'tower'),
    body('beam', 'wood', 253, 451, 112, 21, false, 'tower', ['box-left', 'box-right']), body('jar-left', 'glass', 228, 416, 27, 44, true, 'tower', ['beam']),
    body('jar-mid', 'glass', 255, 416, 27, 44, true, 'tower', ['beam']), body('jar-right', 'glass', 282, 416, 27, 44, true, 'tower', ['beam']),
    body('cap', 'wood', 255, 380, 72, 18, false, 'tower', ['jar-mid']),
  ] },
  3: { name: 'Barrel Bounce', shots: 6, threeAt: 4, twoAt: 2, bodies: [
    body('base-left', 'stone', 211, 496, 50, 28, false, 'stack'), body('base-right', 'stone', 283, 496, 50, 28, false, 'stack'),
    body('shelf', 'wood', 247, 461, 122, 20, false, 'stack', ['base-left', 'base-right']), body('fruit-left', 'fruit', 218, 427, 34, 43, true, 'stack', ['shelf']),
    body('barrel', 'barrel', 257, 428, 38, 47, false, 'barrel', ['shelf']), body('fruit-right', 'fruit', 296, 427, 34, 43, true, 'stack', ['shelf']),
    body('glass-top', 'glass', 257, 383, 31, 43, true, 'stack', ['barrel']),
  ] },
  4: { name: 'Ice Breaker', shots: 7, threeAt: 5, twoAt: 2, bodies: [
    body('ice-left', 'ice', 218, 490, 54, 31, false, 'ice-stack'), body('ice-right', 'ice', 276, 490, 54, 31, false, 'ice-stack'),
    body('crossbar', 'wood', 247, 451, 112, 20, false, 'ice-stack', ['ice-left', 'ice-right']), body('target-a', 'glass', 218, 415, 29, 46, true, 'ice-stack', ['crossbar']),
    body('target-b', 'glass', 250, 415, 29, 46, true, 'ice-stack', ['crossbar']), body('target-c', 'glass', 282, 415, 29, 46, true, 'ice-stack', ['crossbar']),
    body('ice-cap', 'ice', 249, 375, 65, 24, false, 'ice-stack', ['target-b']),
  ] },
  5: { name: 'Duckling Day', shots: 7, threeAt: 5, twoAt: 2, bodies: [
    body('wood-foot-a', 'wood', 211, 496, 43, 27, false, 'ducks'), body('wood-foot-b', 'wood', 282, 496, 43, 27, false, 'ducks'),
    body('wood-deck', 'wood', 247, 461, 132, 20, false, 'ducks', ['wood-foot-a', 'wood-foot-b']), body('duck-a', 'duck', 213, 425, 39, 43, true, 'ducks', ['wood-deck']),
    body('crate', 'wood', 253, 423, 49, 45, false, 'ducks', ['wood-deck']), body('duck-b', 'duck', 296, 425, 39, 43, true, 'ducks', ['wood-deck']),
    body('duck-c', 'duck', 253, 376, 40, 43, true, 'ducks', ['crate']),
  ] },
  6: { name: 'Fruit Stand', shots: 7, threeAt: 5, twoAt: 2, bodies: [
    body('crate-a', 'wood', 210, 492, 54, 29, false, 'stand'), body('crate-b', 'wood', 264, 492, 54, 29, false, 'stand'),
    body('crate-c', 'wood', 237, 455, 54, 29, false, 'stand', ['crate-a', 'crate-b']), body('fruit-a', 'fruit', 210, 417, 34, 42, true, 'stand', ['crate-a']),
    body('fruit-b', 'fruit', 237, 417, 34, 42, true, 'stand', ['crate-c']), body('fruit-c', 'fruit', 264, 417, 34, 42, true, 'stand', ['crate-b']),
    body('glass', 'glass', 290, 417, 29, 43, true, 'stand', ['crate-b']),
  ] },
  7: { name: 'Stone Steps', shots: 8, threeAt: 6, twoAt: 3, bodies: [
    body('stone-a', 'stone', 200, 495, 47, 31, false, 'stones'), body('stone-b', 'stone', 246, 495, 47, 31, false, 'stones'),
    body('stone-c', 'stone', 292, 495, 47, 31, false, 'stones'), body('stone-d', 'stone', 223, 458, 47, 31, false, 'stones', ['stone-a', 'stone-b']),
    body('stone-e', 'stone', 269, 458, 47, 31, false, 'stones', ['stone-b', 'stone-c']), body('barrel-top', 'barrel', 246, 416, 37, 48, false, 'stones', ['stone-d', 'stone-e']),
    body('glass-left', 'glass', 221, 414, 28, 43, true, 'stones', ['stone-d']), body('glass-right', 'glass', 272, 414, 28, 43, true, 'stones', ['stone-e']),
  ] },
  8: { name: 'Double Trouble', shots: 9, threeAt: 7, twoAt: 4, bodies: [
    body('left-foot', 'wood', 190, 495, 51, 28, false, 'left'), body('left-shelf', 'wood', 211, 458, 94, 20, false, 'left', ['left-foot']),
    body('left-target-a', 'glass', 190, 423, 29, 44, true, 'left', ['left-shelf']), body('left-target-b', 'glass', 221, 423, 29, 44, true, 'left', ['left-shelf']),
    body('center-barrel', 'barrel', 255, 477, 36, 46, false, 'center'),
    body('right-foot-a', 'stone', 292, 495, 46, 28, false, 'right'), body('right-foot-b', 'stone', 338, 495, 46, 28, false, 'right'),
    body('right-beam', 'wood', 315, 458, 93, 20, false, 'right', ['right-foot-a', 'right-foot-b']), body('right-target-a', 'fruit', 292, 422, 34, 44, true, 'right', ['right-beam']),
    body('right-target-b', 'fruit', 338, 422, 34, 44, true, 'right', ['right-beam']), body('right-cap', 'ice', 315, 382, 61, 26, false, 'right', ['right-target-a', 'right-target-b']),
  ] },
};

function body(id, material, x, y, w, h, target, group, supports = []) {
  return { id, material, x, y, w, h, target, group, supports, hp: material === 'stone' || material === 'ice' ? 2 : 1 };
}

function makeLevel(number) {
  if (LEVELS[number]) return structuredClone(LEVELS[number]);
  const base = structuredClone(LEVELS[4 + ((number - 9) % 4)]);
  const shift = ((number * 19) % 35) - 17;
  base.name = ['Fizzy Factory', 'Sky High Smash', 'Jelly Jumble', 'Crystal Crash'][number % 4];
  base.shots += Math.min(4, Math.floor((number - 9) / 5));
  base.bodies.forEach((item, index) => {
    item.x += index % 2 ? shift : -shift * .45;
    item.y += ((number + index * 3) % 3) * 4;
    if (index % 5 === number % 5 && item.material === 'wood') { item.material = 'ice'; item.hp = 2; }
  });
  return base;
}

const ui = {
  shell: $('#gameShell'), canvas: $('#playfield'), ctx: $('#playfield').getContext('2d'), level: $('#levelValue'), name: $('#levelName'),
  targets: $('#targetsValue'), goalFill: $('#goalFill'), ammo: $('#ammoValue'), ammoDots: $('#ammoDots'), coins: $('#coinValue'),
  aim: $('#aimReadout'), toast: $('#toast'), floatLayer: $('#floatLayer'), modal: $('#modalLayer'),
  tutorial: $('#tutorialDialog'), pause: $('#pauseDialog'), result: $('#resultDialog'), fail: $('#failDialog'), stars: $('#resultStars'),
  reward: $('#rewardValue'), music: $('#musicToggle'), effects: $('#effectsToggle'), fire: $('#fireButton'), hint: $('#hintButton'),
};
const audio = new SplashBusterAudio();
const state = {
  level: 1, coins: 120, musicOn: true, effectsOn: true, tutorialSeen: false, paused: false,
  bodies: [], levelData: null, targetsTotal: 0, targetsLeft: 0, ammoLeft: 0, aim: { angle: 42 * Math.PI / 180, power: .78 },
  pointer: null, projectile: null, particles: [], stars: 0, busyUntil: 0, toastTimer: 0, hintUntil: 0,
  lastAimSound: 0, lastFrame: 0, raf: 0, coinsBefore: 120, won: false, failQueued: false,
  runId: 0, winTimer: 0, resultTimer: 0, failTimer: 0,
};

function safeLoad() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    state.level = Math.max(1, Number(saved.level) || 1);
    state.coins = Math.max(0, Number(saved.coins) || 120);
    state.musicOn = saved.musicOn !== false;
    state.effectsOn = saved.effectsOn !== false;
    state.tutorialSeen = Boolean(saved.tutorialSeen);
  } catch (_) { /* Storage is optional; start with a fresh level. */ }
}

function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ level: state.level, coins: state.coins, musicOn: state.musicOn, effectsOn: state.effectsOn, tutorialSeen: state.tutorialSeen })); }
  catch (_) { /* The current session remains playable without persistence. */ }
}

function setupLevel() {
  state.runId += 1;
  window.clearTimeout(state.winTimer);
  window.clearTimeout(state.resultTimer);
  window.clearTimeout(state.failTimer);
  state.levelData = makeLevel(state.level);
  state.bodies = state.levelData.bodies.map((item) => ({ ...item, angle: 0, vx: 0, vy: 0, va: 0, falling: false, hit: false, cleared: false, clearAt: 0, glow: false, landed: false }));
  state.targetsTotal = state.bodies.filter((item) => item.target).length;
  state.targetsLeft = state.targetsTotal;
  state.ammoLeft = state.levelData.shots;
  state.projectile = null;
  state.pointer = null;
  state.particles = [];
  state.won = false;
  state.busyUntil = 0;
  state.hintUntil = 0;
  state.failQueued = false;
  state.aim = { angle: 42 * Math.PI / 180, power: .78 };
  state.paused = false;
  ui.level.textContent = String(state.level);
  ui.name.textContent = state.levelData.name;
  ui.coins.textContent = String(state.coins);
  updateHud();
  save();
}

function updateHud() {
  ui.targets.textContent = String(state.targetsLeft);
  const cleared = state.targetsTotal - state.targetsLeft;
  ui.goalFill.style.width = `${state.targetsTotal ? cleared / state.targetsTotal * 100 : 100}%`;
  ui.ammo.textContent = String(state.ammoLeft);
  ui.ammoDots.replaceChildren(...Array.from({ length: state.levelData.shots }, (_, index) => {
    const dot = document.createElement('i');
    if (index >= state.ammoLeft) dot.classList.add('is-used');
    return dot;
  }));
  const angle = Math.round(state.aim.angle * 180 / Math.PI);
  ui.aim.innerHTML = `ANGLE ${angle}° <span>•</span> POWER ${Math.round(state.aim.power * 100)}%`;
  ui.fire.disabled = Boolean(state.projectile) || performance.now() < state.busyUntil || state.ammoLeft <= 0 || state.paused || state.won;
}

function openDialog(dialog) {
  ui.modal.hidden = false;
  for (const card of document.querySelectorAll('.dialog')) card.hidden = card !== dialog;
  state.paused = true;
  updateHud();
}

function closeDialog() {
  ui.modal.hidden = true;
  for (const card of document.querySelectorAll('.dialog')) card.hidden = true;
  state.paused = false;
  updateHud();
}

function toast(message, warm = false) {
  window.clearTimeout(state.toastTimer);
  ui.toast.textContent = message;
  ui.toast.classList.toggle('is-warm', warm);
  ui.toast.classList.add('is-visible');
  state.toastTimer = window.setTimeout(() => ui.toast.classList.remove('is-visible'), 1450);
}

function resizeCanvas() {
  const rect = ui.canvas.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  ui.canvas.width = Math.round(rect.width * dpr);
  ui.canvas.height = Math.round(rect.height * dpr);
  ui.ctx.setTransform(ui.canvas.width / W, 0, 0, ui.canvas.height / H, 0, 0);
}

function canvasPoint(event) {
  const rect = ui.canvas.getBoundingClientRect();
  return { x: (event.clientX - rect.left) * W / rect.width, y: (event.clientY - rect.top) * H / rect.height };
}

function getMuzzle() {
  return { x: MUZZLE.x + Math.cos(state.aim.angle) * 46, y: MUZZLE.y - Math.sin(state.aim.angle) * 46 };
}

function aimFrom(point) {
  const dx = point.x - MUZZLE.x;
  const dy = MUZZLE.y - point.y;
  if (Math.hypot(dx, dy) < 18) return;
  if (dx < -4 || dy < -4) return;
  const distance = Math.hypot(dx, dy);
  state.aim.power = Math.max(.48, Math.min(1.22, .45 + distance / 250));
  const speed = 720 * state.aim.power;
  let angle = Math.atan2(Math.max(5, dy), Math.max(12, dx));
  for (let pass = 0; pass < 3; pass += 1) {
    const startX = MUZZLE.x + Math.cos(angle) * 46;
    const startY = MUZZLE.y - Math.sin(angle) * 46;
    const shotX = Math.max(12, point.x - startX);
    const shotY = Math.max(5, startY - point.y);
    const cosine = Math.max(.18, Math.cos(angle));
    const gravityLift = GRAVITY * shotX * shotX / (2 * speed * speed * cosine * cosine);
    angle = Math.atan2(shotY + gravityLift, shotX);
  }
  state.aim.angle = Math.max(.19, Math.min(1.39, angle));
  const now = performance.now();
  if (now - state.lastAimSound > 85) { audio.playAim(); state.lastAimSound = now; }
  updateHud();
}

function launch() {
  audio.unlock();
  if (state.paused || state.won) return;
  if (state.ammoLeft <= 0) { toast('No shots left — restart the stage', true); return; }
  if (state.projectile || performance.now() < state.busyUntil) { toast('Wait for the splash to settle'); return; }
  state.ammoLeft -= 1;
  const muzzle = getMuzzle();
  const speed = 720 * state.aim.power;
  state.projectile = {
    x: muzzle.x, y: muzzle.y, vx: Math.cos(state.aim.angle) * speed, vy: -Math.sin(state.aim.angle) * speed,
    age: 0, trail: [], radius: 9,
  };
  state.busyUntil = performance.now() + 950;
  audio.playFire(state.aim.power);
  navigator.vibrate?.(10);
  updateHud();
  window.setTimeout(updateHud, 980);
}

function fireBurst(bodyHit, px, py, power) {
  const dir = Math.sign(bodyHit.x - MUZZLE.x) || 1;
  const now = performance.now();
  bodyHit.hit = true;
  if (bodyHit.material === 'barrel') {
    bodyHit.cleared = true;
    addParticles(px, py, 'barrel', 18, power);
    audio.playImpact('wood', power);
    explodeAt(bodyHit.x, bodyHit.y, bodyHit.group, power);
    toast('BARREL BLAST!');
  } else if (bodyHit.target) {
    startTargetFall(bodyHit, dir, power, now + 420);
    addParticles(px, py, bodyHit.material, bodyHit.material === 'glass' || bodyHit.material === 'ice' ? 25 : 17, power);
    audio.playImpact(bodyHit.material, power);
    collapseAbove(bodyHit.id, dir, power, now, new Set([bodyHit.id]), 1);
  } else {
    bodyHit.hp -= 1;
    addParticles(px, py, bodyHit.material, bodyHit.material === 'stone' || bodyHit.material === 'ice' ? 10 : 17, power * .7);
    audio.playImpact(bodyHit.material, power);
    if (bodyHit.hp <= 0) {
      bodyHit.cleared = true;
      collapseAbove(bodyHit.id, dir, power, now, new Set([bodyHit.id]), 0);
    } else {
      bodyHit.angle += (bodyHit.x < 245 ? -1 : 1) * .08;
    }
  }
  for (const neighbor of state.bodies) {
    if (neighbor === bodyHit || neighbor.cleared || neighbor.falling) continue;
    const distance = Math.hypot(neighbor.x - bodyHit.x, neighbor.y - bodyHit.y);
    if (distance > 46) continue;
    neighbor.falling = true;
    neighbor.vx += dir * (24 + power * 38);
    neighbor.vy -= 23 + power * 28;
    neighbor.va += neighbor.x < bodyHit.x ? -.45 : .45;
  }
  state.busyUntil = Math.max(state.busyUntil, performance.now() + (bodyHit.material === 'barrel' ? 1550 : 1150));
  if (bodyHit.material !== 'barrel') toast(bodyHit.target ? 'TARGET HIT!' : bodyHit.hp > 0 ? 'STONE / ICE CRACKED — HIT AGAIN' : 'SUPPORT BROKEN — CHAIN REACTION!');
  window.setTimeout(updateHud, bodyHit.material === 'barrel' ? 1650 : 1250);
}

function explodeAt(x, y, group, power) {
  addParticles(x, y, 'barrel', 52, 1.35);
  audio.playExplosion();
  document.body.classList.remove('is-shaking');
  void document.body.offsetWidth;
  document.body.classList.add('is-shaking');
  for (const item of state.bodies) {
    if (item.cleared) continue;
    const distance = Math.hypot(item.x - x, item.y - y);
    if (distance > 210) continue;
  if (item.material === 'barrel' && item.group !== group && !item.hit) {
      item.hit = true;
      item.cleared = true;
      addParticles(item.x, item.y, 'barrel', 18, .9);
      const runId = state.runId;
      window.setTimeout(() => { if (runId === state.runId) explodeAt(item.x, item.y, item.group, power * .72); }, 145);
      continue;
    }
    const force = Math.max(.16, 1 - distance / 230) * power;
    item.hit = true;
    item.falling = true;
    item.vx += Math.sign(item.x - x || 1) * (80 + force * 260);
    item.vy -= 90 + force * 135;
    item.va += (item.x < x ? -1 : 1) * (.8 + force * 1.3);
    if (item.target) startTargetFall(item, Math.sign(item.x - x) || 1, force, performance.now() + 420 + distance * .7);
    else if (distance < 118 && item.material !== 'barrel') {
      item.hp = 0;
      item.cleared = true;
      collapseAbove(item.id, Math.sign(item.x - x) || 1, force, performance.now(), new Set([item.id]), 0);
    }
  }
  state.busyUntil = Math.max(state.busyUntil, performance.now() + 1500);
}

function startTargetFall(item, direction, strength, clearAt) {
  if (item.cleared) return;
  item.falling = true;
  item.vx += direction * (48 + strength * 100) + (item.x - 250) * .12;
  item.vy -= 42 + strength * 65;
  item.va += direction * (.65 + strength * .9);
  if (!item.clearAt) item.clearAt = clearAt;
}

function collapseAbove(supportId, direction, strength, now, visited, depth) {
  if (depth > 8) return;
  for (const item of state.bodies) {
    if (item.cleared || visited.has(item.id) || !item.supports.includes(supportId)) continue;
    visited.add(item.id);
    item.falling = true;
    item.vx += direction * (35 + strength * 95) + (item.x - 250) * .08;
    item.vy -= 28 + strength * 48;
    item.va += direction * (.42 + strength * .72);
    if (item.target && !item.clearAt) item.clearAt = now + 520 + depth * 130;
    collapseAbove(item.id, direction, strength * .9, now, visited, depth + 1);
  }
}

function addParticles(x, y, material, amount, force = 1) {
  const palette = material === 'glass' ? ['#c5fff2', '#74e5dc', '#fff7cf', '#a5dbff']
    : material === 'ice' ? ['#e5ffff', '#a4f1ff', '#67cfe3', '#fff']
      : material === 'barrel' ? ['#ffda5c', '#ff9d42', '#f35b52', '#fff2b2']
        : material === 'stone' ? ['#c3d0d1', '#899a9f', '#627a88']
          : ['#ffcf78', '#f09557', '#ffe9aa', '#7dd9cd'];
  for (let index = 0; index < amount; index += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = (80 + Math.random() * 260) * force;
    state.particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 70, life: .5 + Math.random() * .65, maxLife: .5 + Math.random() * .65, size: 2.5 + Math.random() * 5, color: palette[index % palette.length], spin: Math.random() * 8, shard: material === 'glass' || material === 'ice' });
  }
}

function destroyTarget(item) {
  if (item.cleared) return;
  item.cleared = true;
  item.clearAt = 0;
  state.targetsLeft = Math.max(0, state.targetsLeft - 1);
  addParticles(item.x, item.y, item.material, item.material === 'glass' || item.material === 'ice' ? 22 : 15, .8);
  audio.playImpact(item.material, .75);
  floatScore(item.x, item.y, '+1');
  updateHud();
  if (state.targetsLeft === 0) {
    const runId = state.runId;
    state.winTimer = window.setTimeout(() => { if (runId === state.runId) finishLevel(); }, 650);
  }
}

function floatScore(x, y, value) {
  const span = document.createElement('span');
  span.className = 'float-score';
  span.textContent = value;
  span.style.left = `${x / W * 100}%`;
  span.style.top = `${y / H * 100}%`;
  ui.floatLayer.append(span);
  window.setTimeout(() => span.remove(), 1000);
}

function impact(projectile, item) {
  state.projectile = null;
  fireBurst(item, projectile.x, projectile.y, state.aim.power);
  updateHud();
}

function bodyAt(x, y) {
  const sorted = [...state.bodies].filter((item) => !item.cleared).sort((a, b) => b.y - a.y);
  return sorted.find((item) => Math.abs(x - item.x) <= item.w * .5 + 10 && Math.abs(y - item.y) <= item.h * .5 + 10);
}

function updatePhysics(dt, now) {
  const projectile = state.projectile;
  if (projectile) {
    const previousX = projectile.x;
    const previousY = projectile.y;
    projectile.age += dt;
    projectile.vy += GRAVITY * dt;
    projectile.x += projectile.vx * dt;
    projectile.y += projectile.vy * dt;
    projectile.trail.push({ x: previousX, y: previousY, life: 1 });
    if (projectile.trail.length > 8) projectile.trail.shift();
    const hit = bodyAt(projectile.x, projectile.y) || bodyAt((projectile.x + previousX) * .5, (projectile.y + previousY) * .5);
    if (hit) impact(projectile, hit);
    else if (projectile.age > 2.7 || projectile.x > 430 || projectile.x < -30 || projectile.y > 700) {
      state.projectile = null;
      toast('Missed! Adjust your angle and try again', true);
      updateHud();
    }
  }

  for (const item of state.bodies) {
    if (item.cleared || !item.falling) continue;
    item.vy += GRAVITY * dt;
    item.x += item.vx * dt;
    item.y += item.vy * dt;
    item.angle += item.va * dt;
    item.vx *= Math.pow(.995, dt * 60);
    item.va *= Math.pow(.992, dt * 60);
    if (item.y + item.h * .5 > GROUND && item.vy > 0) {
      item.y = GROUND - item.h * .5;
      item.vy *= -.17;
      item.vx *= .78;
      item.va *= .61;
      if (!item.landed && Math.abs(item.vy) > 65) {
        item.landed = true;
        addParticles(item.x, GROUND - 2, 'wood', 6, .3);
      }
      if (Math.abs(item.vy) < 45) item.vy = 0;
    }
    if (item.target && item.clearAt && now >= item.clearAt) destroyTarget(item);
    if (item.x < -100 || item.x > 500 || item.y > H + 100) {
      if (item.target) destroyTarget(item);
      else item.cleared = true;
    }
  }

  for (const particle of state.particles) {
    particle.life -= dt;
    particle.vy += (particle.shard ? 580 : 140) * dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vx *= .992;
    particle.spin += dt * 9;
  }
  state.particles = state.particles.filter((particle) => particle.life > 0);
  if (!state.paused && !state.won && state.ammoLeft === 0 && !state.projectile && now > state.busyUntil && state.targetsLeft > 0 && !state.failQueued) {
    state.failQueued = true;
    const runId = state.runId;
    state.failTimer = window.setTimeout(() => {
      if (runId === state.runId && !state.paused && !state.won && state.ammoLeft === 0 && state.targetsLeft > 0 && !state.projectile) openDialog(ui.fail);
      else state.failQueued = false;
    }, 500);
  }
}

function finishLevel() {
  if (state.won) return;
  state.won = true;
  state.stars = state.ammoLeft >= state.levelData.threeAt ? 3 : state.ammoLeft >= state.levelData.twoAt ? 2 : 1;
  const reward = 20 + state.stars * 10;
  state.coins += reward;
  $('#rewardValue').textContent = String(reward);
  ui.stars.innerHTML = Array.from({ length: 3 }, (_, index) => `<span class="${index < state.stars ? '' : 'dim'}">★</span>`).join('');
  ui.stars.setAttribute('aria-label', `${state.stars} stars`);
  ui.coins.textContent = String(state.coins);
  audio.playClear(state.stars);
  navigator.vibrate?.([15, 25, 45]);
  save();
  const runId = state.runId;
  state.resultTimer = window.setTimeout(() => { if (runId === state.runId) openDialog(ui.result); }, 260);
}

function restartLevel() {
  closeDialog();
  setupLevel();
  toast('Stage reset');
}

function nextLevel() {
  state.level += 1;
  closeDialog();
  setupLevel();
  toast(`Stage ${state.level} — ${state.levelData.name}`);
}

function showHint() {
  if (state.paused || state.won || state.targetsLeft <= 0) return;
  const target = state.bodies.find((item) => item.target && !item.cleared);
  const support = target && state.bodies.find((item) => item.group === target.group && !item.cleared && !item.target) || target;
  if (!support) return;
  state.bodies.forEach((item) => { item.glow = item.id === support.id; });
  const dx = support.x - MUZZLE.x;
  const dy = MUZZLE.y - support.y;
  state.aim.angle = Math.max(.19, Math.min(1.39, Math.atan2(dy, dx)));
  state.aim.power = Math.max(.65, Math.min(1.05, Math.hypot(dx, dy) / 260));
  state.hintUntil = performance.now() + 1900;
  ui.shell.classList.add('is-aiming');
  audio.unlock();
  audio.playAim();
  updateHud();
  toast('Aim for the glowing support');
  window.setTimeout(() => ui.shell.classList.remove('is-aiming'), 1850);
}

function drawBackground(ctx, now) {
  const sky = ctx.createLinearGradient(0, 0, 0, 570);
  sky.addColorStop(0, '#68d2e7'); sky.addColorStop(.53, '#c3f0e8'); sky.addColorStop(1, '#f7efc5');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,245,177,.82)'; ctx.beginPath(); ctx.arc(326, 171, 36, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.45)';
  cloud(ctx, 55, 190, .76); cloud(ctx, 350, 267, .52);
  ctx.fillStyle = '#91d9c1'; ctx.beginPath(); ctx.moveTo(0, 369); ctx.quadraticCurveTo(88, 328, 168, 371); ctx.quadraticCurveTo(287, 318, 400, 365); ctx.lineTo(400, 530); ctx.lineTo(0, 530); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#68c8b4'; ctx.beginPath(); ctx.moveTo(0, 415); ctx.quadraticCurveTo(117, 382, 202, 421); ctx.quadraticCurveTo(301, 386, 400, 420); ctx.lineTo(400, 550); ctx.lineTo(0, 550); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(239,255,225,.58)';
  for (let index = 0; index < 5; index += 1) {
    const y = 445 + index * 16;
    ctx.beginPath(); ctx.ellipse(210 + Math.sin(now / 3400 + index) * 18, y, 90 - index * 8, 2, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#f4d994'; ctx.beginPath(); ctx.moveTo(0, 488); ctx.quadraticCurveTo(114, 465, 202, 489); ctx.quadraticCurveTo(303, 461, 400, 486); ctx.lineTo(400, 760); ctx.lineTo(0, 760); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.34)';
  for (let index = 0; index < 16; index += 1) {
    const x = (index * 67 + 21) % 400; const y = 551 + (index % 4) * 47;
    ctx.beginPath(); ctx.ellipse(x, y, 7 + index % 3 * 3, 2, -.3, 0, Math.PI * 2); ctx.fill();
  }
}

function cloud(ctx, x, y, scale) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); ctx.beginPath();
  ctx.arc(0, 9, 12, Math.PI, 0); ctx.arc(17, 0, 18, Math.PI, 0); ctx.arc(36, 9, 13, Math.PI, 0); ctx.lineTo(47, 19); ctx.lineTo(-12, 19); ctx.closePath(); ctx.fill(); ctx.restore();
}

function drawArena(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(52,111,114,.19)'; ctx.beginPath(); ctx.ellipse(266, 523, 136, 25, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(139, 489); ctx.lineTo(339, 489); ctx.lineTo(374, 510); ctx.lineTo(174, 510); ctx.closePath();
  const side = ctx.createLinearGradient(0, 490, 0, 530); side.addColorStop(0, '#e7aa67'); side.addColorStop(1, '#bd7955'); ctx.fillStyle = side; ctx.fill(); ctx.strokeStyle = '#a76750'; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(139, 489); ctx.lineTo(339, 489); ctx.lineTo(374, 468); ctx.lineTo(174, 468); ctx.closePath();
  const top = ctx.createLinearGradient(0, 464, 0, 508); top.addColorStop(0, '#ffe6aa'); top.addColorStop(1, '#e3b97b'); ctx.fillStyle = top; ctx.fill(); ctx.strokeStyle = '#fff0c3'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(154,111,70,.18)'; ctx.lineWidth = 1;
  for (let x = 190; x < 340; x += 38) { ctx.beginPath(); ctx.moveTo(x, 469); ctx.lineTo(x - 33, 489); ctx.stroke(); }
  ctx.restore();
}

function drawAim(ctx, now) {
  const muzzle = getMuzzle();
  const speed = 720 * state.aim.power;
  let firstHit = null;
  for (let index = 1; index <= 28; index += 1) {
    const t = index * .055;
    const x = muzzle.x + Math.cos(state.aim.angle) * speed * t;
    const y = muzzle.y - Math.sin(state.aim.angle) * speed * t + .5 * GRAVITY * t * t;
    if (x > W || y > H || x < 0) break;
    if (bodyAt(x, y)) { firstHit = { x, y }; break; }
    const alpha = .73 * (1 - index / 31);
    ctx.fillStyle = `rgba(255,255,241,${alpha})`;
    ctx.beginPath(); ctx.arc(x, y, 2.1 + (index % 3) * .25, 0, Math.PI * 2); ctx.fill();
  }
  if (firstHit) {
    const pulse = 7 + Math.sin(now / 100) * 2;
    ctx.strokeStyle = 'rgba(255,255,235,.88)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(firstHit.x, firstHit.y, pulse, 0, Math.PI * 2); ctx.stroke();
  }
  if (now < state.hintUntil) {
    const target = state.bodies.find((item) => item.glow && !item.cleared);
    if (target) {
      ctx.strokeStyle = 'rgba(255,250,122,.94)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(target.x, target.y, 27 + Math.sin(now / 100) * 4, 0, Math.PI * 2); ctx.stroke();
    }
  }
}

function drawCannon(ctx) {
  ctx.save();
  ctx.translate(MUZZLE.x - 8, MUZZLE.y + 5);
  ctx.fillStyle = 'rgba(63,106,109,.22)'; ctx.beginPath(); ctx.ellipse(9, 16, 47, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#61758b'; ctx.beginPath(); ctx.ellipse(0, 5, 29, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f29b48'; ctx.strokeStyle = '#b96743'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(-31, -3, 62, 22, 9); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffe2a0'; ctx.beginPath(); ctx.ellipse(-21, 4, 6, 3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.save(); ctx.translate(MUZZLE.x, MUZZLE.y); ctx.rotate(-state.aim.angle);
  const tube = ctx.createLinearGradient(0, -21, 0, 16); tube.addColorStop(0, '#70d0df'); tube.addColorStop(.48, '#3caabd'); tube.addColorStop(1, '#277e9c');
  ctx.fillStyle = tube; ctx.strokeStyle = '#fff1c2'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(-3, -17, 52, 31, 11); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#368ca7'; ctx.beginPath(); ctx.ellipse(48, -1.5, 7, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#d8f9ee'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(49, -1.5, 4.3, 11, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function drawBody(ctx, item, now) {
  if (item.cleared) return;
  const palette = COLORS[item.material] || COLORS.wood;
  const [bright, dark, highlight] = palette;
  const flash = item.glow && now < state.hintUntil;
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(item.angle);
  ctx.fillStyle = `rgba(68,92,86,${item.falling ? .13 : .2})`;
  ctx.beginPath(); ctx.ellipse(4, item.h * .48 + 4, item.w * .58, 6, 0, 0, Math.PI * 2); ctx.fill();

  if (item.material === 'glass' || item.material === 'fruit') drawJar(ctx, item, bright, dark, highlight, flash);
  else if (item.material === 'duck') drawDuck(ctx, item, bright, dark, highlight, flash);
  else if (item.material === 'can') drawCan(ctx, item, bright, dark, highlight, flash);
  else if (item.material === 'barrel') drawBarrel(ctx, item, bright, dark, highlight, flash);
  else drawCrate(ctx, item, bright, dark, highlight, flash);
  if (item.target) {
    ctx.fillStyle = 'rgba(255,249,187,.9)'; ctx.beginPath(); ctx.arc(0, 0, 3.1, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawDuck(ctx, item, bright, dark, highlight, flash) {
  const w = item.w; const h = item.h;
  ctx.fillStyle = bright; ctx.strokeStyle = flash ? '#fff47c' : 'rgba(255,255,255,.88)'; ctx.lineWidth = flash ? 3 : 2;
  ctx.beginPath(); ctx.ellipse(-2, 4, w * .41, h * .31, -.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(w * .23, -h * .2, w * .22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(w * .39, -h * .18); ctx.lineTo(w * .63, -h * .12); ctx.lineTo(w * .4, -h * .03); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#344c55'; ctx.beginPath(); ctx.arc(w * .28, -h * .24, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = highlight; ctx.beginPath(); ctx.ellipse(-w * .1, 0, w * .19, h * .13, -.28, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.48)'; ctx.beginPath(); ctx.ellipse(-w * .05, h * .3, w * .3, 3, 0, 0, Math.PI * 2); ctx.fill();
}

function drawCan(ctx, item, bright, dark, highlight, flash) {
  const w = item.w; const h = item.h;
  const fill = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); fill.addColorStop(0, dark); fill.addColorStop(.28, bright); fill.addColorStop(.7, '#f18a72'); fill.addColorStop(1, dark);
  ctx.fillStyle = fill; ctx.strokeStyle = flash ? '#fff37a' : '#fff5cf'; ctx.lineWidth = flash ? 3 : 1.6;
  ctx.beginPath(); ctx.roundRect(-w * .45, -h * .43, w * .9, h * .86, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d9edf0'; ctx.beginPath(); ctx.ellipse(0, -h * .42, w * .45, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#99bac3'; ctx.beginPath(); ctx.ellipse(0, -h * .42, w * .25, 2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = highlight; ctx.beginPath(); ctx.roundRect(-w * .33, -h * .25, 4, h * .46, 2); ctx.fill();
  ctx.fillStyle = '#fff5c9'; ctx.beginPath(); ctx.arc(2, 1, Math.min(w, h) * .2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e86857'; ctx.font = '900 12px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('★', 2, 2);
}

function drawCrate(ctx, item, bright, dark, highlight, flash) {
  const w = item.w; const h = item.h; const bevel = Math.min(8, w * .12);
  const front = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); front.addColorStop(0, highlight); front.addColorStop(.35, bright); front.addColorStop(1, dark);
  const depth = Math.max(5, Math.min(11, h * .22));
  const top = ctx.createLinearGradient(0, -h / 2 - depth, 0, -h / 2); top.addColorStop(0, highlight); top.addColorStop(1, bright);
  ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(-w / 2 + depth, -h / 2 - depth); ctx.lineTo(w / 2 + depth, -h / 2 - depth); ctx.lineTo(w / 2, -h / 2); ctx.closePath();
  ctx.fillStyle = top; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.58)'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(w / 2, -h / 2); ctx.lineTo(w / 2 + depth, -h / 2 - depth); ctx.lineTo(w / 2 + depth, h / 2 - depth); ctx.lineTo(w / 2, h / 2); ctx.closePath();
  const side = ctx.createLinearGradient(w / 2, 0, w / 2 + depth, 0); side.addColorStop(0, dark); side.addColorStop(1, 'rgba(66,87,108,.8)'); ctx.fillStyle = side; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, item.material === 'stone' ? 5 : 7); ctx.fillStyle = front; ctx.fill();
  ctx.lineWidth = flash ? 3 : 1.7; ctx.strokeStyle = flash ? '#fff584' : 'rgba(255,255,255,.65)'; ctx.stroke();
  if (item.material === 'wood') {
    ctx.strokeStyle = 'rgba(117,68,43,.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-w * .34, -h * .2); ctx.lineTo(w * .34, -h * .2); ctx.moveTo(-w * .34, h * .18); ctx.lineTo(w * .34, h * .18); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,238,190,.5)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-w * .42, -h * .4); ctx.lineTo(-w * .42, h * .4); ctx.moveTo(w * .42, -h * .4); ctx.lineTo(w * .42, h * .4); ctx.stroke();
    if (w > 70) { ctx.strokeStyle = 'rgba(112,66,43,.42)'; ctx.beginPath(); ctx.moveTo(-w * .36, -h * .38); ctx.lineTo(w * .36, h * .38); ctx.moveTo(w * .36, -h * .38); ctx.lineTo(-w * .36, h * .38); ctx.stroke(); }
  } else if (item.material === 'stone') {
    ctx.fillStyle = 'rgba(246,253,241,.35)'; ctx.beginPath(); ctx.ellipse(-w * .12, -h * .18, w * .17, 3, -.28, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(53,85,105,.33)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(w * .06, -h * .38); ctx.lineTo(-w * .03, -h * .04); ctx.lineTo(w * .11, h * .36); ctx.stroke();
  } else {
    ctx.fillStyle = 'rgba(238,255,255,.28)'; ctx.beginPath(); ctx.moveTo(-w * .34, -h * .35); ctx.lineTo(-w * .17, -h * .35); ctx.lineTo(-w * .25, h * .32); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.44)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-w * .36, h * .13); ctx.lineTo(-w * .03, -h * .2); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.roundRect(-w / 2 + bevel * .35, -h / 2 + 2, w - bevel, 3, 2); ctx.fill();
}

function drawJar(ctx, item, bright, dark, highlight, flash) {
  const w = item.w; const h = item.h;
  const glass = item.material === 'glass';
  ctx.fillStyle = glass ? 'rgba(116,237,224,.83)' : bright;
  ctx.strokeStyle = flash ? '#fff47c' : 'rgba(255,255,255,.88)'; ctx.lineWidth = flash ? 3 : 2;
  ctx.beginPath(); ctx.roundRect(-w * .43, -h * .33, w * .86, h * .68, w * .21); ctx.fill(); ctx.stroke();
  ctx.fillStyle = glass ? '#71ded6' : dark; ctx.beginPath(); ctx.roundRect(-w * .25, -h * .49, w * .5, h * .19, 4); ctx.fill();
  ctx.fillStyle = highlight; ctx.beginPath(); ctx.roundRect(-w * .23, -h * .54, w * .46, 5, 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.roundRect(-w * .3, -h * .22, Math.max(3, w * .12), h * .35, 3); ctx.fill();
  if (item.material === 'fruit') {
    ctx.fillStyle = '#f6654f'; ctx.beginPath(); ctx.arc(0, h * .01, Math.min(w, h) * .25, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#69bd66'; ctx.beginPath(); ctx.ellipse(2, -h * .19, 6, 3, -.45, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(255,250,201,.82)'; ctx.beginPath(); ctx.arc(0, 1, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e87955'; ctx.beginPath(); ctx.arc(0, 1, 2.1, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.ellipse(0, h * .34, w * .32, 3, 0, 0, Math.PI * 2); ctx.fill();
}

function drawBarrel(ctx, item, bright, dark, highlight, flash) {
  const w = item.w; const h = item.h;
  ctx.fillStyle = bright; ctx.strokeStyle = flash ? '#fff47c' : 'rgba(255,255,255,.75)'; ctx.lineWidth = flash ? 3 : 1.5;
  ctx.beginPath(); ctx.roundRect(-w * .43, -h * .43, w * .86, h * .86, w * .18); ctx.fill(); ctx.stroke();
  ctx.fillStyle = dark; ctx.beginPath(); ctx.roundRect(-w * .49, -h * .35, w * .98, 7, 3); ctx.fill(); ctx.roundRect(-w * .49, h * .22, w * .98, 7, 3); ctx.fill();
  ctx.fillStyle = highlight; ctx.beginPath(); ctx.ellipse(0, -h * .43, w * .43, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff1b2'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ed6d45'; ctx.font = '900 15px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('!', 0, 1);
}

function drawProjectile(ctx) {
  const ball = state.projectile;
  if (!ball) return;
  for (let index = 0; index < ball.trail.length; index += 1) {
    const dot = ball.trail[index];
    ctx.fillStyle = `rgba(255,249,213,${(index + 1) / (ball.trail.length + 2) * .45})`;
    ctx.beginPath(); ctx.arc(dot.x, dot.y, 2.2 + index * .5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(56,83,104,.24)'; ctx.beginPath(); ctx.ellipse(ball.x + 4, ball.y + 11, 11, 4, 0, 0, Math.PI * 2); ctx.fill();
  const ballGrad = ctx.createRadialGradient(ball.x - 4, ball.y - 5, 1, ball.x, ball.y, ball.radius + 2);
  ballGrad.addColorStop(0, '#ffffff'); ballGrad.addColorStop(.26, '#dceef3'); ballGrad.addColorStop(.65, '#8ba6be'); ballGrad.addColorStop(1, '#415c78');
  ctx.fillStyle = ballGrad; ctx.strokeStyle = '#fff8d8'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
}

function drawParticles(ctx) {
  for (const particle of state.particles) {
    const alpha = Math.max(0, particle.life / particle.maxLife);
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(particle.x, particle.y); ctx.rotate(particle.spin);
    ctx.fillStyle = particle.color;
    if (particle.shard) { ctx.beginPath(); ctx.moveTo(-particle.size, -particle.size * .4); ctx.lineTo(particle.size * .8, -particle.size); ctx.lineTo(particle.size, particle.size); ctx.closePath(); ctx.fill(); }
    else { ctx.beginPath(); ctx.arc(0, 0, particle.size * alpha, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
}

function render(now) {
  const ctx = ui.ctx;
  ctx.clearRect(0, 0, W, H);
  drawBackground(ctx, now);
  drawArena(ctx);
  if (!state.projectile) drawAim(ctx, now);
  const drawables = state.bodies.filter((item) => !item.cleared).sort((a, b) => a.y - b.y);
  for (const item of drawables) drawBody(ctx, item, now);
  drawCannon(ctx);
  drawProjectile(ctx);
  drawParticles(ctx);
}

function frame(now) {
  const dt = Math.min(.032, Math.max(0, (now - (state.lastFrame || now)) / 1000));
  state.lastFrame = now;
  if (!state.paused) updatePhysics(dt, now);
  render(now);
  state.raf = window.requestAnimationFrame(frame);
}

function bindUI() {
  ui.canvas.addEventListener('pointerdown', (event) => {
    if (state.paused || state.won || state.projectile) return;
    audio.unlock();
    state.pointer = { id: event.pointerId };
    try { ui.canvas.setPointerCapture(event.pointerId); } catch (_) { /* Pointer capture is optional. */ }
    aimFrom(canvasPoint(event));
    ui.shell.classList.add('is-aiming');
    event.preventDefault();
  });
  ui.canvas.addEventListener('pointermove', (event) => {
    if (!state.pointer || state.pointer.id !== event.pointerId) return;
    aimFrom(canvasPoint(event));
  });
  const endAim = (event) => {
    if (!state.pointer || state.pointer.id !== event.pointerId) return;
    state.pointer = null;
    try { ui.canvas.releasePointerCapture(event.pointerId); } catch (_) { /* It may already be released. */ }
    ui.shell.classList.remove('is-aiming');
  };
  ui.canvas.addEventListener('pointerup', endAim);
  ui.canvas.addEventListener('pointercancel', endAim);
  ui.fire.addEventListener('click', launch);
  ui.hint.addEventListener('click', showHint);
  $('#pauseButton').addEventListener('click', () => { audio.unlock(); openDialog(ui.pause); });
  $('#tutorialButton').addEventListener('click', () => { state.tutorialSeen = true; save(); audio.unlock(); closeDialog(); });
  $('#skipTutorial').addEventListener('click', () => { state.tutorialSeen = true; save(); closeDialog(); });
  $('#restartButton').addEventListener('click', restartLevel);
  $('#nextButton').addEventListener('click', nextLevel);
  $('#retryButton').addEventListener('click', restartLevel);
  document.querySelectorAll('[data-resume]').forEach((button) => button.addEventListener('click', closeDialog));
  ui.music.addEventListener('click', () => {
    audio.unlock(); state.musicOn = !state.musicOn; audio.setMusic(state.musicOn); updateToggle(ui.music, state.musicOn); save();
  });
  ui.effects.addEventListener('click', () => {
    audio.unlock(); state.effectsOn = !state.effectsOn; audio.setEffects(state.effectsOn); updateToggle(ui.effects, state.effectsOn); save();
  });
  $('#coinButton').addEventListener('click', () => toast('Coins are earned by clearing stages'));
  window.addEventListener('resize', resizeCanvas, { passive: true });
  document.addEventListener('keydown', (event) => {
    if (event.key === ' ' || event.key === 'Enter') { if (!state.paused) { event.preventDefault(); launch(); } }
    if (event.key === 'Escape') { if (!ui.modal.hidden) closeDialog(); else openDialog(ui.pause); }
    if (event.key === 'ArrowLeft') { state.aim.angle = Math.min(1.39, state.aim.angle + .035); updateHud(); }
    if (event.key === 'ArrowRight') { state.aim.angle = Math.max(.19, state.aim.angle - .035); updateHud(); }
    if (event.key.toLowerCase() === 'r' && !state.paused) restartLevel();
  });
}

function updateToggle(button, enabled) {
  button.setAttribute('aria-pressed', String(enabled));
  button.querySelector('b').textContent = enabled ? 'ON' : 'OFF';
}

function boot() {
  safeLoad();
  setupLevel();
  audio.setMusic(state.musicOn);
  audio.setEffects(state.effectsOn);
  updateToggle(ui.music, state.musicOn);
  updateToggle(ui.effects, state.effectsOn);
  resizeCanvas();
  bindUI();
  if (!state.tutorialSeen) openDialog(ui.tutorial);
  state.raf = window.requestAnimationFrame(frame);
  if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}

boot();
