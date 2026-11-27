// game/main.js — Giblet's Midnight Run: the game loop, input, collisions and
// the run itself. Giblet escapes Farmer Marlow across four night zones
// (farmyard, barn loft, kitchen, moonlit woods), jumping, hiding in leaf
// piles, spending corn on decoys and smoke, and reaching the woods' edge.
import { SoundBank } from './audio.js';
import { ZONES, zoneForDistance, zoneIndexForDistance, drawZoneBackdrop, ESCAPE_DISTANCE } from './zones.js';
import { createTurkey, updateTurkey, drawTurkey, hatForScore } from './turkey.js';
import { createFarmer, updateFarmer, drawFarmer, farmerSeesTurkey, sendFarmerToDecoy } from './farmer.js';
import { spawnKnife, updateKnives, drawKnife } from './knife.js';
import { createOven, updateOvens, ovenHotSpan, drawOven } from './oven.js';
import {
  createCorn, createLeafPile, createDecoy, updateCorn, updateDecoys,
  turkeyInLeafPile, drawCorn, drawLeafPile, drawDecoy, drawSmoke,
  DECOY_COST, SMOKE_COST,
} from './tools.js';
import { drawHud, drawTitle, drawEnd } from './hud.js';
import { applyShot } from './shots.js';

const W = 1280;
const H = 800;
const GROUND_Y = 640;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;
const statusEl = document.getElementById('status');

const sounds = new SoundBank();

function randomSpot() {
  return { x: 90 + Math.random() * (W - 180), y: GROUND_Y - 40 - Math.random() * 30 };
}

function freshState() {
  return {
    phase: 'title',
    score: 0,
    distance: 0,
    lives: 3,
    corn: 0,
    cornGathered: 0,
    decoysThrown: 0,
    smokeUsed: 0,
    zonesReached: 1,
    best: 0,
    bestTime: 0,
    time: 0,
    knifeTimer: 2.4,
    cornTimer: 1,
    banner: '',
    bannerColor: '#d92b2b',
    bannerTimer: 0,
    farmerAlert: 0,
    turkey: createTurkey(220, GROUND_Y),
    farmer: createFarmer(980, GROUND_Y, ZONES[0].patrol),
    ovens: [],
    knives: [],
    cornPiles: [createCorn(420, 600), createCorn(700, 600), createCorn(980, 600)],
    leafPiles: [createLeafPile(180, GROUND_Y), createLeafPile(1120, GROUND_Y)],
    decoys: [],
    smoke: [],
    wasSeen: false,
  };
}

const state = freshState();
try {
  state.best = Number(window.localStorage.getItem('giblet-midnight-best') || 0) || 0;
  state.bestTime = Number(window.localStorage.getItem('giblet-midnight-best-time') || 0) || 0;
} catch { state.best = 0; state.bestTime = 0; }

function currentZone() {
  return zoneForDistance(state.distance);
}

function rebuildZoneBits(zone) {
  state.ovens = [];
  for (let i = 0; i < zone.ovenCount; i++) {
    state.ovens.push(createOven(240 + i * 560 + Math.random() * 120, GROUND_Y));
  }
  state.leafPiles = [];
  for (let i = 0; i < zone.leafCount; i++) {
    state.leafPiles.push(createLeafPile(140 + i * 340 + Math.random() * 90, GROUND_Y));
  }
  state.farmer.patrol = zone.patrol.slice();
}

function setBanner(text, color) {
  state.banner = text;
  state.bannerColor = color || '#d92b2b';
  state.bannerTimer = 2.2;
}

function startRun() {
  const best = state.best;
  const bestTime = state.bestTime;
  Object.assign(state, freshState());
  state.best = best;
  state.bestTime = bestTime;
  state.phase = 'play';
  sounds.ensure();
  sounds.gobble();
  setBanner('RUN, GIBLET! THANKSGIVING IS COMING!', '#ffd23a');
  announce('The run begins. Escape Farmer Marlow and reach the moonlit woods.');
}

