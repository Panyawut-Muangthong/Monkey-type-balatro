import { useEffect, useState } from 'react';
import { playKeyClick, playWaveClear, playWordComplete } from '../utils/sound';

interface TutorialModalProps {
  onClose: () => void;
  onStartNewGame: () => void;
}

const PRACTICE_WORDS = ['type', 'chips', 'mult'];

export function TutorialModal({ onClose, onStartNewGame }: TutorialModalProps) {
  const [wordIdx, setWordIdx] = useState(0);
  const [typed, setTyped] = useState('');
  const [demoScore, setDemoScore] = useState(0);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (completed) return;
      const target = PRACTICE_WORDS[wordIdx] ?? '';

      if (e.key === 'Backspace') {
        e.preventDefault();
        setTyped((prev) => prev.slice(0, -1));
        return;
      }

      if (e.key === ' ') {
        e.preventDefault();
        if (typed === target) {
          const gained = (15 + target.length * 5) * 2;
          setDemoScore((prev) => prev + gained);
          if (wordIdx + 1 >= PRACTICE_WORDS.length) {
            playWaveClear();
            setCompleted(true);
            setTyped('');
          } else {
            playWordComplete(wordIdx + 1);
            setWordIdx((prev) => prev + 1);
            setTyped('');
          }
        } else if (typed.length > 0) {
          playKeyClick(false);
        }
        return;
      }

      if (e.key.length === 1 && /^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        const ch = e.key.toLowerCase();
        const isCorrect = typed.length < target.length && target[typed.length] === ch;
        playKeyClick(isCorrect);
        setTyped((prev) => prev + ch);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [wordIdx, typed, completed, onClose]);

  const handleResetPractice = () => {
    setWordIdx(0);
    setTyped('');
    setDemoScore(0);
    setCompleted(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm overflow-y-auto">
      <div className="animate-modal-in my-auto w-full max-w-2xl rounded-2xl border border-[#323437] bg-[#1e2022] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="rounded-full bg-[#009dff]/15 px-3 py-0.5 font-mono-type text-xs font-bold uppercase tracking-widest text-[#009dff]">
              Interactive Tutorial
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#d1d0c5]">
              How to Play Typolatro
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-[#323437] bg-[#25272a] px-3 py-1 font-mono-type text-xs text-[#646669] hover:text-[#d1d0c5]"
          >
            ✕ [Esc]
          </button>
        </div>

        {/* Mini Interactive Practice Sandbox */}
        <div className="mt-5 rounded-2xl border border-[#323437] bg-[#25272a]/85 p-5">
          <div className="mb-3 flex items-center justify-between text-xs font-mono-type">
            <span className="text-[#e2b714]">
              {completed
                ? '🎉 Wave Practice Cleared!'
                : `Try typing word ${wordIdx + 1}/${PRACTICE_WORDS.length} & press [SPACE]`}
            </span>
            <span className="font-bold text-[#d1d0c5]">
              Demo Score: <span className="text-[#e2b714]">{demoScore}</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 rounded-xl bg-[#1e2022] px-5 py-4 font-mono-type text-2xl select-none">
            {PRACTICE_WORDS.map((word, idx) => {
              const isDone = completed || idx < wordIdx;
              const isCur = !completed && idx === wordIdx;
              return (
                <span
                  key={word}
                  className={`relative rounded px-1.5 py-0.5 ${
                    isCur ? 'bg-[#323437]/60' : ''
                  }`}
                >
                  {word.split('').map((ch, cIdx) => {
                    let color = 'text-[#646669]';
                    if (isDone) {
                      color = 'text-[#34d399]';
                    } else if (isCur && cIdx < typed.length) {
                      color = typed[cIdx] === ch ? 'text-[#d1d0c5]' : 'text-[#ca4754]';
                    }
                    const showCaret = isCur && cIdx === typed.length;
                    return (
                      <span key={cIdx} className={`relative ${color}`}>
                        {showCaret && (
                          <span className="animate-caret absolute -left-[2px] top-[12%] h-[76%] w-[2.5px] rounded-full bg-[#e2b714]" />
                        )}
                        {ch}
                      </span>
                    );
                  })}
                  {isCur && typed.length >= word.length && (
                    <span className="animate-caret absolute right-0.5 top-[12%] h-[76%] w-[2.5px] rounded-full bg-[#e2b714]" />
                  )}
                </span>
              );
            })}

            {completed && (
              <button
                type="button"
                onClick={handleResetPractice}
                className="ml-auto cursor-pointer rounded-lg border border-[#323437] bg-[#25272a] px-3 py-1 text-xs font-bold text-[#d1d0c5] hover:border-[#e2b714]"
              >
                ↻ Retry
              </button>
            )}
          </div>
        </div>

        {/* 3 Quick Rules */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[#323437] bg-[#25272a]/60 p-3.5">
            <div className="font-display text-sm font-bold text-[#009dff]">1. Chips × Mult</div>
            <p className="mt-1 text-xs leading-relaxed text-[#d1d0c5]/80">
              Type words and hit <span className="font-mono-type text-[#d1d0c5]">Space</span> to
              score points and gain <span className="text-[#34d399]">+0.25s–0.5s</span> time per word
              (scales with difficulty).
            </p>
          </div>
          <div className="rounded-xl border border-[#323437] bg-[#25272a]/60 p-3.5">
            <div className="font-display text-sm font-bold text-[#e2b714]">2. Shop & Jokers</div>
            <p className="mt-1 text-xs leading-relaxed text-[#d1d0c5]/80">
              Clear waves to earn <span className="font-mono-type text-[#e2b714]">W</span> coins.
              Buy up to 5 Jokers, Upgrades, or 3 single-use Helpers (press{' '}
              <span className="font-mono-type text-[#d1d0c5]">1-3</span>).
            </p>
          </div>
          <div className="rounded-xl border border-[#323437] bg-[#25272a]/60 p-3.5">
            <div className="font-display text-sm font-bold text-[#ff4c40]">3. Bosses & Pause</div>
            <p className="mt-1 text-xs leading-relaxed text-[#d1d0c5]/80">
              Boss modifiers appear every 2–3 waves depending on difficulty. Press{' '}
              <span className="font-mono-type text-[#d1d0c5]">Esc</span> anytime to pause!
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-[#323437] bg-[#25272a] px-4 py-2 font-display text-sm font-bold text-[#d1d0c5] hover:border-[#646669]"
          >
            Back to Menu
          </button>
          <button
            type="button"
            onClick={onStartNewGame}
            className="cursor-pointer rounded-xl bg-[#e2b714] px-5 py-2 font-display text-sm font-extrabold text-[#1e2022] hover:bg-[#f0c735]"
          >
            ✦ Start New Game
          </button>
        </div>
      </div>
    </div>
  );
}
