// game/audio.js — all sound is synthesized with WebAudio oscillators, no files.
// Gobbles, the farmer's alarm, the oven's warning hiss, knife thuds, the
// escape jingle and a quiet night music box that ticks along while running.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = 0;
    this.musicStep = 0;
  }

  ensure() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  tone(freq, dur, type, vol, when, slideTo) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + (when || 0);
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol || 0.12, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  click() { this.tone(660, 0.06, 'triangle', 0.08); }
  jump() { this.tone(280, 0.16, 'sine', 0.09, 0, 620); }
  corn() { this.tone(880, 0.09, 'sine', 0.12); this.tone(1320, 0.1, 'sine', 0.08, 0.07); }

  gobble() {
    // Three quick descending gobbles.
    for (let i = 0; i < 3; i++) {
      this.tone(320 - i * 40, 0.09, 'square', 0.07, i * 0.11, 180 - i * 20);
    }
  }

  spotted() {
    this.tone(220, 0.16, 'sawtooth', 0.12, 0, 440);
    this.tone(220, 0.16, 'sawtooth', 0.12, 0.18, 440);
  }

  hit() {
    this.tone(140, 0.25, 'sawtooth', 0.16, 0, 60);
    this.tone(90, 0.3, 'triangle', 0.14, 0.02, 50);
  }

  knifeThud() { this.tone(180, 0.08, 'triangle', 0.1, 0, 70); }

  ovenWarn() {
    this.tone(1200, 0.18, 'sine', 0.05, 0, 900);
    this.tone(1200, 0.18, 'sine', 0.05, 0.2, 900);
  }

  ovenJet() { this.tone(300, 0.5, 'sawtooth', 0.08, 0, 90); }

  decoy() {
    this.tone(500, 0.1, 'square', 0.07, 0, 300);
    this.tone(500, 0.1, 'square', 0.07, 0.12, 300);
  }

  smoke() { this.tone(400, 0.4, 'sine', 0.06, 0, 120); }

  hat() {
    this.tone(660, 0.12, 'triangle', 0.1);
    this.tone(880, 0.14, 'triangle', 0.1, 0.1);
    this.tone(1100, 0.18, 'triangle', 0.1, 0.2);
  }

  caught() {
    const notes = [392, 330, 262, 196];
    notes.forEach((n, i) => this.tone(n, 0.3, 'triangle', 0.12, i * 0.22));
  }

  escaped() {
    const notes = [523, 659, 784, 1047, 784, 1047];
    notes.forEach((n, i) => this.tone(n, 0.22, 'triangle', 0.12, i * 0.14));
  }

  // A slow music-box line in A minor that ticks while the turkey runs.
  musicTick(dt, running) {
    if (!this.ctx || this.muted) return;
    this.musicTimer -= dt;
    if (this.musicTimer > 0) return;
    this.musicTimer = running ? 0.42 : 0.9;
    const scale = [440, 523, 587, 659, 784, 659, 587, 523];
    const note = scale[this.musicStep % scale.length];
    this.musicStep += 1;
    this.tone(note, 0.35, 'sine', 0.035);
  }
}