function endRun(escaped) {
  state.phase = escaped ? 'escaped' : 'caught';
  state.score = Math.floor(state.score);
  if (state.score > state.best) {
    state.best = state.score;
    try { window.localStorage.setItem('giblet-midnight-best', String(state.best)); } catch { /* offline play */ }
  }
  if (escaped && (state.bestTime === 0 || state.time < state.bestTime)) {
    state.bestTime = Math.floor(state.time);
    try { window.localStorage.setItem('giblet-midnight-best-time', String(state.bestTime)); } catch { /* offline play */ }
  }
  if (escaped) sounds.escaped(); else sounds.caught();
  announce(escaped ? 'Escaped! Giblet is free.' : 'Caught! Farmer Marlow got Giblet.');
}

function hurtTurkey(reason) {
  if (state.turkey.invulnerable > 0 || state.phase !== 'play') return;
  state.lives -= 1;
  state.turkey.invulnerable = 2;
  sounds.hit();
  setBanner(reason, '#d92b2b');
  state.turkey.x = Math.max(60, state.turkey.x - 110);
  state.turkey.vy = -260;
  state.turkey.onGround = false;
  if (state.lives <= 0) endRun(false);
}

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

const input = { left: false, right: false, jump: false, jumpPressed: false };

function keyOf(e) {
  const k = e.key.toLowerCase();
  if (k === 'arrowleft' || k === 'a') return 'left';
  if (k === 'arrowright' || k === 'd') return 'right';
  if (k === 'arrowup' || k === 'w' || k === ' ') return 'jump';
  return k;
}

window.addEventListener('keydown', (e) => {
  const k = keyOf(e);
  if (k === 'left' || k === 'right') { input[k] = true; e.preventDefault(); }
  if (k === 'jump') {
    if (!input.jump) {
      input.jumpPressed = true;
      if (state.phase === 'play' && (state.turkey.onGround || state.turkey.coyote > 0)) sounds.jump();
    }
    input.jump = true;
    e.preventDefault();
  }
  sounds.ensure();
  if (e.key === 'Enter' || e.key === ' ') {
    if (state.phase === 'title') startRun();
    else if (state.phase === 'caught' || state.phase === 'escaped') startRun();
  }
  if (k === 'r' && (state.phase === 'caught' || state.phase === 'escaped')) startRun();
  if (k === 'm') { sounds.muted = !sounds.muted; setBanner(sounds.muted ? 'SOUND OFF' : 'SOUND ON', '#fff'); }
  if (state.phase === 'play' && k === '1') throwDecoy();
  if (state.phase === 'play' && k === '2') puffSmoke();
});

window.addEventListener('keyup', (e) => {
  const k = keyOf(e);
  if (k === 'left' || k === 'right') input[k] = false;
  if (k === 'jump') input.jump = false;
});

canvas.addEventListener('pointerdown', (e) => {
  sounds.ensure();
  if (state.phase === 'title' || state.phase === 'caught' || state.phase === 'escaped') {
    startRun();
    return;
  }
  if (state.phase !== 'play') return;
  // Click to jump toward the pointer: a mouse control for the jump.
  if (!input.jump) input.jumpPressed = true;
  input.jump = true;
  setTimeout(() => { input.jump = false; }, 180);
  sounds.click();
});

function throwDecoy() {
  if (state.corn < DECOY_COST) { setBanner(`NEED ${DECOY_COST} CORN FOR A DECOY`, '#e8a13a'); return; }
  state.corn -= DECOY_COST;
  state.decoysThrown += 1;
  state.decoys.push(createDecoy(state.turkey.x - state.turkey.dir * 70, GROUND_Y - 16));
  sounds.decoy();
  setBanner('DECOY! MARLOW TOOK THE BAIT!', '#9ab86a');
}

