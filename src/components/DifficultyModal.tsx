import { useEffect } from 'react';
import { DIFFICULTY_LIST } from '../data/difficulties';
import type { DifficultyId } from '../types/game';

interface DifficultyModalProps {
  onSelect: (difficulty: DifficultyId) => void;
  onClose: () => void;
}

const CARD_THEMES: Record<DifficultyId, { border: string; tag: string; glow: string }> = {
  easy: {
    border: 'border-[#34d399]/60 hover:border-[#34d399]',
    tag: 'bg-[#34d399]/15 text-[#34d399]',
    glow: 'hover:shadow-[0_0_26px_rgba(52,211,153,0.22)]',
  },
  normal: {
    border: 'border-[#009dff]/60 hover:border-[#009dff]',
    tag: 'bg-[#009dff]/15 text-[#009dff]',
    glow: 'hover:shadow-[0_0_26px_rgba(0,157,255,0.25)]',
  },
  hard: {
    border: 'border-[#ff4c40]/60 hover:border-[#ff4c40]',
    tag: 'bg-[#ff4c40]/15 text-[#ff4c40]',
    glow: 'hover:shadow-[0_0_28px_rgba(255,76,64,0.28)]',
  },
};

export function DifficultyModal({ onSelect, onClose }: DifficultyModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === '1') {
        e.preventDefault();
        onSelect('easy');
      } else if (e.key === '2') {
        e.preventDefault();
        onSelect('normal');
      } else if (e.key === '3') {
        e.preventDefault();
        onSelect('hard');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onSelect, onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm overflow-y-auto">
      <div className="animate-modal-in my-auto w-full max-w-3xl rounded-2xl border border-[#323437] bg-[#1e2022] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="rounded-full bg-[#e2b714]/15 px-3 py-0.5 font-mono-type text-xs font-bold uppercase tracking-widest text-[#e2b714]">
              New Run
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#d1d0c5] sm:text-3xl">
              Select Difficulty
            </h2>
            <p className="mt-1 text-xs text-[#646669]">
              Press <span className="font-mono-type text-[#d1d0c5]">[1]</span>,{' '}
              <span className="font-mono-type text-[#d1d0c5]">[2]</span>, or{' '}
              <span className="font-mono-type text-[#d1d0c5]">[3]</span> — or click a mode
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-[#323437] bg-[#25272a] px-3 py-1 font-mono-type text-xs text-[#646669] hover:text-[#d1d0c5]"
          >
            ✕ [Esc]
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {DIFFICULTY_LIST.map((diff, idx) => {
            const theme = CARD_THEMES[diff.id];
            return (
              <button
                key={diff.id}
                type="button"
                onClick={() => onSelect(diff.id)}
                className={`group relative flex cursor-pointer flex-col rounded-2xl border-2 bg-[#25272a] p-5 text-left transition-all duration-150 hover:-translate-y-1.5 active:scale-[0.98] ${theme.border} ${theme.glow}`}
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-md border border-[#323437] bg-[#1e2022] px-2 py-0.5 font-mono-type text-xs font-bold text-[#e2b714]">
                    [{idx + 1}]
                  </span>
                  <span
                    className={`rounded px-2 py-0.5 font-mono-type text-[10px] font-bold uppercase tracking-wider ${theme.tag}`}
                  >
                    {diff.subtitle}
                  </span>
                </div>

                <div className="my-4 flex items-center gap-3">
                  <span className="text-4xl transition-transform duration-150 group-hover:scale-110">
                    {diff.icon}
                  </span>
                  <h3 className="font-display text-2xl font-extrabold text-[#d1d0c5] group-hover:text-[#e2b714]">
                    {diff.name}
                  </h3>
                </div>

                <ul className="space-y-1.5 font-mono-type text-[11px] text-[#d1d0c5]/85">
                  <li>
                    • Start Time: <strong className="text-[#d1d0c5]">{diff.initialTime}s</strong>{' '}
                    <span className="text-[#646669]">(cap {diff.maxTimeCap}s)</span>
                  </li>
                  <li>
                    • Drain Speed:{' '}
                    <strong className="text-[#d1d0c5]">{diff.drainMultiplier}×</strong>
                  </li>
                  <li>
                    • Wave 1 Target:{' '}
                    <strong className="text-[#d1d0c5]">{diff.wave1Target}</strong>
                  </li>
                  <li>
                    • Word Bonus:{' '}
                    <strong className="text-[#34d399]">+{diff.wordTimeBonus}s</strong>
                  </li>
                  {diff.bonusWPerWave > 0 && (
                    <li>
                      • Wave Reward:{' '}
                      <strong className="text-[#e2b714]">+{diff.bonusWPerWave} W bonus</strong>
                    </li>
                  )}
                  {diff.mistakeTimePenalty > 0 && (
                    <li className="text-[#ff4c40]">
                      • Mistake: <strong>-{diff.mistakeTimePenalty}s</strong> penalty
                    </li>
                  )}
                  {diff.bossIntervalWaves === 2 && (
                    <li className="text-[#ff4c40]">• Boss every 2 waves</li>
                  )}
                </ul>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
