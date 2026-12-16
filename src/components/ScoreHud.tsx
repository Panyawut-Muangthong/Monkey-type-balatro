import type { BossModifier, RunStats, WordScoreBreakdown } from '../types/game';

interface ScoreHudProps {
  stats: RunStats;
  activeBoss: BossModifier | null;
  lastBreakdown?: WordScoreBreakdown | null;
}

export function ScoreHud({ stats, activeBoss, lastBreakdown }: ScoreHudProps) {
  const wavePct = Math.min(100, Math.max(0, (stats.waveProgress / Math.max(1, stats.waveTarget)) * 100));
  const timePct = Math.min(100, Math.max(0, (stats.timeLeft / Math.max(1, stats.maxTime)) * 100));
  const isLowTime = stats.timeLeft < 8;

  const displayChips = lastBreakdown
    ? lastBreakdown.baseChips + lastBreakdown.addedChips
    : stats.baseChips;
  const displayMult = lastBreakdown
    ? +(lastBreakdown.baseMult * lastBreakdown.multFactor).toFixed(1)
    : stats.baseMult;

  return (
    <div className="w-full space-y-3">
      {/* Boss Modifier Banner */}
      {activeBoss && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-[#ff4c40]/50 bg-[#ff4c40]/10 px-4 py-2.5 text-sm shadow-[0_0_20px_rgba(255,76,64,0.12)]">
          <div className="flex items-center gap-2.5">
            <span className="text-xl leading-none" aria-hidden="true">
              {activeBoss.icon}
            </span>
            <div>
              <span className="font-display font-bold uppercase tracking-wider text-[#ff4c40]">
                Boss Wave: {activeBoss.name}
              </span>
              <span className="mx-2 text-[#646669]">•</span>
              <span className="text-[#d1d0c5]/90">{activeBoss.description}</span>
            </div>
          </div>
          <span className="hidden sm:inline-block rounded bg-[#ff4c40]/20 px-2 py-0.5 font-mono-type text-xs font-bold uppercase tracking-wider text-[#ff4c40]">
            ACTIVE
          </span>
        </div>
      )}

      {/* Main HUD Grid */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#323437] bg-[#25272a]/90 p-4 shadow-lg md:grid-cols-12 md:items-center">
        {/* Wave & Progress */}
        <div className="md:col-span-5 space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-md bg-[#e2b714]/15 px-2 py-0.5 font-display text-xs font-bold uppercase tracking-wider text-[#e2b714]">
                Wave {stats.wave}
              </span>
              <span
                className={`rounded px-1.5 py-0.5 font-mono-type text-[10px] font-bold uppercase ${
                  stats.difficulty === 'hard'
                    ? 'bg-[#ff4c40]/20 text-[#ff4c40]'
                    : stats.difficulty === 'easy'
                    ? 'bg-[#34d399]/20 text-[#34d399]'
                    : 'bg-[#009dff]/20 text-[#009dff]'
                }`}
              >
                {stats.difficulty}
              </span>
              <span className="rounded-md border border-[#e2b714]/40 bg-[#e2b714]/10 px-2 py-0.5 font-mono-type text-xs font-bold text-[#e2b714]">
                {stats.wCoins} W
              </span>
            </div>
            <span className="font-mono-type text-xs text-[#646669]">
              Score:{' '}
              <span className="font-bold text-[#d1d0c5]">
                {stats.score.toLocaleString()}
              </span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#1e2022]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#e2b714]/80 to-[#e2b714] transition-all duration-200"
                style={{ width: `${wavePct}%` }}
              />
            </div>
            <span className="shrink-0 font-mono-type text-[11px] text-[#d1d0c5]/80">
              {stats.waveProgress.toLocaleString()}/{stats.waveTarget.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Balatro Chips × Mult Pill */}
        <div className="md:col-span-3 flex items-center justify-center gap-2">
          <div className="flex items-center rounded-xl border border-[#009dff]/40 bg-[#009dff]/15 px-3.5 py-1.5 shadow-[0_0_15px_rgba(0,157,255,0.15)]">
            <span className="mr-1.5 text-[10px] font-bold uppercase tracking-wider text-[#009dff]/80">
              Chips
            </span>
            <span className="font-mono-type text-lg font-bold text-[#009dff]">
              {displayChips}
            </span>
          </div>

          <span className="font-display text-lg font-bold text-[#d1d0c5]/70">×</span>

          <div className="flex items-center rounded-xl border border-[#ff4c40]/40 bg-[#ff4c40]/15 px-3.5 py-1.5 shadow-[0_0_15px_rgba(255,76,64,0.15)]">
            <span className="mr-1.5 text-[10px] font-bold uppercase tracking-wider text-[#ff4c40]/80">
              Mult
            </span>
            <span className="font-mono-type text-lg font-bold text-[#ff4c40]">
              {displayMult}
            </span>
          </div>
        </div>

        {/* Live Stats: WPM, Accuracy, Streak */}
        <div className="md:col-span-4 flex items-center justify-between md:justify-end gap-4 font-mono-type text-xs">
          <div className="text-center">
            <div className="text-[10px] uppercase tracking-wider text-[#646669]">WPM</div>
            <div className="text-base font-bold text-[#e2b714]">{Math.round(stats.wpm)}</div>
          </div>
          <div className="text-center">
            <div className="text-[10px] uppercase tracking-wider text-[#646669]">ACC</div>
            <div className="text-base font-bold text-[#d1d0c5]">{Math.round(stats.accuracy)}%</div>
          </div>
          <div className="text-center">
            <div className="text-[10px] uppercase tracking-wider text-[#646669]">STREAK</div>
            <div
              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-sm font-bold ${
                stats.streak >= 10
                  ? 'bg-[#e2b714]/20 text-[#e2b714]'
                  : stats.streak > 0
                  ? 'bg-[#323437] text-[#d1d0c5]'
                  : 'text-[#646669]'
              }`}
            >
              {stats.streak > 0 ? `🔥 ${stats.streak}` : '0'}
            </div>
          </div>
        </div>

        {/* Timer Bar (full width bottom row) */}
        <div className="md:col-span-12 space-y-1">
          <div className="flex items-center justify-between text-xs font-mono-type">
            <span className="uppercase tracking-wider text-[#646669]">Time Remaining</span>
            <span
              className={`font-bold ${
                isLowTime ? 'animate-pulse text-[#ff4c40]' : 'text-[#d1d0c5]'
              }`}
            >
              {Math.max(0, stats.timeLeft).toFixed(1)}s
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#1e2022]">
            <div
              className={`h-full rounded-full transition-all duration-100 ${
                isLowTime
                  ? 'animate-pulse bg-gradient-to-r from-[#ca4754] to-[#ff4c40]'
                  : 'bg-gradient-to-r from-[#009dff]/80 to-[#009dff]'
              }`}
              style={{ width: `${timePct}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
