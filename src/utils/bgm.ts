// Dynamic Synthwave / Minimal EDM Web Audio Sequencer
// Synthesizes a 16-step beat in real time with dynamic BPM, filter cutoff, and tension layers.

interface BgmParams {
  tension: number; // 0.0 (calm) -> 1.0 (critical / near death)
  streak: number;
  isBoss: boolean;
}

class DynamicBgmEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private schedulerId: number | null = null;

  private isPlaying = false;
  private isPaused = false;
  private isMuted = false;

  private currentStep = 0;
  private nextStepTime = 0;
  private lastBeatTime = 0;
  private currentBpm = 114;

  private params: BgmParams = {
    tension: 0,
    streak: 0,
    isBoss: false,
  };

  // Minor pentatonic / synthwave bassline notes (Hz)
  // A1=55, C2=65.41, D2=73.42, E2=82.41, G2=98.00, A2=110
  private readonly bassPatternNormal = [
    55, 0, 55, 55,
    65.41, 0, 65.41, 73.42,
    82.41, 0, 82.41, 65.41,
    73.42, 0, 98.0, 82.41,
  ];

  // Higher-energy octave-jump pattern for Boss / High Tension
  private readonly bassPatternIntense = [
    55, 110, 55, 110,
    65.41, 130.81, 65.41, 73.42,
    82.41, 164.81, 82.41, 65.41,
    73.42, 146.83, 98.0, 110,
  ];

  private readonly arpNotes = [220, 261.63, 329.63, 392.0, 440, 392.0, 329.63, 261.63];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.24;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public start(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.isPlaying = true;
    this.isPaused = false;
    this.currentStep = 0;
    this.nextStepTime = ctx.currentTime + 0.05;
    this.lastBeatTime = performance.now();

    if (this.schedulerId === null) {
      this.schedulerId = window.setInterval(() => this.scheduleLoop(), 25);
    }
  }

  public stop(): void {
    this.isPlaying = false;
    this.isPaused = false;
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
  }

  public setPaused(paused: boolean): void {
    this.isPaused = paused;
    if (!paused && this.ctx && this.isPlaying) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      this.nextStepTime = Math.max(this.nextStepTime, this.ctx.currentTime + 0.05);
    }
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      const target = muted ? 0 : this.computeTargetGain();
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.05);
    }
  }

  public updateState(next: BgmParams): void {
    this.params = next;
    // Scale BPM from 114 (calm) up to 150 (max tension)
    const bossBoost = next.isBoss ? 6 : 0;
    const streakBoost = Math.min(8, next.streak * 0.4);
    this.currentBpm = 114 + bossBoost + streakBoost + next.tension * 28;

    if (this.masterGain && this.ctx && !this.isMuted) {
      this.masterGain.gain.setTargetAtTime(this.computeTargetGain(), this.ctx.currentTime, 0.08);
    }
  }

  private computeTargetGain(): number {
    if (this.isMuted) return 0;
    // Gently louder when tension is high (0.22 -> 0.36)
    return 0.22 + this.params.tension * 0.14;
  }

  /** Returns 0..1 progress within the current quarter-note beat for visual sync */
  public getBeatMetrics(): { bpm: number; beatProgress: number; isPlaying: boolean } {
    const beatDurationMs = 60000 / this.currentBpm;
    const elapsed = performance.now() - this.lastBeatTime;
    const beatProgress = Math.min(1, Math.max(0, (elapsed % beatDurationMs) / beatDurationMs));
    return {
      bpm: this.currentBpm,
      beatProgress,
      isPlaying: this.isPlaying && !this.isPaused,
    };
  }

  private scheduleLoop(): void {
    if (!this.isPlaying || this.isPaused || !this.ctx || !this.masterGain) return;

    const lookAheadSec = 0.12;
    const stepDurationSec = 60 / this.currentBpm / 4; // 16th note

    while (this.nextStepTime < this.ctx.currentTime + lookAheadSec) {
      this.triggerStep(this.currentStep, this.nextStepTime, stepDurationSec);
      this.nextStepTime += stepDurationSec;
      this.currentStep = (this.currentStep + 1) % 16;
    }
  }

  private triggerStep(step: number, time: number, stepDuration: number): void {
    if (!this.ctx || !this.masterGain || this.isMuted) return;
    const { tension, streak, isBoss } = this.params;

    // Quarter note kick (steps 0, 4, 8, 12)
    if (step % 4 === 0) {
      this.playKick(time, tension);
      // Sync visual beat pulse roughly with audio scheduling
      const delayMs = Math.max(0, (time - this.ctx.currentTime) * 1000);
      window.setTimeout(() => {
        this.lastBeatTime = performance.now();
      }, delayMs);
    }

    // Off-beat / crisp hi-hat when streak >= 4 or tension > 0.3 or boss
    if ((streak >= 4 || tension > 0.3 || isBoss) && step % 2 === 1) {
      const hatVol = 0.04 + tension * 0.07;
      this.playHiHat(time, hatVol);
    }

    // Extra 16th-note urgency tick when near death (tension > 0.6)
    if (tension > 0.6 && step % 4 === 2) {
      this.playHiHat(time, 0.08 * tension);
    }

    // Synth Bassline
    const pattern = tension > 0.45 || isBoss ? this.bassPatternIntense : this.bassPatternNormal;
    const bassFreq = pattern[step];
    if (bassFreq > 0) {
      this.playBass(time, bassFreq, stepDuration * 0.85, tension);
    }

    // Tension / High-streak Arpeggio (steps every 2nd 16th note)
    if ((tension > 0.45 || streak >= 8) && step % 2 === 0) {
      const arpNote = this.arpNotes[(step / 2) % this.arpNotes.length];
      const freq = tension > 0.75 ? arpNote * 1.5 : arpNote;
      this.playArp(time, freq, stepDuration * 0.7, 0.04 + tension * 0.06);
    }
  }

  private playKick(time: number, tension: number): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    const startFreq = 125 + tension * 35;
    osc.frequency.setValueAtTime(startFreq, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.11);

    const peak = 0.55 + tension * 0.2;
    gain.gain.setValueAtTime(peak, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.16);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.17);
  }

  private playBass(time: number, freq: number, duration: number, tension: number): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);

    // Filter opens up as tension increases -> brighter, more urgent synth
    filter.type = 'lowpass';
    const cutoff = 260 + tension * 950;
    filter.frequency.setValueAtTime(cutoff, time);
    filter.Q.setValueAtTime(2.5 + tension * 4, time);

    gain.gain.setValueAtTime(0.24, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + duration + 0.01);
  }

  private playHiHat(time: number, volume: number): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(6200 + Math.random() * 1200, time);

    filter.type = 'highpass';
    filter.frequency.setValueAtTime(5000, time);

    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.045);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.05);
  }

  private playArp(time: number, freq: number, duration: number, volume: number): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + duration + 0.01);
  }
}

export const bgmEngine = new DynamicBgmEngine();
