// game/hud.js — the HUD (score, distance, hearts, corn, zone, hat, best time)
// and the three screens: title, caught and escaped. All text is drawn on
// the canvas so it shows in screenshots exactly as the player sees it.
import { HATS } from './turkey.js';

export function drawHud(ctx, w, state, zone) {
  const s = state;
  ctx.save();
  // Top bar.
  ctx.fillStyle = 'rgba(10,12,32,0.72)';
  ctx.fillRect(0, 0, w, 64);
  ctx.fillStyle = '#ffd23a';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${Math.floor(s.score)}`, 18, 28);
  ctx.fillStyle = '#fff';
  ctx.font = '18px sans-serif';
  ctx.fillText(`DISTANCE ${Math.floor(s.distance)}m / 1800m`, 18, 52);
  // Hearts.
  ctx.font = '22px sans-serif';
  ctx.textAlign = 'left';
  let hearts = '';
  for (let i = 0; i < 3; i++) hearts += i < s.lives ? '♥' : '♡';
  ctx.fillStyle = '#ff5a5a';
  ctx.fillText(hearts, 330, 28);
  // Corn and tools.
  ctx.fillStyle = '#ffd23a';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`🌽 ${s.corn}`, 470, 28);
  ctx.fillStyle = '#fff';
  ctx.font = '15px sans-serif';
  ctx.fillText('1 decoy (3)  •  2 smoke (2)  •  hide in leaves: stand still', 470, 52);
  // Zone and hat, right side.
  ctx.textAlign = 'right';
  ctx.fillStyle = zone.accent;
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(zone.name, w - 18, 28);
  ctx.fillStyle = '#fff';
  ctx.font = '15px sans-serif';
  const hat = HATS.find((h) => h.id === s.turkey.hat);
  ctx.fillText(`Hat: ${hat ? hat.name : 'No hat yet'}  •  Best ${formatTime(s.bestTime)}`, w - 18, 52);
  // Farmer alert bar.
  if (s.farmerAlert > 0.05) {
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(217,43,43,0.85)';
    ctx.fillRect(18, 72, 220 * s.farmerAlert, 10);
    ctx.strokeStyle = '#fff';
    ctx.strokeRect(18, 72, 220, 10);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(s.farmer.state === 'chase' ? 'FARMER ALERT — RUN!' : 'FARMER SUSPICIOUS', 246, 82);
  }
  // Banner.
  if (s.bannerTimer > 0 && s.banner) {
    ctx.textAlign = 'center';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillStyle = 'rgba(10,12,32,0.7)';
    const bw = ctx.measureText(s.banner).width + 36;
    ctx.fillRect(w / 2 - bw / 2, 96, bw, 40);
    ctx.fillStyle = s.bannerColor;
    ctx.fillText(s.banner, w / 2, 124);
  }
  // Escape progress: four zone ticks across the bottom.
  const barY = 776;
  const barX = 18;
  const barW = w - 36;
  ctx.fillStyle = 'rgba(10,12,32,0.6)';
  ctx.fillRect(barX, barY, barW, 10);
  ctx.fillStyle = '#9ab86a';
  ctx.fillRect(barX, barY, barW * Math.min(1, s.distance / 1800), 10);
  const ends = [400, 900, 1400, 1800];
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  const names = ['FARMYARD', 'BARN', 'KITCHEN', 'WOODS'];
  ends.forEach((end, i) => {
    const tx = barX + (barW * end) / 1800;
    ctx.fillRect(tx - 1, barY - 3, 2, 16);
    ctx.fillText(names[i], barX + (barW * (i === 0 ? 200 : ends[i - 1] + (end - ends[i - 1]) / 2)) / 1800, barY - 8);
  });
  ctx.restore();
}

export function formatTime(seconds) {
  if (!seconds || seconds <= 0) return '--:--';
  const m = Math.floor(seconds / 60);
  const sec = Math.floor(seconds % 60);
  return `${m}:${sec < 10 ? '0' : ''}${sec}`;
}

export function drawTitle(ctx, w, h, time, best, bestTime) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,10,28,0.62)';
  ctx.fillRect(0, 0, w, h);
  ctx.textAlign = 'center';
  // Moonlit title.
  ctx.fillStyle = '#ffd23a';
  ctx.font = 'bold 58px sans-serif';
  ctx.fillText("GIBLET'S MIDNIGHT RUN", w / 2, 150);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('Escape the Thanksgiving table — 4 night zones, one farmer, no mercy', w / 2, 192);
  ctx.fillStyle = '#ffd23a';
  ctx.font = '20px sans-serif';
  ctx.fillText('Farmyard  •  Barn Loft  •  Kitchen  •  Moonlit Woods', w / 2, 228);
  // How to play.
  ctx.fillStyle = '#fff';
  ctx.font = '18px sans-serif';
  const lines = [
    '← → or A D to run      SPACE / W / ↑ to jump (hold to flutter)',
    'Farmer Marlow walks a dotted patrol route — learn it, stay out of his lantern cone.',
    'When he spots you he chases; lose him in smoke, trick him with a corn decoy,',
    'or stand still in a leaf pile until he gives up and searches elsewhere.',
    'Dodge the falling carving knives and the kitchen oven\'s flame jets.',
    'Corn buys tools:  1 = decoy (3 corn)   2 = smoke puff (2 corn)',
    'Hats unlock as your score grows: Straw Hat 400, Chef\'s Hat 1000, Golden Crown on escape.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, w / 2, 290 + i * 30));
  if (best > 0) {
    ctx.fillStyle = '#9ab86a';
    ctx.font = 'bold 19px sans-serif';
    ctx.fillText(`Best score ${best}   •   Best escape ${formatTime(bestTime)}`, w / 2, 520);
  }
  // Blinking start prompt.
  if (Math.floor(time * 1.6) % 2 === 0) {
    ctx.fillStyle = '#ffd23a';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('PRESS ENTER OR CLICK TO RUN', w / 2, 590);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.font = '15px sans-serif';
  ctx.fillText('M toggles sound  •  R restarts after a run ends', w / 2, 640);
  ctx.restore();
}

export function drawEnd(ctx, w, h, state) {
  const s = state;
  const escaped = s.phase === 'escaped';
  ctx.save();
  ctx.fillStyle = escaped ? 'rgba(10,40,20,0.72)' : 'rgba(40,8,8,0.72)';
  ctx.fillRect(0, 0, w, h);
  ctx.textAlign = 'center';
  ctx.fillStyle = escaped ? '#9ab86a' : '#ff5a5a';
  ctx.font = 'bold 56px sans-serif';
  ctx.fillText(escaped ? 'FREE AT LAST!' : 'CAUGHT!', w / 2, 170);
  ctx.fillStyle = '#fff';
  ctx.font = '22px sans-serif';
  ctx.fillText(
    escaped
      ? 'Giblet slipped past the fence and into the moonlit woods. No Thanksgiving dinner tonight.'
      : 'Farmer Marlow has Giblet by the wing. The oven was already warm...',
    w / 2,
    216,
  );
  ctx.font = '20px sans-serif';
  const rows = [
    `Score ${Math.floor(s.score)}   •   Distance ${Math.floor(s.distance)}m   •   Zones reached ${s.zonesReached} of 4`,
    `Corn gathered ${s.cornGathered}   •   Decoys thrown ${s.decoysThrown}   •   Smoke puffs ${s.smokeUsed}`,
    `Hat earned: ${(HATS.find((hh) => hh.id === s.turkey.hat) || {}).name || 'No hat yet'}`,
    escaped ? `Escape time ${formatTime(s.time)}   •   Best escape ${formatTime(s.bestTime)}` : `Best score ${s.best}`,
  ];
  rows.forEach((row, i) => ctx.fillText(row, w / 2, 280 + i * 34));
  if (Math.floor(performance.now() / 600) % 2 === 0) {
    ctx.fillStyle = '#ffd23a';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('PRESS R OR ENTER TO RUN AGAIN', w / 2, 480);
  }
  ctx.restore();
}
