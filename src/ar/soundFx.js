/**
 * Lightweight Web Audio synthesizer for playful kid-friendly sound effects.
 */
class SoundFx {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureCtx() {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = !!muted;
  }

  isMuted() {
    return this.muted;
  }

  tone(freqStart, freqEnd, duration, type = 'sine', delay = 0, gainVal = 0.14) {
    const ctx = this.ensureCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playJumpFlex() {
    this.tone(240, 560, 0.16, 'triangle', 0, 0.16);
    this.tone(420, 780, 0.22, 'sine', 0.14, 0.14);
    this.tone(660, 880, 0.18, 'triangle', 0.3, 0.12);
  }

  playSpin() {
    this.tone(330, 660, 0.14, 'sine', 0, 0.12);
    this.tone(440, 880, 0.14, 'sine', 0.12, 0.12);
    this.tone(550, 990, 0.18, 'triangle', 0.24, 0.13);
  }

  playCapture() {
    this.tone(523.25, 523.25, 0.1, 'sine', 0, 0.12);
    this.tone(659.25, 659.25, 0.1, 'sine', 0.09, 0.12);
    this.tone(783.99, 1046.5, 0.22, 'triangle', 0.18, 0.15);
  }

  playTap() {
    this.tone(440, 620, 0.09, 'sine', 0, 0.1);
  }

  playShutter() {
    this.tone(920, 420, 0.055, 'triangle', 0, 0.16);
    this.tone(1380, 760, 0.045, 'sine', 0.05, 0.12);
  }

  _noiseBuffer(ctx, durationSec) {
    const sampleRate = ctx.sampleRate || 44100;
    const len = Math.max(1, Math.floor(sampleRate * durationSec));
    const buf = ctx.createBuffer(1, len, sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  playRepulsorBlast() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Iconic high-tech palm-repulsor capacitor charge whine (280 -> 2650 Hz)
    const chargeOsc1 = ctx.createOscillator();
    const chargeOsc2 = ctx.createOscillator();
    const chargeGain = ctx.createGain();
    chargeOsc1.type = 'sine';
    chargeOsc2.type = 'triangle';
    chargeOsc1.frequency.setValueAtTime(280, now);
    chargeOsc1.frequency.exponentialRampToValueAtTime(2650, now + 0.28);
    chargeOsc2.frequency.setValueAtTime(420, now);
    chargeOsc2.frequency.exponentialRampToValueAtTime(3400, now + 0.28);

    chargeGain.gain.setValueAtTime(0.001, now);
    chargeGain.gain.linearRampToValueAtTime(0.11, now + 0.06);
    chargeGain.gain.exponentialRampToValueAtTime(0.18, now + 0.26);
    chargeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

    chargeOsc1.connect(chargeGain);
    chargeOsc2.connect(chargeGain);
    chargeGain.connect(ctx.destination);
    chargeOsc1.start(now);
    chargeOsc2.start(now);
    chargeOsc1.stop(now + 0.36);
    chargeOsc2.stop(now + 0.36);

    // 2. Concussive plasma cannon discharge punch (sub-bass + filtered blast noise)
    const tBlast = now + 0.25;
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(105, tBlast);
    sub.frequency.exponentialRampToValueAtTime(36, tBlast + 0.36);
    subGain.gain.setValueAtTime(0.001, tBlast);
    subGain.gain.linearRampToValueAtTime(0.32, tBlast + 0.018);
    subGain.gain.exponentialRampToValueAtTime(0.001, tBlast + 0.44);
    sub.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(tBlast);
    sub.stop(tBlast + 0.46);

    const noise = ctx.createBufferSource();
    noise.buffer = this._noiseBuffer(ctx, 0.52);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.setValueAtTime(1.1, tBlast);
    bp.frequency.setValueAtTime(1850, tBlast);
    bp.frequency.exponentialRampToValueAtTime(320, tBlast + 0.46);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, tBlast);
    nGain.gain.linearRampToValueAtTime(0.28, tBlast + 0.015);
    nGain.gain.exponentialRampToValueAtTime(0.001, tBlast + 0.48);
    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(tBlast);
    noise.stop(tBlast + 0.52);
  }

  playJetTakeoff() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Palm stabilizer repulsor charge whine (0.00 -> 0.38s)
    const c1 = ctx.createOscillator();
    const c2 = ctx.createOscillator();
    const cGain = ctx.createGain();
    c1.type = 'sine';
    c2.type = 'triangle';
    c1.frequency.setValueAtTime(240, now);
    c1.frequency.exponentialRampToValueAtTime(2350, now + 0.36);
    c2.frequency.setValueAtTime(360, now);
    c2.frequency.exponentialRampToValueAtTime(3200, now + 0.36);
    cGain.gain.setValueAtTime(0.001, now);
    cGain.gain.linearRampToValueAtTime(0.09, now + 0.08);
    cGain.gain.exponentialRampToValueAtTime(0.14, now + 0.32);
    cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    c1.connect(cGain);
    c2.connect(cGain);
    cGain.connect(ctx.destination);
    c1.start(now);
    c2.start(now);
    c1.stop(now + 0.58);
    c2.stop(now + 0.58);

    // 2. Ignition sub-bass boom (boot + hand jets ignite!)
    const tIgn = now + 0.24;
    const boom = ctx.createOscillator();
    const boomGain = ctx.createGain();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(78, tIgn);
    boom.frequency.exponentialRampToValueAtTime(34, tIgn + 0.45);
    boomGain.gain.setValueAtTime(0.001, tIgn);
    boomGain.gain.linearRampToValueAtTime(0.32, tIgn + 0.03);
    boomGain.gain.exponentialRampToValueAtTime(0.001, tIgn + 0.58);
    boom.connect(boomGain);
    boomGain.connect(ctx.destination);
    boom.start(tIgn);
    boom.stop(tIgn + 0.62);

    // 3. Afterburner rocket roar (filtered white noise sweep over 1.7s)
    const roar = ctx.createBufferSource();
    roar.buffer = this._noiseBuffer(ctx, 1.85);
    const lp = ctx.createBiquadFilter();
    lp.type = 'bandpass';
    lp.Q.setValueAtTime(0.95, tIgn);
    lp.frequency.setValueAtTime(300, tIgn);
    lp.frequency.exponentialRampToValueAtTime(1450, tIgn + 0.32);
    lp.frequency.exponentialRampToValueAtTime(780, tIgn + 1.05);
    lp.frequency.exponentialRampToValueAtTime(280, tIgn + 1.75);
    const rGain = ctx.createGain();
    rGain.gain.setValueAtTime(0.001, tIgn);
    rGain.gain.linearRampToValueAtTime(0.28, tIgn + 0.08);
    rGain.gain.setValueAtTime(0.22, tIgn + 0.85);
    rGain.gain.exponentialRampToValueAtTime(0.001, tIgn + 1.78);
    roar.connect(lp);
    lp.connect(rGain);
    rGain.connect(ctx.destination);
    roar.start(tIgn);
    roar.stop(tIgn + 1.82);

    // 4. Shimmering turbine harmonic hum while hovering
    const hum = ctx.createOscillator();
    const humGain = ctx.createGain();
    hum.type = 'sawtooth';
    const humFilter = ctx.createBiquadFilter();
    humFilter.type = 'lowpass';
    humFilter.frequency.setValueAtTime(420, tIgn);
    hum.frequency.setValueAtTime(135, tIgn);
    hum.frequency.exponentialRampToValueAtTime(290, tIgn + 0.55);
    hum.frequency.exponentialRampToValueAtTime(160, tIgn + 1.65);
    humGain.gain.setValueAtTime(0.001, tIgn);
    humGain.gain.linearRampToValueAtTime(0.055, tIgn + 0.14);
    humGain.gain.exponentialRampToValueAtTime(0.001, tIgn + 1.68);
    hum.connect(humFilter);
    humFilter.connect(humGain);
    humGain.connect(ctx.destination);
    hum.start(tIgn);
    hum.stop(tIgn + 1.72);
  }
}

export const soundFx = new SoundFx();