function puffSmoke() {
  if (state.corn < SMOKE_COST) { setBanner(`NEED ${SMOKE_COST} CORN FOR SMOKE`, '#e8a13a'); return; }
  state.corn -= SMOKE_COST;
  state.smokeUsed += 1;
  state.smoke.push({ x: state.turkey.x, y: state.turkey.y, life: 3 });
  state.smoke.push({ x: state.turkey.x - 40, y: state.turkey.y + 8, life: 3 });
  state.smoke.push({ x: state.turkey.x + 40, y: state.turkey.y + 8, life: 3 });
  sounds.smoke();
  setBanner('SMOKE! HE LOST YOUR TRAIL!', '#9ab86a');
}

function update(dt) {
  if (state.phase !== 'play') return;
  state.time += dt;
  const zone = currentZone();
  const zoneIndex = zoneIndexForDistance(state.distance);
  if (zoneIndex + 1 > state.zonesReached) {
    state.zonesReached = zoneIndex + 1;
    rebuildZoneBits(zone);
    setBanner(`${zone.name}! ${zone.tagline}`, '#ffd23a');
    sounds.gobble();
  }

  updateTurkey(state.turkey, input, dt, GROUND_Y, W);
  input.jumpPressed = false;
  const moving = state.turkey.moving;
  if (moving && state.turkey.dir === 1) {
    state.distance += dt * 12;
    state.score += dt * 6;
  }
  if (moving) state.score += dt * 2;

  // Leaf-pile hiding: stand still inside one and Marlow loses the trail.
  const pile = turkeyInLeafPile(state.turkey, state.leafPiles);
  state.turkey.hidden = !!pile && !moving && state.turkey.onGround;
  if (state.turkey.hidden) state.score += dt * 2;

  // Smoke breaks the farmer's line of sight while any puff is up.
  const smoked = state.smoke.length > 0;

  // Farmer: chased by a decoy first, otherwise by the turkey.
  const decoy = state.decoys[0];
  if (decoy) {
    if (sendFarmerToDecoy(state.farmer, decoy, dt, zone)) state.decoys.shift();
  } else {
    const result = updateFarmer(state.farmer, state.turkey, dt, zone, GROUND_Y, smoked);
    if (result === 'cornered') {
      setBanner('CORNERED AT THE FENCE!', '#d92b2b');
      sounds.spotted();
    } else if (result === 'caught') {
      endRun(false);
      return;
    }
  }
  state.farmerAlert = state.farmer.alert;
  const seen = farmerSeesTurkey(state.farmer, state.turkey, zone.coneRange, smoked);
  if (seen && !state.wasSeen) {
    setBanner('SPOTTED! RUN!', '#d92b2b');
    sounds.spotted();
    announce('Spotted! Farmer Marlow is chasing you.');
  }
  state.wasSeen = seen;

  // Knives fall on the zone's rhythm.
  state.knifeTimer -= dt;
  if (state.knifeTimer <= 0) {
    state.knives.push(spawnKnife(W, zone, state.turkey.x));
    state.knifeTimer = zone.knifeEvery * (0.8 + Math.random() * 0.5);
  }
  const knifeStep = updateKnives(state.knives, dt, GROUND_Y);
  state.knives = knifeStep.knives;
  if (knifeStep.landed > 0) sounds.knifeThud();

  // Ovens pulse and jet.
  updateOvens(state.ovens, dt, sounds);

  // Corn pickups.
  state.cornTimer -= dt;
  if (state.cornTimer <= 0) {
    const spot = randomSpot();
    state.cornPiles.push(createCorn(spot.x, spot.y));
    state.cornTimer = zone.cornEvery;
  }
  updateCorn(state.cornPiles, dt, state.time);
  state.cornPiles = state.cornPiles.filter((cob) => {
    if (!cob.taken && Math.hypot(cob.x - state.turkey.x, cob.y - state.turkey.y) < 40) {
      cob.taken = true;
      state.corn += 1;
      state.cornGathered += 1;
      state.score += 25;
      state.distance += 4;
      sounds.corn();
      return false;
    }
    return !cob.taken;
  });
  state.decoys = updateDecoys(state.decoys, dt);
  for (const p of state.smoke) p.life -= dt;
  state.smoke = state.smoke.filter((p) => p.life > 0);

  // Hat unlocks as the score grows.
  const hat = hatForScore(state.score);
  if (hat.id !== state.turkey.hat) {
    state.turkey.hat = hat.id;
    setBanner(`NEW HAT: ${hat.name.toUpperCase()}!`, '#ffd23a');
    sounds.hat();
  }

  // Collisions: farmer catch, oven flame, knife strike.
  if (state.turkey.invulnerable <= 0) {
    if (Math.hypot(state.farmer.x - state.turkey.x, state.farmer.y - state.turkey.y) < 52
        && state.farmer.state !== 'cornered') {
      hurtTurkey('CAUGHT BY FARMER MARLOW!');
    }
    for (const oven of state.ovens) {
      const span = ovenHotSpan(oven);
      if (span && state.turkey.x > span.x0 && state.turkey.x < span.x1
          && state.turkey.y + state.turkey.h > span.y - 10) {
        hurtTurkey('TOO HOT! THE OVEN BITES!');
        break;
      }
    }
    for (const knife of state.knives) {
      if (knife.state === 'falling' && Math.hypot(knife.x - state.turkey.x, knife.y - state.turkey.y) < 36) {
        hurtTurkey('OUCH! A CARVING KNIFE!');
        break;
      }
    }
  }

  // The woods' edge: run far enough and slip through the fence gap.
  if (state.distance >= ESCAPE_DISTANCE) {
    if (state.turkey.x > W - 90) endRun(true);
  }

  if (state.bannerTimer > 0) state.bannerTimer -= dt;
  sounds.musicTick(dt, moving);
}

