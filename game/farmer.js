// game/farmer.js — Farmer Marlow: a learnable patrol, a vision cone, a chase,
// a search of the last seen spot, and a cornering grab at the fence.
// He walks a fixed route back and forth (shown as a dotted path on the
// ground, so the player can learn it), turns at each end, and only sees
// the turkey inside his cone while the turkey is not hidden or smoked.
export function createFarmer(x, groundY, patrol) {
  return {
    x, y: groundY - 78,
    w: 46, h: 78,
    dir: 1,
    speed: 96,
    state: 'patrol', // patrol | chase | search | cornered
    patrol,
    patrolTarget: 1,
    alert: 0,
    lastSeen: null,
    searchTimer: 0,
    lookTimer: 0,
    walkPhase: 0,
    cornerTimer: 0,
  };
}

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

// True when the turkey stands inside the farmer's vision cone: in range,
// in front of him, and roughly at his height, while not hidden or smoked.
export function farmerSeesTurkey(farmer, turkey, coneRange, smoked) {
  if (turkey.hidden || smoked) return false;
  const dx = turkey.x - farmer.x;
  const dy = turkey.y - farmer.y;
  if (Math.abs(dx) > coneRange) return false;
  if (dx * farmer.dir < 0) return false;
  if (Math.abs(dy) > 130) return false;
  const angle = Math.atan2(Math.abs(dy), Math.abs(dx));
  return angle < 0.62;
}

export function updateFarmer(farmer, turkey, dt, zone, groundY, smoked) {
  const seen = farmerSeesTurkey(farmer, turkey, zone.coneRange, smoked);
  if (seen) {
    farmer.lastSeen = { x: turkey.x, y: turkey.y };
    if (farmer.state !== 'chase') {
      farmer.state = 'chase';
      farmer.alert = 1;
    }
  }

  if (farmer.state === 'patrol') {
    const target = farmer.patrol[farmer.patrolTarget];
    const step = Math.sign(target - farmer.x) * zone.farmerSpeed * dt;
    farmer.x += step;
    farmer.dir = Math.sign(target - farmer.x) || farmer.dir;
    farmer.walkPhase += dt * 7;
    if (Math.abs(target - farmer.x) < 8) {
      farmer.patrolTarget = farmer.patrolTarget === 0 ? 1 : 0;
    }
    farmer.alert = Math.max(0, farmer.alert - dt * 0.5);
  } else if (farmer.state === 'chase') {
    // Cornering: the turkey pressed against the left fence while Marlow
    // closes in is caught outright, not merely bumped.
    const cornered = turkey.x < 90 && farmer.x - turkey.x < 130 && farmer.x > turkey.x;
    if (cornered) {
      farmer.state = 'cornered';
      farmer.cornerTimer = 0.8;
      return 'cornered';
    }
    const dx = turkey.x - farmer.x;
    const dy = turkey.y - farmer.y;
    const d = Math.max(1, Math.hypot(dx, dy));
    const speed = zone.farmerSpeed * 1.55;
    farmer.x += (dx / d) * speed * dt;
    farmer.y = groundY - farmer.h + Math.min(0, (dy / d) * speed * dt * 0.4);
    farmer.dir = dx >= 0 ? 1 : -1;
    farmer.walkPhase += dt * 12;
    if (!seen) {
      farmer.searchTimer += dt;
      if (farmer.searchTimer > 2.2) {
        farmer.state = 'search';
        farmer.searchTimer = 0;
        farmer.lookTimer = 0;
      }
    } else {
      farmer.searchTimer = 0;
    }
  } else if (farmer.state === 'search') {
    // Walk to the last seen spot, look around, then give up and patrol.
    if (farmer.lastSeen) {
      const dx = farmer.lastSeen.x - farmer.x;
      if (Math.abs(dx) > 12) {
        farmer.x += Math.sign(dx) * zone.farmerSpeed * 0.8 * dt;
        farmer.dir = Math.sign(dx);
        farmer.walkPhase += dt * 7;
      } else {
        farmer.lookTimer += dt;
        farmer.dir = Math.sin(farmer.lookTimer * 2.4) > 0 ? 1 : -1;
        farmer.alert = Math.max(0, farmer.alert - dt * 0.35);
        if (farmer.lookTimer > 2.4) {
          farmer.state = 'patrol';
          farmer.patrolTarget = farmer.x < (farmer.patrol[0] + farmer.patrol[1]) / 2 ? 1 : 0;
          farmer.alert = 0;
        }
      }
    } else {
      farmer.state = 'patrol';
    }
  } else if (farmer.state === 'cornered') {
    farmer.cornerTimer -= dt;
    if (farmer.cornerTimer <= 0) {
      farmer.state = 'patrol';
      farmer.alert = 0;
      return 'caught';
    }
  }
  return farmer.state;
}

