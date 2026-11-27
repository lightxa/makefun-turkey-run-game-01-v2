// game/zones.js — the four night zones of Giblet's escape, each harder than the last.
// Farmyard under the moon, the barn loft, the kitchen with its roaring oven, then the
// moonlit woods and freedom. Distance is metres run to the right, not pixels.
export const ZONES = [
  {
    id: 'farmyard',
    name: 'FARMYARD',
    tagline: 'Moonlit fences. Marlow is still doing his rounds.',
    skyTop: '#141a3d',
    skyBottom: '#3a2b52',
    moon: '#ffe9a8',
    ground: '#3d2f1e',
    groundDark: '#2a2013',
    accent: '#c98f3d',
    grass: '#4a6b2f',
    farmerSpeed: 96,
    patrol: [520, 1080],
    knifeEvery: 3.1,
    ovenCount: 0,
    leafCount: 2,
    cornEvery: 3.4,
    coneRange: 240,
  },
  {
    id: 'barn',
    name: 'BARN LOFT',
    tagline: 'Hay bales and shadows. The patrol route is shorter here.',
    skyTop: '#120f2e',
    skyBottom: '#33241f',
    moon: '#ffd98a',
    ground: '#4a3220',
    groundDark: '#33220f',
    accent: '#d8a13a',
    grass: '#5a6b2f',
    farmerSpeed: 118,
    patrol: [420, 980],
    knifeEvery: 2.5,
    ovenCount: 0,
    leafCount: 3,
    cornEvery: 3.0,
    coneRange: 265,
  },
  {
    id: 'kitchen',
    name: 'KITCHEN',
    tagline: 'The oven roars and knives rain. Mind the flame jets!',
    skyTop: '#1c0f22',
    skyBottom: '#4a1f16',
    moon: '#ffb37a',
    ground: '#5a3a28',
    groundDark: '#3d2718',
    accent: '#e8b13a',
    grass: '#6b4a2f',
    farmerSpeed: 138,
    patrol: [380, 1120],
    knifeEvery: 1.9,
    ovenCount: 2,
    leafCount: 2,
    cornEvery: 2.6,
    coneRange: 290,
  },
  {
    id: 'woods',
    name: 'MOONLIT WOODS',
    tagline: 'Almost free. The farmer runs now, and the knives fall fast.',
    skyTop: '#0a1428',
    skyBottom: '#1d3a2e',
    moon: '#f4f0c8',
    ground: '#24301e',
    groundDark: '#16200f',
    accent: '#9ab86a',
    grass: '#2f4a26',
    farmerSpeed: 162,
    patrol: [340, 1160],
    knifeEvery: 1.4,
    ovenCount: 0,
    leafCount: 3,
    cornEvery: 2.2,
    coneRange: 320,
  },
];

export const ZONE_ENDS = [400, 900, 1400, 1800]; // metres: farmyard, barn, kitchen, woods, then freedom
export const ESCAPE_DISTANCE = 1800;

export function zoneForDistance(distance) {
  if (distance < ZONE_ENDS[0]) return ZONES[0];
  if (distance < ZONE_ENDS[1]) return ZONES[1];
  if (distance < ZONE_ENDS[2]) return ZONES[2];
  return ZONES[3];
}

export function zoneIndexForDistance(distance) {
  if (distance < ZONE_ENDS[0]) return 0;
  if (distance < ZONE_ENDS[1]) return 1;
  if (distance < ZONE_ENDS[2]) return 2;
  return 3;
}

