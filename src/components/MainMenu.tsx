import { useEffect, useState } from 'react';
import type { RunStats } from '../types/game';

interface MainMenuProps {
  savedStats: RunStats | null;
  onNewGame: () => void;
  onContinue: () => void;
  onOpenTutorial: () => void;
  onOpenLeaderboard: () => void;
  onOpenSettings?: () => void;
}

const DEMO_WORDS = [
  'balatro',
  'monkey',
  'combo',
  'chips',
  'mult',
  'joker',
  'streak',
  'neon',
  'typing',
  'arcade',
  'surge',
  'golden',
];

export function MainMenu({
  savedStats,
  onNewGame,
  onContinue,
  onOpenTutorial,
  onOpenLeaderboard,
  onOpenSettings,
}: MainMenuProps) {
  const [wordIndex, setWordIndex] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [demoScore, setDemoScore] = useState(420);
  const [demoStreak, setDemoStreak] = useState(4);

  // Simulated auto-typing game running in the background
  useEffect(() => {
    const id = window.setInterval(() => {
      const currentWord = DEMO_WORDS[wordIndex % DEMO_WORDS.length];
      if (charCount < currentWord.length) {
        setCharCount((prev) => prev + 1);
      } else {
        setWordIndex((prev) => (prev + 1) % DEMO_WORDS.length);
        setCharCount(0);
        setDemoScore((prev) => prev + 95);
        setDemoStreak((prev) => (prev >= 12 ? 1 : prev + 1));
      }
    }, 150);

    return () => window.clearInterval(id);
  }, [wordIndex, charCount]);

  const canContinue = savedStats !== null && savedStats.timeLeft > 0;

  return (
    <div className="relative flex flex-1 items-center justify-center px-4 py-8">
      {/* Background Simulated Live Game Preview */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1] flex items-center justify-center overflow-hidden opacity-35 blur-[2px]"
      >
        <div className="w-full max-w-4xl space-y-5 px-6">
          {/* Demo HUD */}
          <div className="flex items-center justify-between rounded-2xl border border-[#323437] bg-[#25272a]/80 p-4 font-mono-type">
            <div className="flex items-center gap-3">
              <span className="rounded bg-[#e2b714]/20 px-2.5 py-1 text-xs font-bold text-[#e2b714]">
                DEMO WAVE 2
              </span>
              <span className="text-sm text-[#d1d0c5]">
                Score: <strong className="text-[#e2b714]">{demoScore.toLocaleString()}</strong>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-lg border border-[#009dff]/40 bg-[#009dff]/15 px-3 py-1 text-sm font-bold text-[#009dff]">
                CHIPS 45
              </span>
              <span className="text-[#646669]">×</span>
              <span className="rounded-lg border border-[#ff4c40]/40 bg-[#ff4c40]/15 px-3 py-1 text-sm font-bold text-[#ff4c40]">
                MULT 4
              </span>
            </div>
            <span className="text-sm font-bold text-[#e2b714]">🔥 {demoStreak}</span>
          </div>

          {/* Demo Typing Box */}
          <div className="rounded-2xl border border-[#323437] bg-[#25272a]/70 p-8 font-mono-type text-3xl leading-relaxed tracking-wide">
            <div className="flex flex-wrap gap-x-5 gap-y-3">
              {DEMO_WORDS.map((word, idx) => {
                const isDone = idx < wordIndex;
                const isCur = idx === wordIndex;
                return (
                  <span
                    key={`${word}-${idx}`}
                    className={`relative rounded px-1.5 py-0.5 ${
                      isCur ? 'bg-[#323437]/60' : ''
                    }`}
                  >
                    {word.split('').map((ch, cIdx) => {
                      const typed = isDone || (isCur && cIdx < charCount);
                      const caret = isCur && cIdx === charCount;
                      return (
                        <span
                          key={cIdx}
                          className={`relative ${typed ? 'text-[#d1d0c5]' : 'text-[#646669]'}`}
                        >
                          {caret && (
                            <span className="absolute -left-[2px] top-[12%] h-[76%] w-[2.5px] rounded-full bg-[#e2b714]" />
                          )}
                          {ch}
                        </span>
                      );
                    })}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Main Menu Card */}
      <div className="animate-modal-in relative z-20 w-full max-w-md rounded-3xl border border-[#323437] bg-[#1e2022]/90 p-7 shadow-[0_24px_80px_rgba(0,0,0,0.65)] backdrop-blur-md sm:p-8">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#e2b714]/60 bg-[#e2b714]/15 font-mono-type text-3xl font-extrabold text-[#e2b714] shadow-[0_0_28px_rgba(226,183,20,0.25)]">
            T
          </div>
          <h2 className="font-display text-4xl font-extrabold tracking-tight text-[#d1d0c5]">
            TYPO<span className="text-[#e2b714]">LATRO</span>
          </h2>
          <p className="mt-1 font-mono-type text-xs uppercase tracking-widest text-[#646669]">
            Endless Typing Roguelike
          </p>
        </div>

        <div className="mt-7 space-y-3">
          {/* Continue */}
          <button
            type="button"
            disabled={!canContinue}
            onClick={onContinue}
            className={`group flex w-full items-center justify-between rounded-2xl border-2 px-5 py-3.5 text-left transition-all duration-150 ${
              canContinue
                ? 'cursor-pointer border-[#34d399]/60 bg-[#34d399]/10 hover:-translate-y-0.5 hover:border-[#34d399] hover:bg-[#34d399]/20 hover:shadow-[0_0_24px_rgba(52,211,153,0.2)] active:scale-[0.99]'
                : 'cursor-not-allowed border-[#323437] bg-[#25272a]/50 opacity-45'
            }`}
          >
            <div>
              <div className="font-display text-base font-bold text-[#d1d0c5] group-hover:text-[#34d399]">
                ▶ Continue
              </div>
              <div className="font-mono-type text-[11px] text-[#646669]">
                {canContinue && savedStats
                  ? `Wave ${savedStats.wave} • ${savedStats.score.toLocaleString()} pts • ${savedStats.wCoins} W`
                  : 'No saved run found'}
              </div>
            </div>
            {canContinue && (
              <span className="rounded-md bg-[#34d399]/20 px-2 py-0.5 font-mono-type text-[10px] font-bold uppercase text-[#34d399]">
                Saved
              </span>
            )}
          </button>

          {/* New Game */}
          <button
            type="button"
            onClick={onNewGame}
            className="flex w-full cursor-pointer items-center justify-between rounded-2xl bg-[#e2b714] px-5 py-3.5 text-left text-[#1e2022] shadow-[0_0_24px_rgba(226,183,20,0.22)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#f0c735] active:scale-[0.99]"
          >
            <div>
              <div className="font-display text-base font-extrabold">✦ New Game</div>
              <div className="font-mono-type text-[11px] font-medium text-[#1e2022]/75">
                Start a fresh Endless Run
              </div>
            </div>
            <span className="font-mono-type text-sm font-bold">→</span>
          </button>

          {/* How to Play */}
          <button
            type="button"
            onClick={onOpenTutorial}
            className="flex w-full cursor-pointer items-center justify-between rounded-2xl border border-[#323437] bg-[#25272a] px-5 py-3 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-[#009dff]/60 hover:bg-[#2c2e31]"
          >
            <div>
              <div className="font-display text-sm font-bold text-[#d1d0c5]">? How to Play</div>
              <div className="font-mono-type text-[11px] text-[#646669]">
                Interactive mini-tutorial
              </div>
            </div>
            <span className="rounded bg-[#009dff]/15 px-2 py-0.5 font-mono-type text-[10px] font-bold uppercase text-[#009dff]">
              Try It
            </span>
          </button>

          {/* Leaderboard */}
          <button
            type="button"
            onClick={onOpenLeaderboard}
            className="flex w-full cursor-pointer items-center justify-between rounded-2xl border border-[#323437] bg-[#25272a] px-5 py-3 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-[#e2b714]/60 hover:bg-[#2c2e31]"
          >
            <div>
              <div className="font-display text-sm font-bold text-[#d1d0c5]">🏆 Leaderboard</div>
              <div className="font-mono-type text-[11px] text-[#646669]">
                Top scores by difficulty
              </div>
            </div>
            <span className="rounded bg-[#e2b714]/15 px-2 py-0.5 font-mono-type text-[10px] font-bold uppercase text-[#e2b714]">
              Ranks
            </span>
          </button>

          {/* Settings */}
          <button
            type="button"
            onClick={onOpenSettings}
            className="flex w-full cursor-pointer items-center justify-between rounded-2xl border border-[#323437] bg-[#25272a] px-5 py-3 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-[#d1d0c5]/60 hover:bg-[#2c2e31]"
          >
            <div>
              <div className="font-display text-sm font-bold text-[#d1d0c5]">⚙ Settings</div>
              <div className="font-mono-type text-[11px] text-[#646669]">
                Audio, CRT & card size options
              </div>
            </div>
            <span className="rounded bg-[#323437] px-2 py-0.5 font-mono-type text-[10px] font-bold uppercase text-[#d1d0c5]">
              Options
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
