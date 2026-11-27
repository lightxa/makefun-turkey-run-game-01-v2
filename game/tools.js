// game/tools.js — the tools of the escape: corn to gather and spend, a corn
// decoy that pulls the farmer away, a smoke puff that breaks his line of
// sight, and leaf piles to hide in. Every tool costs corn except hiding,
// which costs stillness: the turkey must stand still inside a pile.
export const DECOY_COST = 3;
export const SMOKE_COST = 2;

export function createCorn(x, y) {
  return { x, y, taken: false, bob: Math.random() * Math.PI * 2 };
}

export function createLeafPile(x, groundY) {
  return { x, y: groundY - 16, w: 96, h: 32 };
}

export function createDecoy(x, y) {
  return { x, y, life: 6, wobble: 0 };
}

export function updateCorn(piles, dt, time) {
  for (const cob of piles) cob.bob += dt * 2;
}

export function updateDecoys(decoys, dt) {
  for (const d of decoys) {
    d.life -= dt;
    d.wobble += dt * 6;
  }
  return decoys.filter((d) => d.life > 0);
}

export function turkeyInLeafPile(turkey, piles) {
  for (const pile of piles) {
    if (Math.abs(turkey.x - pile.x) < pile.w / 2 && turkey.y + turkey.h > pile.y - 6) return pile;
  }
  return null;
}

export function drawCorn(ctx, cob, time) {
  ctx.save();
  ctx.translate(cob.x, cob.y + Math.sin(cob.bob) * 4);
  ctx.fillStyle = '#7a9b3f';
  ctx.beginPath();
  ctx.ellipse(-8, 0, 6, 14, 0.5, 0, Math.PI * 2);
  ctx.ellipse(8, 0, 6, 14, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd23a';
  ctx.beginPath();
  ctx.ellipse(0, 0, 8, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a13a';
  for (let i = -1; i <= 1; i++) {
    ctx.fillRect(i * 5 - 1, -11, 2, 22);
  }
  ctx.restore();
}

export function drawLeafPile(ctx, pile, occupied) {
  ctx.save();
  ctx.translate(pile.x, pile.y);
  const cols = ['#c96a2b', '#e8a13a', '#a03a1e', '#d8b13a'];
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = cols[i % cols.length];
    const lx = -pile.w / 2 + (i * 37) % pile.w;
    const ly = -((i * 29) % 26);
    ctx.beginPath();
    ctx.ellipse(lx, ly, 12, 6, (i % 3 - 1) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  if (occupied) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDDEN', 0, -34);
  }
  ctx.restore();
}

// A corn decoy: a little straw turkey that wobbles and quacks faintly.
export function drawDecoy(ctx, decoy) {
  ctx.save();
  ctx.translate(decoy.x, decoy.y);
  ctx.rotate(Math.sin(decoy.wobble) * 0.12);
  ctx.fillStyle = '#c98f3d';
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(16, -12, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath();
  ctx.moveTo(24, -13);
  ctx.lineTo(32, -10);
  ctx.lineTo(24, -7);
  ctx.fill();
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath();
  ctx.arc(19, -14, 2, 0, Math.PI * 2);
  ctx.fill();
  // A ring that shrinks as the decoy falls apart.
  ctx.strokeStyle = `rgba(255,210,58,${0.25 + 0.55 * (decoy.life / 6)})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 30, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (decoy.life / 6));
  ctx.stroke();
  ctx.restore();
}

// Smoke puffs drift and fade; while any is up the farmer cannot see.
export function drawSmoke(ctx, puffs) {
  for (const p of puffs) {
    const a = Math.max(0, p.life / 3) * 0.55;
    ctx.fillStyle = `rgba(210,210,220,${a})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 26 + (3 - p.life) * 10, 0, Math.PI * 2);
    ctx.arc(p.x - 22, p.y + 6, 18 + (3 - p.life) * 7, 0, Math.PI * 2);
    ctx.arc(p.x + 22, p.y + 6, 18 + (3 - p.life) * 7, 0, Math.PI * 2);
    ctx.fill();
  }
}