function drawExitGap(ctx, time) {
  const zone = currentZone();
  if (zone.id !== 'woods') return;
  const open = state.distance >= ESCAPE_DISTANCE;
  ctx.save();
  ctx.translate(W - 46, GROUND_Y - 60);
  if (open) {
    ctx.globalAlpha = 0.55 + Math.sin(time * 5) * 0.25;
    ctx.fillStyle = '#9ab86a';
    ctx.beginPath();
    ctx.arc(0, 0, 54, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.strokeStyle = '#5a3a1e';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-30, -50);
  ctx.lineTo(-30, 60);
  ctx.moveTo(30, -50);
  ctx.lineTo(30, 60);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(open ? 'FREEDOM!' : `${Math.floor(ESCAPE_DISTANCE - state.distance)}m`, 0, -62);
  ctx.restore();
}

function draw(state, time) {
  const zone = currentZone();
  drawZoneBackdrop(ctx, W, H, zone, time, GROUND_Y);
  drawExitGap(ctx, time);
  for (const pile of state.leafPiles) {
    drawLeafPile(ctx, pile, state.turkey.hidden && turkeyInLeafPile(state.turkey, state.leafPiles) === pile);
  }
  for (const cob of state.cornPiles) drawCorn(ctx, cob, time);
  for (const decoy of state.decoys) drawDecoy(ctx, decoy);
  for (const oven of state.ovens) drawOven(ctx, oven, time);
  for (const knife of state.knives) drawKnife(ctx, knife, GROUND_Y);
  drawSmoke(ctx, state.smoke);
  drawFarmer(ctx, state.farmer, time, zone);
  drawTurkey(ctx, state.turkey, time, GROUND_Y);
  if (state.phase === 'play' || state.phase === 'caught' || state.phase === 'escaped') {
    drawHud(ctx, W, state, zone);
  }
  if (state.phase === 'title') drawTitle(ctx, W, H, time, state.best, state.bestTime);
  if (state.phase === 'caught' || state.phase === 'escaped') drawEnd(ctx, W, H, state);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw(state, now / 1000);
  requestAnimationFrame(frame);
}

// Staging for screenshots: ?shot=title|hero|woods|escaped|caught
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  applyShot(state, shot);
} else {
  // A lively title backdrop: Giblet waits in the yard, Marlow patrols.
  state.turkey.x = 320;
  state.turkey.y = GROUND_Y - 46;
}

requestAnimationFrame(frame);
