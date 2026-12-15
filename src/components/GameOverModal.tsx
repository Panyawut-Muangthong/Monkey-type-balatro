import type { JokerDef, RunStats } from '../types/game';
import { CardArt } from './CardArt';

interface GameOverModalProps {
  stats: RunStats;
  ownedJokers: JokerDef[];
  onRestart: () => void;
}

export function GameOverModal({ stats, ownedJokers, onRestart }: GameOverModalProps) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="animate-modal-in w-full max-w-lg rounded-2xl border border-[#ca4754]/50 bg-[#1e2022] p-6 shadow-2xl">
        <div className="text-center">
          <span className="inline-block rounded-full bg-[#ca4754]/15 px-3 py-1 font-mono-type text-xs font-bold uppercase tracking-widest text-[#ca4754]">
            Time&apos;s Up
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold text-[#d1d0c5]">Run Over</h2>
          <p className="mt-1 font-mono-type text-sm text-[#646669]">
            Reached Wave {stats.wave}
          </p>
        </div>

        {/* Final Score Highlight */}
        <div className="mt-5 rounded-xl border border-[#e2b714]/40 bg-[#e2b714]/10 p-4 text-center">
          <div className="font-display text-xs font-bold uppercase tracking-widest text-[#e2b714]/80">
            Final Score
          </div>
          <div className="mt-1 font-mono-type text-4xl font-bold text-[#e2b714]">
            {stats.score.toLocaleString()}
          </div>
        </div>

        {/* Run Stats Grid */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 font-mono-type">
          <div className="rounded-xl bg-[#25272a] p-3 text-center">
            <div className="text-[10px] uppercase tracking-wider text-[#646669]">Wave</div>
            <div className="mt-0.5 text-lg font-bold text-[#d1d0c5]">{stats.wave}</div>
          </div>
          <div className="rounded-xl bg-[#25272a] p-3 text-center">
            <div className="text-[10px] uppercase tracking-wider text-[#646669]">WPM</div>
            <div className="mt-0.5 text-lg font-bold text-[#009dff]">{Math.round(stats.wpm)}</div>
          </div>
          <div className="rounded-xl bg-[#25272a] p-3 text-center">
            <div className="text-[10px] uppercase tracking-wider text-[#646669]">Accuracy</div>
            <div className="mt-0.5 text-lg font-bold text-[#d1d0c5]">
              {Math.round(stats.accuracy)}%
            </div>
          </div>
          <div className="rounded-xl bg-[#25272a] p-3 text-center">
            <div className="text-[10px] uppercase tracking-wider text-[#646669]">Best Streak</div>
            <div className="mt-0.5 text-lg font-bold text-[#e2b714]">{stats.bestStreak}</div>
          </div>
          <div className="rounded-xl bg-[#25272a] p-3 text-center">
            <div className="text-[10px] uppercase tracking-wider text-[#646669]">Words</div>
            <div className="mt-0.5 text-lg font-bold text-[#d1d0c5]">{stats.wordsCompleted}</div>
          </div>
          <div className="rounded-xl bg-[#25272a] p-3 text-center">
            <div className="text-[10px] uppercase tracking-wider text-[#646669]">Mistakes</div>
            <div className="mt-0.5 text-lg font-bold text-[#ca4754]">{stats.mistakes}</div>
          </div>
        </div>

        {/* Owned Jokers Summary */}
        {ownedJokers.length > 0 && (
          <div className="mt-4">
            <div className="mb-1.5 text-xs font-display uppercase tracking-wider text-[#646669]">
              Final Joker Lineup
            </div>
            <div className="flex flex-wrap gap-2">
              {ownedJokers.map((joker) => (
                <div
                  key={joker.id}
                  title={joker.description}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#323437] bg-[#25272a] px-2.5 py-1 text-xs text-[#d1d0c5]"
                >
                  <CardArt
                    id={joker.id}
                    name={joker.name}
                    fallbackIcon={joker.icon}
                    className="h-5 w-5 rounded object-cover"
                    fallbackClassName="text-xs leading-none"
                  />
                  <span className="font-display font-medium">{joker.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onRestart}
          className="mt-6 w-full cursor-pointer rounded-xl bg-[#e2b714] py-3 font-display text-base font-bold text-[#1e2022] shadow-lg transition-all hover:bg-[#f0c62b] active:scale-[0.99]"
        >
          Play Again
        </button>
      </div>
    </div>
  );
}
