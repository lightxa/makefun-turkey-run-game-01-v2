// game/shots.js — deterministic staging for screenshots, driven by ?shot=.
// The same query always stages the same scene, so the screenshots are real
// renders of the game in the state they claim to show.
export function applyShot(state, shot) {
  const s = state;
  if (shot === 'title') {
    s.phase = 'title';
    s.turkey.x = 320;
    s.turkey.y = 594;
    s.farmer.x = 900;
    s.farmer.y = 562;
    return;
  }
  if (shot === 'hero') {
    // The cover: kitchen zone, mid-run. Turkey mid-jump over a flame jet,
    // Marlow chasing with his cone out, a knife falling, HUD and SPOTTED banner.
    s.phase = 'play';
    s.score = 1180;
    s.distance = 1120;
    s.lives = 2;
    s.corn = 5;
    s.zonesReached = 3;
    s.turkey.x = 430;
    s.turkey.y = 480;
    s.turkey.vy = 120;
    s.turkey.onGround = false;
    s.turkey.dir = 1;
    s.turkey.hat = 'chef';
    s.farmer.x = 700;
    s.farmer.y = 562;
    s.farmer.state = 'chase';
    s.farmer.alert = 0.9;
    s.farmer.dir = -1;
    s.wasSeen = true;
    s.knives = [
      { x: 600, y: 180, vy: 520, state: 'falling', warn: 0, stuckTimer: 0, rot: 0.08 },
      { x: 900, y: -40, vy: 0, state: 'warning', warn: 0.5, stuckTimer: 0, rot: 0 },
    ];
    s.ovens = [
      { x: 180, y: 566, w: 120, h: 74, timer: 2, phase: 'jet', phaseTimer: 0.8, jetLength: 150 },
      { x: 1020, y: 566, w: 120, h: 74, timer: 2, phase: 'idle', phaseTimer: 0, jetLength: 0 },
    ];
    s.leafPiles = [{ x: 980, y: 624, w: 96, h: 32 }];
    s.cornPiles = [
      { x: 300, y: 600, taken: false, bob: 0 },
      { x: 560, y: 600, taken: false, bob: 1 },
    ];
    s.banner = 'SPOTTED! RUN!';
    s.bannerColor = '#d92b2b';
    s.bannerTimer = 99;
    return;
  }
  if (shot === 'woods') {
    // Moonlit woods: the turkey hidden in a leaf pile while Marlow searches,
    // a smoke puff drifting, knives on the way.
    s.phase = 'play';
    s.score = 1650;
    s.distance = 1520;
    s.lives = 3;
    s.corn = 2;
    s.zonesReached = 4;
    s.turkey.x = 300;
    s.turkey.y = 594;
    s.turkey.hat = 'chef';
    s.turkey.hidden = true;
    s.farmer.x = 620;
    s.farmer.y = 562;
    s.farmer.state = 'search';
    s.farmer.alert = 0.4;
    s.farmer.lastSeen = { x: 300, y: 594 };
    s.farmer.lookTimer = 1.1;
    s.knives = [
      { x: 820, y: 120, vy: 600, state: 'falling', warn: 0, stuckTimer: 0, rot: -0.1 },
      { x: 1050, y: -40, vy: 0, state: 'warning', warn: 0.5, stuckTimer: 0, rot: 0 },
    ];
    s.ovens = [];
    s.leafPiles = [{ x: 300, y: 624, w: 96, h: 32 }];
    s.smoke = [{ x: 480, y: 560, life: 2.2 }];
    s.banner = 'HIDDEN IN THE LEAVES...';
    s.bannerColor = '#9ab86a';
    s.bannerTimer = 99;
    return;
  }
  if (shot === 'escaped') {
    s.phase = 'escaped';
    s.score = 2310;
    s.distance = 1800;
    s.lives = 2;
    s.corn = 1;
    s.best = 2310;
    s.bestTime = 142;
    s.time = 142;
    s.zonesReached = 4;
    s.cornGathered = 19;
    s.decoysThrown = 3;
    s.smokeUsed = 2;
    s.turkey.hat = 'crown';
    s.turkey.x = 640;
    s.turkey.y = 594;
    return;
  }
  if (shot === 'caught') {
    s.phase = 'caught';
    s.score = 860;
    s.distance = 940;
    s.lives = 0;
    s.best = 1420;
    s.bestTime = 0;
    s.zonesReached = 3;
    s.cornGathered = 11;
    s.decoysThrown = 2;
    s.smokeUsed = 1;
    s.turkey.hat = 'straw';
    s.farmer.x = 640;
    s.farmer.y = 562;
    s.farmer.state = 'cornered';
  }
}
