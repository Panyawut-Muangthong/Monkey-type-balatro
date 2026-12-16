import {
  memo,
  useEffect,
  useRef,
  type ChangeEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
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

const FUTURE_WORDS_BUFFER = 36;
const CHUNK_SIZE = 24;

export const TypingArena = memo(function TypingArena({
  wordQueue,
  currentWordIndex,
  typedText,
  phase,
  floatingPopups,
  activeBoss,
  hasErrorShake = false,
}: TypingArenaProps) {
  const isBlindfold = activeBoss?.id === 'the-blindfold';
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeWordRef = useRef<HTMLSpanElement | null>(null);
  const hiddenInputRef = useRef<HTMLInputElement | null>(null);
  const isUnidentifiedKeyRef = useRef(false);

  const handleProxyKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    isUnidentifiedKeyRef.current = e.key === 'Unidentified';
  };

  const handleProxyChange = (e: ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const nativeEvent = e.nativeEvent as InputEvent | undefined;
    const inputType = nativeEvent?.inputType ?? '';

    if (isUnidentifiedKeyRef.current || inputType === 'deleteContentBackward') {
      if (inputType === 'deleteContentBackward') {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }));
      } else if (val.length > 0) {
        for (const ch of val) {
          window.dispatchEvent(new KeyboardEvent('keydown', { key: ch, bubbles: true }));
        }
      }
    }

    e.target.value = '';
    isUnidentifiedKeyRef.current = false;
  };

  // Trim past words only in 24-word chunks so DOM stays small (~60 words max) without per-word reflow
  const windowStart = Math.floor(Math.max(0, currentWordIndex - CHUNK_SIZE) / CHUNK_SIZE) * CHUNK_SIZE;
  const prevWindowStartRef = useRef(windowStart);
  const visibleWords = wordQueue.slice(windowStart, currentWordIndex + FUTURE_WORDS_BUFFER);

  // Smoothly keep the active word on the middle line (Monkeytype-style line scrolling)
  useEffect(() => {
    const container = containerRef.current;
    const activeEl = activeWordRef.current;
    if (!container || !activeEl) return;

    const chunkChanged = prevWindowStartRef.current !== windowStart;
    prevWindowStartRef.current = windowStart;

    const lineHeight = activeEl.offsetHeight || 44;
    const targetScrollTop = Math.max(0, activeEl.offsetTop - lineHeight * 1.25);
    container.scrollTo({
      top: targetScrollTop,
      behavior: chunkChanged ? 'auto' : 'smooth',
    });
  }, [currentWordIndex, windowStart]);

  return (
    <div
      onClick={() => hiddenInputRef.current?.focus()}
      className={`relative w-full cursor-text rounded-2xl border border-[#323437] bg-[#25272a]/70 px-6 py-8 shadow-inner ${
        hasErrorShake ? 'animate-shake' : ''
      }`}
    >
      {/* Visually hidden input for mobile/touch virtual keyboard support */}
      <input
        ref={hiddenInputRef}
        type="text"
        data-typing-proxy="true"
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        aria-label="Mobile typing input"
        onKeyDown={handleProxyKeyDown}
        onChange={handleProxyChange}
        className="pointer-events-none absolute left-0 top-0 h-0 w-0 opacity-0"
      />

      {/* Idle prompt */}
      {phase === 'idle' && (
        <div className="mb-4 flex items-center justify-center gap-2 text-sm font-display text-[#e2b714]">
          <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-[#e2b714]" />
          <span>Start typing to begin... (tap here on mobile)</span>
        </div>
      )}

      {/* Floating Score Popups */}
      <div className="pointer-events-none absolute inset-x-0 -top-7 z-20 flex justify-center">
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

      {/* Words Display (Monkeytype-style 3-line sliding viewport) */}
      <div
        ref={containerRef}
        className="font-mono-type relative flex max-h-[10.5rem] sm:max-h-[12rem] flex-wrap items-center gap-x-4 gap-y-3 overflow-hidden text-2xl sm:text-3xl leading-relaxed tracking-wide select-none"
        aria-label="Typing area"
      >
        {visibleWords.map((word, idx) => {
          const globalIdx = windowStart + idx;
          const isCompleted = globalIdx < currentWordIndex;
          const isCurrent = globalIdx === currentWordIndex;
          const isUpcoming = globalIdx > currentWordIndex;
          const extraChars =
            isCurrent && typedText.length > word.length ? typedText.slice(word.length) : '';

          return (
            <span
              key={`${globalIdx}-${word}`}
              ref={isCurrent ? activeWordRef : undefined}
              className={`relative inline-flex items-center rounded-md px-1.5 py-0.5 transition-colors duration-150 ${
                isUpcoming && isBlindfold ? 'opacity-20 blur-[4px]' : ''
              } ${isCurrent ? 'bg-[#323437]/45' : ''}`}
            >
              {word.split('').map((char, charIdx) => {
                let colorClass = 'text-[#8b8e94]';
                if (isCompleted) {
                  colorClass = 'text-[#d1d0c5]/75';
                } else if (isCurrent && charIdx < typedText.length) {
                  colorClass =
                    typedText[charIdx] === char
                      ? 'text-[#d1d0c5]'
                      : 'text-[#ca4754] underline decoration-[#ca4754]/70';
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

              {/* Caret at end of word (absolute so word width never changes) */}
              {isCurrent && typedText.length >= word.length && (
                <span
                  className={`absolute right-0.5 top-[12%] h-[76%] w-[2.5px] rounded-full bg-[#e2b714] ${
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
});
