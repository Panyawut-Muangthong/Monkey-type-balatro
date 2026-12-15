import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { bgmEngine } from '../utils/bgm';

export interface ReactiveBackgroundHandle {
  spawnChar: (char: string, isCorrect: boolean) => void;
}

interface ReactiveBackgroundProps {
  tension: number; // 0..1
  streak: number;
  isBoss: boolean;
  isPlaying: boolean;
}

interface FloatingLetter {
  char: string;
  x: number;
  y: number;
  vy: number;
  vx: number;
  size: number;
  alpha: number;
  maxAlpha: number;
  rotation: number;
  vRot: number;
  color: string;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpRgb(c1: [number, number, number], c2: [number, number, number], t: number): string {
  const r = Math.round(lerp(c1[0], c2[0], t));
  const g = Math.round(lerp(c1[1], c2[1], t));
  const b = Math.round(lerp(c1[2], c2[2], t));
  return `${r}, ${g}, ${b}`;
}

const AMBIENT_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ+×';

export const ReactiveBackground = forwardRef<ReactiveBackgroundHandle, ReactiveBackgroundProps>(
  function ReactiveBackground({ tension, streak, isBoss, isPlaying }, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const lettersRef = useRef<FloatingLetter[]>([]);
    const stateRef = useRef({ tension, streak, isBoss, isPlaying });

    useEffect(() => {
      stateRef.current = { tension, streak, isBoss, isPlaying };
    }, [tension, streak, isBoss, isPlaying]);

    const pushLetter = (char: string, isCorrect: boolean, isAmbient = false) => {
      const canvas = canvasRef.current;
      const width = canvas ? canvas.width : window.innerWidth;
      const height = canvas ? canvas.height : window.innerHeight;
      const { tension: curTension, isBoss: curBoss } = stateRef.current;

      let color = '226, 183, 20'; // Monkeytype gold
      if (!isCorrect) {
        color = '202, 71, 84'; // Error red
      } else if (curTension > 0.5) {
        color = '255, 76, 64'; // Danger red
      } else if (curBoss) {
        color = '168, 85, 247'; // Boss purple
      } else if (Math.random() > 0.45) {
        color = '0, 157, 255'; // Balatro blue
      }

      const speedBoost = 1 + curTension * 0.9;
      lettersRef.current.push({
        char: char.toUpperCase(),
        x: width * (0.06 + Math.random() * 0.88),
        y: height * (0.85 + Math.random() * 0.14),
        vy: -(1.1 + Math.random() * 1.3) * speedBoost,
        vx: (Math.random() - 0.5) * 0.55,
        size: isAmbient ? 20 + Math.random() * 24 : 26 + Math.random() * 32,
        alpha: 0.04,
        maxAlpha: isCorrect ? 0.36 + curTension * 0.14 : 0.4,
        rotation: (Math.random() - 0.5) * 0.35,
        vRot: (Math.random() - 0.5) * 0.008,
        color,
      });

      if (lettersRef.current.length > 56) {
        lettersRef.current.shift();
      }
    };

    useImperativeHandle(
      ref,
      () => ({
        spawnChar: (char: string, isCorrect: boolean) => {
          pushLetter(char, isCorrect, false);
        },
      }),
      [],
    );

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const resize = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      };
      resize();
      window.addEventListener('resize', resize);

      let rafId = 0;
      let phaseOffset = 0;
      let lastFrame = performance.now();
      let lastAmbientSpawn = performance.now();

      const render = (now: number) => {
        const dt = Math.min(50, now - lastFrame) / 16.667;
        lastFrame = now;

        const { tension: t, streak: s, isBoss: boss, isPlaying: playing } = stateRef.current;

        // Continuously spawn ambient floating letters even when idle / not typing
        const spawnIntervalMs = Math.max(240, 520 - t * 240);
        if (now - lastAmbientSpawn >= spawnIntervalMs) {
          lastAmbientSpawn = now;
          const randomChar = AMBIENT_CHARS[Math.floor(Math.random() * AMBIENT_CHARS.length)];
          pushLetter(randomChar, true, true);
        }
        const { bpm, beatProgress, isPlaying: bgmActive } = bgmEngine.getBeatMetrics();

        // Sharp pulse right on the beat (1.0 -> 0.0)
        const beatPulse = playing || bgmActive ? Math.pow(1 - beatProgress, 2.8) : 0;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Determine wave colors smoothly
        const blueRgb: [number, number, number] = [0, 157, 255];
        const goldRgb: [number, number, number] = [226, 183, 20];
        const bossRgb: [number, number, number] = [168, 85, 247];
        const dangerRgb: [number, number, number] = [255, 76, 64];

        const basePrimary = boss ? bossRgb : blueRgb;
        const baseSecondary = boss ? [245, 158, 11] as [number, number, number] : goldRgb;

        const dangerBlend = Math.max(0, Math.min(1, (t - 0.25) / 0.65));
        const primaryColor = lerpRgb(basePrimary, dangerRgb, dangerBlend);
        const secondaryColor = lerpRgb(baseSecondary, dangerRgb, dangerBlend);

        // Advance wave speed based on BPM & tension
        const speedMultiplier = playing ? (bpm / 114) * (1 + t * 1.1) : 0.45;
        phaseOffset += 0.022 * speedMultiplier * dt;

        // Danger radial vignette when low on time
        if (dangerBlend > 0.05 && playing) {
          const vignetteAlpha = dangerBlend * (0.1 + beatPulse * 0.14);
          const grad = ctx.createRadialGradient(
            canvas.width / 2,
            canvas.height / 2,
            canvas.height * 0.25,
            canvas.width / 2,
            canvas.height / 2,
            Math.max(canvas.width, canvas.height) * 0.72,
          );
          grad.addColorStop(0, 'rgba(255, 76, 64, 0)');
          grad.addColorStop(1, `rgba(255, 76, 64, ${vignetteAlpha.toFixed(3)})`);
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        // Draw 3 layered beat waves
        const waveConfigs = [
          {
            yRatio: 0.78,
            amp: 20 + beatPulse * (16 + t * 22) + Math.min(14, s * 0.6),
            freq: 0.0055 + t * 0.0035,
            speed: 1.0,
            alpha: 0.12 + t * 0.12 + beatPulse * 0.08,
            color: primaryColor,
            lineWidth: 2,
          },
          {
            yRatio: 0.82,
            amp: 14 + beatPulse * (12 + t * 18),
            freq: 0.008 + t * 0.004,
            speed: -1.35,
            alpha: 0.09 + t * 0.1 + beatPulse * 0.06,
            color: secondaryColor,
            lineWidth: 1.5,
          },
          {
            yRatio: 0.86,
            amp: 10 + beatPulse * (10 + t * 14),
            freq: 0.011 + t * 0.005,
            speed: 1.7,
            alpha: 0.06 + t * 0.08,
            color: primaryColor,
            lineWidth: 1.2,
          },
        ];

        for (const w of waveConfigs) {
          const baseY = canvas.height * w.yRatio;
          ctx.beginPath();
          ctx.strokeStyle = `rgba(${w.color}, ${w.alpha.toFixed(3)})`;
          ctx.lineWidth = w.lineWidth;

          for (let x = 0; x <= canvas.width; x += 12) {
            const y =
              baseY +
              Math.sin(x * w.freq + phaseOffset * w.speed) * w.amp +
              Math.cos(x * w.freq * 0.5 - phaseOffset * w.speed * 0.7) * (w.amp * 0.35);
            if (x === 0) {
              ctx.moveTo(x, y);
            } else {
              ctx.lineTo(x, y);
            }
          }
          ctx.stroke();
        }

        // Update and draw floating characters (brighter & glowing as they rise higher)
        const nextLetters: FloatingLetter[] = [];
        for (const item of lettersRef.current) {
          item.x += item.vx * dt;
          item.y += item.vy * dt;
          item.rotation += item.vRot * dt;

          const riseRatio = Math.min(1, Math.max(0, 1 - item.y / canvas.height));
          item.alpha = 0.04 + Math.pow(riseRatio, 1.35) * item.maxAlpha;

          if (item.y > -70) {
            ctx.save();
            ctx.translate(item.x, item.y);
            ctx.rotate(item.rotation);
            ctx.font = `700 ${Math.round(item.size)}px "JetBrains Mono", monospace`;
            ctx.shadowColor = `rgba(${item.color}, ${(riseRatio * 0.75).toFixed(3)})`;
            ctx.shadowBlur = 4 + riseRatio * 18;
            ctx.fillStyle = `rgba(${item.color}, ${item.alpha.toFixed(3)})`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(item.char, 0, 0);
            ctx.restore();
            nextLetters.push(item);
          }
        }
        lettersRef.current = nextLetters;

        rafId = window.requestAnimationFrame(render);
      };

      rafId = window.requestAnimationFrame(render);

      return () => {
        window.cancelAnimationFrame(rafId);
        window.removeEventListener('resize', resize);
      };
    }, []);

    return (
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
      />
    );
  },
);
