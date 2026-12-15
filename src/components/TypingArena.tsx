import type { BossModifier, FloatingPopup, GamePhase, PopupColor } from '../types/game';

interface TypingArenaProps {
  wordQueue: string[];
  currentWordIndex: number;
  typedText: string;
  phase: GamePhase;
  floatingPopups: FloatingPopup[];
  activeBoss: BossModifier | null;
  hasErrorShake?: boolean;
}

const POPUP_COLORS: Record<PopupColor, string> = {
  chips: 'text-[#009dff] drop-shadow-[0_2px_8px_rgba(0,157,255,0.45)]',
  mult: 'text-[#ff4c40] drop-shadow-[0_2px_8px_rgba(255,76,64,0.45)]',
  score: 'text-[#e2b714] drop-shadow-[0_2px_8px_rgba(226,183,20,0.45)]',
  time: 'text-[#34d399] drop-shadow-[0_2px_8px_rgba(52,211,153,0.45)]',
  error: 'text-[#ca4754] drop-shadow-[0_2px_8px_rgba(202,71,84,0.45)]',
};

export function TypingArena({
  wordQueue,
  currentWordIndex,
  typedText,
  phase,
  floatingPopups,
  activeBoss,
  hasErrorShake = false,
}: TypingArenaProps) {
  const isBlindfold = activeBoss?.id === 'the-blindfold';
  const visibleWords = wordQueue.slice(currentWordIndex, currentWordIndex + 24);

  return (
    <div
      className={`relative w-full rounded-2xl border border-[#323437] bg-[#25272a]/70 px-6 py-8 shadow-inner ${
        hasErrorShake ? 'animate-shake' : ''
      }`}
    >
      {/* Idle prompt */}
      {phase === 'idle' && (
        <div className="mb-4 flex items-center justify-center gap-2 text-sm font-display text-[#e2b714]">
          <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-[#e2b714]" />
          <span>Start typing to begin...</span>
        </div>
      )}

      {/* Floating Score Popups */}
      <div className="pointer-events-none absolute inset-x-0 top-2 z-20 flex justify-center">
        {floatingPopups.map((popup, idx) => (
          <div
            key={popup.id}
            style={{
              left: popup.x !== undefined ? `${popup.x}%` : `${50 + ((idx % 3) - 1) * 14}%`,
              top: popup.y !== undefined ? `${popup.y}px` : `${(idx % 2) * 14}px`,
            }}
            className={`animate-float-up absolute font-mono-type text-base font-bold whitespace-nowrap ${
              POPUP_COLORS[popup.color]
            }`}
          >
            {popup.text}
          </div>
        ))}
      </div>

      {/* Words Display */}
      <div
        className="font-mono-type flex flex-wrap items-center gap-x-4 gap-y-3 text-2xl sm:text-3xl leading-relaxed tracking-wide select-none"
        aria-label="Typing area"
      >
        {visibleWords.map((word, idx) => {
          const isCurrent = idx === 0;
          const extraChars = isCurrent && typedText.length > word.length ? typedText.slice(word.length) : '';

          return (
            <span
              key={`${currentWordIndex + idx}-${word}`}
              className={`relative inline-flex items-center transition-all duration-150 ${
                !isCurrent && isBlindfold ? 'opacity-20 blur-[4px]' : ''
              } ${isCurrent ? 'rounded-md bg-[#323437]/45 px-1.5 py-0.5' : ''}`}
            >
              {word.split('').map((char, charIdx) => {
                let colorClass = 'text-[#646669]';
                if (isCurrent && charIdx < typedText.length) {
                  colorClass =
                    typedText[charIdx] === char ? 'text-[#d1d0c5]' : 'text-[#ca4754] underline decoration-[#ca4754]/70';
                }

                const showCaretBefore = isCurrent && charIdx === typedText.length;

                return (
                  <span key={charIdx} className={`relative ${colorClass}`}>
                    {showCaretBefore && (
                      <span
                        className={`absolute -left-[2px] top-[12%] h-[76%] w-[2.5px] rounded-full bg-[#e2b714] ${
                          phase === 'idle' ? 'animate-caret' : ''
                        }`}
                      />
                    )}
                    {char}
                  </span>
                );
              })}

              {/* Extra typed characters beyond word length */}
              {extraChars.split('').map((extraChar, extraIdx) => (
                <span key={`extra-${extraIdx}`} className="text-[#ca4754] opacity-85">
                  {extraChar}
                </span>
              ))}

              {/* Caret at end of word (when typedText.length >= word.length) */}
              {isCurrent && typedText.length >= word.length && (
                <span
                  className={`ml-[1px] inline-block h-[1.15em] w-[2.5px] rounded-full bg-[#e2b714] ${
                    phase === 'idle' ? 'animate-caret' : ''
                  }`}
                />
              )}
            </span>
          );
        })}
      </div>

      {/* Subtle footer hint */}
      <div className="mt-6 flex items-center justify-between text-xs font-mono-type text-[#646669]">
        <span>SPACE to submit word</span>
        <span>BACKSPACE to correct</span>
      </div>
    </div>
  );
}
