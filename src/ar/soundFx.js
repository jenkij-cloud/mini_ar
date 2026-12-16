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
}

export const soundFx = new SoundFx();
