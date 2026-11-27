// game/turkey.js — Giblet the turkey: side-view run, jump and flutter, hats.
// The turkey runs left and right on the ground, jumps with gravity, and can
// hold jump to flutter down slowly. Hats are cosmetic unlocks worn on the run.
export const GRAVITY = 1500;
export const JUMP_SPEED = 560;
export const RUN_SPEED = 300;

export const HATS = [
  { id: 'none', name: 'No hat yet', at: 0 },
  { id: 'straw', name: 'Straw Hat', at: 400 },
  { id: 'chef', name: "Chef's Hat", at: 1000 },
  { id: 'crown', name: 'Golden Crown', at: 1800 },
];

export function hatForScore(score) {
  let hat = HATS[0];
  for (const h of HATS) if (score >= h.at) hat = h;
  return hat;
}

export function createTurkey(x, groundY) {
  return {
    x, y: groundY - 46,
    vx: 0, vy: 0,
    w: 52, h: 46,
    dir: 1,
    onGround: true,
    jumpHeld: false,
    fluttering: false,
    moving: false,
    runPhase: 0,
    invulnerable: 0,
    hidden: false,
    hat: 'none',
    coyote: 0,
  };
}

export function updateTurkey(t, input, dt, groundY, w) {
  const left = input.left ? -1 : 0;
  const right = input.right ? 1 : 0;
  const move = left + right;
  t.moving = move !== 0;
  if (move !== 0) t.dir = move;
  t.vx = move * RUN_SPEED;
  t.x = Math.max(34, Math.min(w - 34, t.x + t.vx * dt));
  if (t.moving && t.onGround) t.runPhase += dt * 11;

  // Jump with a short coyote window; holding jump flutters the fall.
  if (input.jumpPressed && (t.onGround || t.coyote > 0)) {
    t.vy = -JUMP_SPEED;
    t.onGround = false;
    t.coyote = 0;
    input.jumpPressed = false;
  }
  t.vy += GRAVITY * dt;
  if (!t.onGround && input.jump && t.vy > 90) {
    t.vy = 90; // flutter: a held jump brakes the fall
    t.fluttering = true;
  } else {
    t.fluttering = false;
  }
  t.y += t.vy * dt;
  if (t.y >= groundY - t.h) {
    t.y = groundY - t.h;
    t.vy = 0;
    t.onGround = true;
    t.coyote = 0.12;
  } else {
    t.onGround = false;
    t.coyote = Math.max(0, t.coyote - dt);
  }
  if (t.invulnerable > 0) t.invulnerable -= dt;
}

// Draw Giblet from the side: brown body, fanned tail, red wattle, beak,
// flapping wings while running, and the unlocked hat on top.
export function drawTurkey(ctx, t, time, groundY) {
  // Ground shadow: it shrinks and fades as the turkey rises, so a jump
  // reads clearly. The shadow is drawn unscaled, outside the flip.
  const airHeight = Math.max(0, (groundY - t.h) - t.y);
  ctx.save();
  ctx.fillStyle = `rgba(0,0,0,${Math.max(0.08, 0.35 - airHeight / 500)})`;
  ctx.beginPath();
  ctx.ellipse(t.x, groundY + 26, Math.max(10, 26 - airHeight / 12), 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(t.x, t.y + t.h / 2);
  if (t.invulnerable > 0 && Math.floor(time * 12) % 2 === 0) ctx.globalAlpha = 0.35;
  if (t.hidden) ctx.globalAlpha = 0.55;
  const bob = t.onGround && t.moving ? Math.sin(t.runPhase) * 3 : 0;
  ctx.translate(0, bob);
  ctx.scale(t.dir, 1);
  // Tail fan.
  ctx.fillStyle = '#8a5a2e';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(-20, -4);
    ctx.rotate(i * 0.32);
    ctx.beginPath();
    ctx.ellipse(-8, -14, 7, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#6e4522';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(-20, -4);
    ctx.rotate(i * 0.32);
    ctx.beginPath();
    ctx.ellipse(-8, -12, 4, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#a06830';
  ctx.beginPath();
  ctx.ellipse(0, 2, 24, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c98f3d';
  ctx.beginPath();
  ctx.ellipse(2, 6, 18, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing, flapping while running or fluttering.
  const flap = t.fluttering ? Math.sin(time * 22) * 0.9 : (t.moving ? Math.sin(t.runPhase) * 0.5 : 0.15);
  ctx.save();
  ctx.translate(-2, -2);
  ctx.rotate(-0.4 - flap);
  ctx.fillStyle = '#7a4a22';
  ctx.beginPath();
  ctx.ellipse(-8, 0, 15, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Head, beak, wattle, eye.
  ctx.fillStyle = '#a06830';
  ctx.beginPath();
  ctx.arc(20, -16, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath();
  ctx.moveTo(29, -18);
  ctx.lineTo(40, -14);
  ctx.lineTo(29, -11);
  ctx.fill();
  ctx.fillStyle = '#d92b2b';
  ctx.beginPath();
  ctx.ellipse(24, -6, 4, 6, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath();
  ctx.arc(23, -19, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // Legs.
  ctx.strokeStyle = '#e8a13a';
  ctx.lineWidth = 3;
  const step = t.moving && t.onGround ? Math.sin(t.runPhase) * 6 : 0;
  ctx.beginPath();
  ctx.moveTo(-6, 18);
  ctx.lineTo(-6 + step, 26);
  ctx.moveTo(8, 18);
  ctx.lineTo(8 - step, 26);
  ctx.stroke();
  drawHat(ctx, t.hat);
  ctx.restore();
}

function drawHat(ctx, hat) {
  if (hat === 'straw') {
    ctx.fillStyle = '#e8c96a';
    ctx.beginPath();
    ctx.ellipse(20, -26, 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(10, -38, 20, 13);
    ctx.fillStyle = '#7a9b3f';
    ctx.fillRect(10, -28, 20, 4);
  } else if (hat === 'chef') {
    ctx.fillStyle = '#f5f0e6';
    ctx.beginPath();
    ctx.arc(12, -32, 8, 0, Math.PI * 2);
    ctx.arc(20, -36, 9, 0, Math.PI * 2);
    ctx.arc(28, -32, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(11, -32, 18, 7);
  } else if (hat === 'crown') {
    ctx.fillStyle = '#ffd23a';
    ctx.beginPath();
    ctx.moveTo(10, -26);
    ctx.lineTo(10, -40);
    ctx.lineTo(16, -31);
    ctx.lineTo(20, -42);
    ctx.lineTo(24, -31);
    ctx.lineTo(30, -40);
    ctx.lineTo(30, -26);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d92b2b';
    ctx.beginPath();
    ctx.arc(20, -31, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}
