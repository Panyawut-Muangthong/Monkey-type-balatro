import { memo } from 'react';
import type { HelperDef } from '../types/game';
import { CardArt } from './CardArt';

interface HelperRowProps {
  helpers: HelperDef[];
  maxHelpers?: number;
  onUseHelper: (slotIndex: number) => void;
  isScoreSurgeActive?: boolean;
  goldRushRemaining?: number;
  disabled?: boolean;
  expanded?: boolean;
}

export const HelperRow = memo(function HelperRow({
  helpers,
  maxHelpers = 3,
  onUseHelper,
  isScoreSurgeActive = false,
  goldRushRemaining = 0,
  disabled = false,
  expanded = true,
}: HelperRowProps) {
  const cardSizeClass = expanded ? 'h-20 w-20 sm:h-24 sm:w-24' : 'h-12 w-12';
  const shelfMinHeight = expanded ? 'min-h-[6.25rem]' : 'min-h-[3.25rem]';

  return (
    <div className="flex flex-col md:items-end">
      <div className="mb-2 flex items-center gap-2 text-xs">
        {isScoreSurgeActive && (
          <span className="animate-pulse rounded-md border border-[#e2b714]/60 bg-[#e2b714]/15 px-2 py-0.5 font-mono-type text-[11px] font-bold text-[#e2b714]">
            ⚡ 2.5× Next Word!
          </span>
        )}
        {goldRushRemaining > 0 && (
          <span className="animate-pulse rounded-md border border-[#34d399]/60 bg-[#34d399]/15 px-2 py-0.5 font-mono-type text-[11px] font-bold text-[#34d399]">
            🪙 Gold Rush ({goldRushRemaining})
          </span>
        )}
        <span className="font-display font-medium uppercase tracking-wider text-[#646669]">
          Helpers ({helpers.length}/{maxHelpers})
        </span>
        <div className="flex items-center gap-1" aria-hidden="true">
          {Array.from({ length: maxHelpers }, (_, idx) => (
            <span
              key={idx}
              className={`h-1.5 w-1.5 rounded-full transition-colors ${
                idx < helpers.length ? 'bg-[#34d399]' : 'bg-[#323437]'
              }`}
            />
          ))}
        </div>
      </div>

      <div className={`flex flex-wrap items-center gap-2.5 transition-all duration-200 md:justify-end ${shelfMinHeight}`}>
        {helpers.length === 0 ? (
          <span className="font-mono-type text-xs text-[#646669]/60">
            Single-use items appear here
          </span>
        ) : (
          helpers.map((helper, idx) => (
            <div key={`${helper.id}-${idx}`} className="group relative">
              <button
                type="button"
                disabled={disabled}
                onClick={() => onUseHelper(idx)}
                className={`relative ${cardSizeClass} cursor-pointer overflow-hidden rounded-xl border-2 border-[#34d399]/70 bg-[#18191b] shadow-lg transition-all duration-200 ease-out hover:border-[#34d399] hover:shadow-[0_8px_24px_rgba(52,211,153,0.35)] group-hover:-translate-y-2 group-hover:scale-110 group-hover:rotate-2 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50`}
              >
                <CardArt
                  id={helper.id}
                  name={helper.name}
                  fallbackIcon={helper.icon}
                  className="h-full w-full object-cover"
                  fallbackClassName="flex h-full w-full items-center justify-center text-3xl"
                />
                <span className="absolute left-1.5 top-1.5 rounded bg-black/75 px-1.5 py-0.5 font-mono-type text-[10px] font-bold text-[#34d399] backdrop-blur-sm">
                  {idx + 1}
                </span>
              </button>

              {/* Special Hover / Focus Inspection Popover */}
              <div className="pointer-events-none absolute right-0 top-full z-40 mt-3 w-64 scale-95 rounded-xl border border-[#323437] bg-[#18191b]/95 p-3 text-left opacity-0 shadow-2xl backdrop-blur-md transition-all duration-200 group-hover:scale-100 group-hover:opacity-100 group-focus-within:scale-100 group-focus-within:opacity-100">
                <div className="flex items-start gap-2.5">
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-[#323437] bg-[#25272a]">
                    <CardArt
                      id={helper.id}
                      name={helper.name}
                      fallbackIcon={helper.icon}
                      className="h-full w-full object-cover"
                      fallbackClassName="flex h-full w-full items-center justify-center text-2xl"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="truncate font-display text-sm font-bold text-[#34d399]">
                        {helper.name}
                      </span>
                      <span className="shrink-0 rounded bg-[#34d399]/20 px-1.5 py-0.5 font-mono-type text-[9px] font-bold uppercase text-[#34d399]">
                        Key [{idx + 1}]
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-snug text-[#d1d0c5]/90">
                      {helper.description}
                    </p>
                    <div className="mt-1.5 font-mono-type text-[10px] uppercase tracking-wider text-[#646669]">
                      Click or press [{idx + 1}] to use
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
});