// Draw the night backdrop for a zone: gradient sky, a big moon, drifting
// fireflies, fence posts in the farmyard, hay bales in the barn, a warm
// window glow in the kitchen, pine silhouettes in the woods.
export function drawZoneBackdrop(ctx, w, h, zone, time, groundY) {
  const sky = ctx.createLinearGradient(0, 0, 0, groundY);
  sky.addColorStop(0, zone.skyTop);
  sky.addColorStop(1, zone.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, groundY);
  // Stars.
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (let i = 0; i < 40; i++) {
    const sx = (i * 173 + 41) % w;
    const sy = (i * 97 + 13) % (groundY - 120);
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(time * 0.9 + i));
    ctx.globalAlpha = tw * 0.8;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;
  // Moon with a soft halo.
  ctx.fillStyle = 'rgba(255,233,168,0.25)';
  ctx.beginPath();
  ctx.arc(w - 160, 92, 66, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = zone.moon;
  ctx.beginPath();
  ctx.arc(w - 160, 92, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.beginPath();
  ctx.arc(w - 172, 82, 9, 0, Math.PI * 2);
  ctx.arc(w - 146, 102, 7, 0, Math.PI * 2);
  ctx.fill();
  // Fireflies drifting low over the ground, outdoors only: the kitchen
  // and the barn are indoors, so no fireflies there.
  if (zone.id === 'farmyard' || zone.id === 'woods') {
    for (let i = 0; i < 10; i++) {
      const fx = ((i * 251 + time * 26) % (w + 40)) - 20;
      const fy = groundY - 90 - ((i * 67) % 150) + Math.sin(time * 1.7 + i * 2) * 10;
      ctx.fillStyle = i % 2 ? '#d8f79a' : '#ffe9a8';
      ctx.globalAlpha = 0.35 + 0.55 * Math.abs(Math.sin(time * 2 + i));
      ctx.beginPath();
      ctx.arc(fx, fy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  // Zone silhouettes on the horizon.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  if (zone.id === 'farmyard') {
    for (let x = 40; x < w; x += 150) {
      ctx.fillRect(x, groundY - 46, 8, 46);
      ctx.fillRect(x + 8, groundY - 38, 142, 5);
      ctx.fillRect(x + 8, groundY - 20, 142, 5);
    }
  } else if (zone.id === 'barn') {
    ctx.fillRect(60, groundY - 150, 220, 150);
    ctx.beginPath();
    ctx.moveTo(40, groundY - 150);
    ctx.lineTo(170, groundY - 230);
    ctx.lineTo(300, groundY - 150);
    ctx.fill();
    ctx.fillRect(880, groundY - 110, 180, 110);
    ctx.beginPath();
    ctx.moveTo(866, groundY - 110);
    ctx.lineTo(970, groundY - 170);
    ctx.lineTo(1074, groundY - 110);
    ctx.fill();
  } else if (zone.id === 'kitchen') {
    ctx.fillStyle = 'rgba(255,180,90,0.28)';
    ctx.fillRect(90, groundY - 190, 150, 120);
    ctx.fillRect(1030, groundY - 190, 150, 120);
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(90, groundY - 190, 150, 120);
    ctx.fillStyle = 'rgba(255,180,90,0.5)';
    ctx.fillRect(110, groundY - 170, 110, 80);
    ctx.fillRect(1050, groundY - 170, 110, 80);
  } else {
    for (let i = 0; i < 9; i++) {
      const px = 30 + i * 140;
      const ph = 150 + ((i * 53) % 90);
      ctx.beginPath();
      ctx.moveTo(px - 26, groundY);
      ctx.lineTo(px, groundY - ph);
      ctx.lineTo(px + 26, groundY);
      ctx.fill();
    }
  }
  // Ground with a grassy edge and tufts.
  ctx.fillStyle = zone.ground;
  ctx.fillRect(0, groundY, w, h - groundY);
  ctx.fillStyle = zone.groundDark;
  ctx.fillRect(0, groundY, w, 6);
  ctx.fillStyle = zone.grass;
  for (let i = 0; i < 30; i++) {
    const gx = (i * 197) % w;
    const gy = groundY + 8 + ((i * 113) % (h - groundY - 30));
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + 4, gy - 13);
    ctx.lineTo(gx + 9, gy);
    ctx.fill();
  }
}
