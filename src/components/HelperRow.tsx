import type { HelperDef } from '../types/game';

interface HelperRowProps {
  helpers: HelperDef[];
  maxHelpers?: number;
  onUseHelper: (slotIndex: number) => void;
  isScoreSurgeActive?: boolean;
  disabled?: boolean;
}

export function HelperRow({
  helpers,
  maxHelpers = 3,
  onUseHelper,
  isScoreSurgeActive = false,
  disabled = false,
}: HelperRowProps) {
  const slots = Array.from({ length: maxHelpers }, (_, idx) => helpers[idx] ?? null);

  return (
    <div className="w-full">
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <span className="font-display font-medium uppercase tracking-wider text-[#646669]">
          Helpers ({helpers.length}/{maxHelpers}) • Press [1-3] or click to use
        </span>
        {isScoreSurgeActive && (
          <span className="animate-pulse rounded-md border border-[#e2b714]/60 bg-[#e2b714]/15 px-2 py-0.5 font-mono-type text-[11px] font-bold text-[#e2b714]">
            ⚡ 2.5× Next Word Armed!
          </span>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        {slots.map((helper, idx) => {
          if (!helper) {
            return (
              <div
                key={`helper-empty-${idx}`}
                className="flex h-14 items-center justify-center rounded-xl border border-dashed border-[#323437] bg-[#1e2022]/50 text-xs text-[#646669]/60"
              >
                <span className="font-mono-type text-[11px]">[{idx + 1}] EMPTY</span>
              </div>
            );
          }

          return (
            <button
              key={`${helper.id}-${idx}`}
              type="button"
              disabled={disabled}
              onClick={() => onUseHelper(idx)}
              title={`${helper.name}: ${helper.description}`}
              className="group relative flex h-14 cursor-pointer items-center gap-2.5 rounded-xl border border-[#34d399]/50 bg-[#25272a] px-3 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-[#34d399] hover:bg-[#2c2e31] hover:shadow-[0_0_16px_rgba(52,211,153,0.2)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="rounded border border-[#323437] bg-[#1e2022] px-1.5 py-0.5 font-mono-type text-[10px] font-bold text-[#34d399]">
                {idx + 1}
              </span>
              <span className="text-xl leading-none" aria-hidden="true">
                {helper.icon}
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate font-display text-xs font-bold text-[#d1d0c5] group-hover:text-[#34d399]">
                  {helper.name}
                </div>
                <div className="truncate text-[10px] text-[#646669]">Single-use</div>
              </div>

              {/* Hover Tooltip */}
              <div className="pointer-events-none absolute left-1/2 top-full z-30 mt-2 hidden w-52 -translate-x-1/2 rounded-lg border border-[#323437] bg-[#18191b] p-2.5 text-left shadow-xl group-hover:block">
                <div className="font-display text-xs font-bold text-[#34d399]">{helper.name}</div>
                <p className="mt-1 text-[11px] leading-snug text-[#d1d0c5]/90">
                  {helper.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
