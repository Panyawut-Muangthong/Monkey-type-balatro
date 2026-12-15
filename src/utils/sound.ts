let audioCtx: AudioContext | null = null;
let isMuted = false;

function getAudioContext(): AudioContext | null {
  if (isMuted || typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return null;
    audioCtx = new AudioContextCtor();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  duration: number,
  type: OscillatorType,
  gainPeak: number,
  delay = 0,
  endFreq?: number,
): void {
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.01);
}

export function setMuted(muted: boolean): void {
  isMuted = muted;
}

export function playKeyClick(isCorrect: boolean): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  if (isCorrect) {
    // Crisp tactile mechanical switch tick
    const pitchJitter = 0.96 + Math.random() * 0.08;
    playTone(ctx, 520 * pitchJitter, 0.045, 'triangle', 0.07, 0, 260);
  } else {
    // Low muted error thud
    playTone(ctx, 165, 0.09, 'sawtooth', 0.08, 0, 95);
  }
}

export function playWordComplete(streak: number): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  // Pitch climbs gently with streak (capped at +12 semitones)
  const semitones = Math.min(12, Math.max(0, streak - 1));
  const root = 440 * Math.pow(2, semitones / 12);
  playTone(ctx, root, 0.09, 'sine', 0.09, 0);
  playTone(ctx, root * 1.25, 0.12, 'triangle', 0.08, 0.045);
}

export function playWaveClear(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    playTone(ctx, freq, 0.18, 'triangle', 0.1, idx * 0.065);
  });
}

export function playCardPick(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  playTone(ctx, 587.33, 0.08, 'sine', 0.09, 0);
  playTone(ctx, 880, 0.14, 'triangle', 0.09, 0.05);
}

export function playGameOver(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const notes = [392.0, 349.23, 311.13, 261.63];
  notes.forEach((freq, idx) => {
    playTone(ctx, freq, 0.22, 'sawtooth', 0.065, idx * 0.11, freq * 0.94);
  });
}