// The farmer is distracted by a decoy: he runs at it, pokes it, then
// searches the spot where it stood.
export function sendFarmerToDecoy(farmer, decoy, dt, zone) {
  const dx = decoy.x - farmer.x;
  const d = Math.max(1, Math.abs(dx));
  farmer.x += (dx / d) * zone.farmerSpeed * 1.4 * dt;
  farmer.dir = dx >= 0 ? 1 : -1;
  farmer.walkPhase += dt * 10;
  farmer.state = 'chase';
  if (Math.abs(dx) < 42) {
    farmer.state = 'search';
    farmer.lastSeen = { x: decoy.x, y: decoy.y };
    farmer.lookTimer = 0;
    return true;
  }
  return false;
}

export function drawFarmer(ctx, farmer, time, zone) {
  ctx.save();
  // The dotted patrol path on the ground, so the route can be learned.
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.setLineDash([4, 10]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(farmer.patrol[0], farmer.y + farmer.h + 4);
  ctx.lineTo(farmer.patrol[1], farmer.y + farmer.h + 4);
  ctx.stroke();
  ctx.setLineDash([]);

  // Vision cone: a soft lantern wedge in front of him.
  if (farmer.state !== 'cornered') {
    const range = zone.coneRange;
    ctx.save();
    ctx.translate(farmer.x, farmer.y + 30);
    ctx.fillStyle = farmer.state === 'chase' ? 'rgba(217,43,43,0.20)' : 'rgba(255,233,168,0.13)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, range, farmer.dir === 1 ? -0.55 : Math.PI - 0.55, farmer.dir === 1 ? 0.55 : Math.PI + 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.translate(farmer.x, farmer.y + farmer.h / 2);
  ctx.scale(farmer.dir, 1);
  const step = Math.sin(farmer.walkPhase) * 5;
  // Legs.
  ctx.strokeStyle = '#3a2a18';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-8, 16);
  ctx.lineTo(-8 + step, 39);
  ctx.moveTo(8, 16);
  ctx.lineTo(8 - step, 39);
  ctx.stroke();
  // Overalls and shirt.
  ctx.fillStyle = '#2f5d8a';
  ctx.fillRect(-16, -6, 32, 26);
  ctx.fillStyle = '#c94f2b';
  ctx.fillRect(-16, -26, 32, 22);
  ctx.fillStyle = '#2f5d8a';
  ctx.fillRect(-16, -26, 6, 22);
  ctx.fillRect(10, -26, 6, 22);
  // Arms, one holding a lantern. While cornered he reaches out with both
  // arms for the turkey instead.
  ctx.strokeStyle = '#c94f2b';
  ctx.lineWidth = 7;
  if (farmer.state === 'cornered') {
    ctx.beginPath();
    ctx.moveTo(12, -18);
    ctx.lineTo(34, -14);
    ctx.moveTo(10, -10);
    ctx.lineTo(32, -4);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(12, -18);
    ctx.lineTo(26, -2 + Math.sin(farmer.walkPhase) * 3);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffd23a';
  ctx.beginPath();
  ctx.arc(28, 2, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,210,58,0.3)';
  ctx.beginPath();
  ctx.arc(28, 2, 12, 0, Math.PI * 2);
  ctx.fill();
  // Head with a wide hat and a moustache.
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath();
  ctx.arc(2, -34, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a3a1e';
  ctx.beginPath();
  ctx.ellipse(2, -44, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-8, -56, 20, 12);
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(-2, -42, 8, 3);
  ctx.beginPath();
  ctx.arc(7, -34, 2, 0, Math.PI * 2);
  ctx.fill();
  // Alert mark above his head while chasing or searching.
  if (farmer.state === 'chase' || farmer.state === 'search') {
    ctx.fillStyle = farmer.state === 'chase' ? '#d92b2b' : '#ffd23a';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(farmer.state === 'chase' ? '!' : '?', 2, -64);
  }
  ctx.restore();
}
