// game/oven.js — the kitchen oven and its flame jets. The oven sits on the
// ground and hums; on a rhythm it opens its door and a jet of flame licks
// out across the floor. The turkey is safe while the jet is only warming up.
export function createOven(x, groundY) {
  return {
    x, y: groundY - 74,
    w: 120, h: 74,
    timer: 1.2 + Math.random() * 1.6,
    phase: 'idle', // idle | warning | jet
    phaseTimer: 0,
    jetLength: 0,
  };
}

export function updateOvens(ovens, dt, sounds) {
  for (const oven of ovens) {
    if (oven.phase === 'idle') {
      oven.timer -= dt;
      if (oven.timer <= 0) {
        oven.phase = 'warning';
        oven.phaseTimer = 0.7;
        if (sounds) sounds.ovenWarn();
      }
    } else if (oven.phase === 'warning') {
      oven.phaseTimer -= dt;
      if (oven.phaseTimer <= 0) {
        oven.phase = 'jet';
        oven.phaseTimer = 0.9;
        oven.jetLength = 150;
        if (sounds) sounds.ovenJet();
      }
    } else if (oven.phase === 'jet') {
      oven.phaseTimer -= dt;
      if (oven.phaseTimer <= 0) {
        oven.phase = 'idle';
        oven.timer = 1.8 + Math.random() * 1.8;
        oven.jetLength = 0;
      }
    }
  }
}

// The hot strip in front of the oven while the jet is out.
export function ovenHotSpan(oven) {
  if (oven.phase !== 'jet') return null;
  return { x0: oven.x + oven.w / 2 - 10, x1: oven.x + oven.w / 2 + oven.jetLength, y: oven.y + oven.h - 26 };
}

export function drawOven(ctx, oven, time) {
  ctx.save();
  ctx.translate(oven.x, oven.y);
  // Body.
  ctx.fillStyle = '#4a4a52';
  ctx.fillRect(0, 0, oven.w, oven.h);
  ctx.fillStyle = '#33333a';
  ctx.fillRect(0, 0, oven.w, 10);
  // Door window with a glow that grows as the jet warms up.
  const glow = oven.phase === 'warning' ? 0.5 + 0.5 * Math.sin(time * 14) : oven.phase === 'jet' ? 1 : 0.25;
  ctx.fillStyle = `rgba(255,${120 + Math.floor(80 * glow)},40,${0.35 + glow * 0.6})`;
  ctx.fillRect(16, 20, oven.w - 32, 30);
  ctx.fillStyle = '#1d1d22';
  ctx.fillRect(16, 20, oven.w - 32, 4);
  ctx.fillRect(16, 46, oven.w - 32, 4);
  // Knobs.
  ctx.fillStyle = '#e8e8e8';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(26 + i * 34, 62, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Chimney with drifting smoke.
  ctx.fillStyle = '#33333a';
  ctx.fillRect(oven.w - 30, -22, 18, 22);
  // A warning mark while the jet warms up.
  if (oven.phase === 'warning') {
    ctx.fillStyle = '#ff5a3c';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', oven.w / 2, -30 + Math.sin(time * 10) * 3);
  }
  ctx.fillStyle = 'rgba(200,200,200,0.35)';
  for (let i = 0; i < 3; i++) {
    const sy = -26 - ((time * 24 + i * 22) % 60);
    ctx.beginPath();
    ctx.arc(oven.w - 21 + Math.sin(time + i) * 5, sy, 6 + i * 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Flame jet licking out of the door.
  if (oven.phase === 'jet') {
    const len = oven.jetLength * (0.85 + 0.15 * Math.sin(time * 26));
    const grad = ctx.createLinearGradient(oven.w, 0, oven.w + len, 0);
    grad.addColorStop(0, 'rgba(255,190,60,0.95)');
    grad.addColorStop(0.6, 'rgba(255,110,30,0.8)');
    grad.addColorStop(1, 'rgba(255,60,20,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(oven.w - 4, 24);
    ctx.lineTo(oven.w + len, 30 + Math.sin(time * 20) * 4);
    ctx.lineTo(oven.w + len, 52 + Math.sin(time * 20 + 1) * 4);
    ctx.lineTo(oven.w - 4, 56);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
