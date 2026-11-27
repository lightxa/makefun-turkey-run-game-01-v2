// game/knife.js — the falling carving knives. A knife is telegraphed first:
// a red warning marker and a thin glint line show where it will land, then
// it drops fast, sticks in the ground for a moment, and fades away.
export function spawnKnife(w, zone, nearX) {
  const x = Math.max(60, Math.min(w - 60, nearX + (Math.random() - 0.5) * 420));
  return { x, y: -70, vy: 0, state: 'warning', warn: 0.65, stuckTimer: 0, rot: (Math.random() - 0.5) * 0.5 };
}

export function updateKnives(knives, dt, groundY) {
  let landed = 0;
  for (const k of knives) {
    if (k.state === 'warning') {
      k.warn -= dt;
      if (k.warn <= 0) { k.state = 'falling'; k.vy = 60; }
    } else if (k.state === 'falling') {
      k.vy += 2600 * dt;
      k.y += k.vy * dt;
      if (k.y >= groundY - 58) { k.y = groundY - 58; k.state = 'stuck'; k.stuckTimer = 1.1; landed += 1; }
    } else if (k.state === 'stuck') {
      k.stuckTimer -= dt;
    }
  }
  return { knives: knives.filter((k) => k.state !== 'stuck' || k.stuckTimer > 0), landed };
}

export function drawKnife(ctx, knife, groundY) {
  ctx.save();
  ctx.translate(knife.x, knife.y);
  if (knife.state === 'warning') {
    // Warning marker on the ground plus a glint line from the sky.
    const pulse = 0.5 + 0.5 * Math.sin(performance.now() / 90);
    ctx.fillStyle = `rgba(217,43,43,${0.5 + pulse * 0.4})`;
    ctx.beginPath();
    ctx.moveTo(0, groundY - 8);
    ctx.lineTo(-16, groundY + 8);
    ctx.lineTo(16, groundY + 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, groundY - 10);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    return;
  }
  ctx.rotate(knife.rot);
  // A small shadow on the ground tracks the falling blade.
  if (knife.state === 'falling') {
    ctx.save();
    ctx.rotate(-knife.rot);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(0, groundY - knife.y + 4, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Handle.
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(-5, -34, 10, 18);
  ctx.fillStyle = '#d92b2b';
  ctx.fillRect(-5, -18, 10, 4);
  // Blade.
  const grad = ctx.createLinearGradient(-6, 0, 6, 0);
  grad.addColorStop(0, '#cfd6dd');
  grad.addColorStop(0.5, '#ffffff');
  grad.addColorStop(1, '#9aa4ad');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-6, -14);
  ctx.lineTo(6, -14);
  ctx.lineTo(4, 26);
  ctx.lineTo(0, 34);
  ctx.lineTo(-4, 26);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
