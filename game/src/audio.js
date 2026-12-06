// audio.js — every sound in the game is a small WebAudio bleep made in code:
// no audio files, no network, nothing to load. The context is created lazily
// on the first player gesture, so browsers never complain about autoplay.

export class SoundFX {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  // Call from any click or key press; safe to call before any sound plays.
  unlock() {
    if (!this.ctx) {
      try {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        if (Ctor) this.ctx = new Ctor();
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
  }

  // One short oscillator note: frequency, seconds, shape and loudness.
  tone(freq, seconds, shape = 'sine', loud = 0.12, when = 0) {
    if (!this.enabled || !this.ctx) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = shape;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(loud, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.05);
  }

  // A soft UI click for hotspots and inventory.
  click() { this.tone(660, 0.07, 'triangle', 0.10); }

  // Two rising notes when an item lands in the satchel.
  pickup() { this.tone(523, 0.09, 'sine', 0.12); this.tone(784, 0.14, 'sine', 0.12, 0.09); }

  // A low, slow creak for the tower door: a falling sawtooth under a thud.
  door() {
    if (!this.enabled || !this.ctx) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, t0);
    osc.frequency.exponentialRampToValueAtTime(55, t0 + 0.5);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.07, t0 + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.55);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.6);
    this.tone(98, 0.18, 'sine', 0.14, 0.45);
  }

  // A warm little arpeggio when the lamp lights: the win sound.
  fanfare() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((freq, i) => this.tone(freq, 0.22, 'triangle', 0.12, i * 0.11));
    this.tone(1319, 0.5, 'sine', 0.08, 0.46);
  }

  // A gentle two-note "hmm" when something cannot be used yet.
  denied() { this.tone(220, 0.12, 'sine', 0.09); this.tone(185, 0.18, 'sine', 0.09, 0.12); }
}
