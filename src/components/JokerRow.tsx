import { memo } from 'react';
import type { JokerDef, JokerRarity } from '../types/game';
import { CardArt } from './CardArt';

interface JokerRowProps {
  jokers: JokerDef[];
  maxJokers?: number;
  triggeredJokerIds: string[];
  expanded?: boolean;
}

const RARITY_STYLES: Record<JokerRarity, { border: string; badge: string; glow: string; label: string }> = {
  common: {
    border: 'border-[#646669]/80 hover:border-[#d1d0c5]',
    badge: 'bg-[#646669]/25 text-[#d1d0c5]',
    glow: 'hover:shadow-[0_8px_24px_rgba(209,208,197,0.22)]',
    label: 'Common',
  },
  uncommon: {
    border: 'border-[#009dff]/80 hover:border-[#009dff]',
    badge: 'bg-[#009dff]/20 text-[#009dff]',
    glow: 'hover:shadow-[0_8px_26px_rgba(0,157,255,0.35)]',
    label: 'Uncommon',
  },
  rare: {
    border: 'border-[#e2b714]/90 hover:border-[#e2b714]',
    badge: 'bg-[#e2b714]/20 text-[#e2b714]',
    glow: 'hover:shadow-[0_8px_28px_rgba(226,183,20,0.4)]',
    label: 'Rare',
  },
};

export const JokerRow = memo(function JokerRow({
  jokers,
  maxJokers = 5,
  triggeredJokerIds,
  expanded = true,
}: JokerRowProps) {
  const cardSizeClass = expanded ? 'h-20 w-20 sm:h-24 sm:w-24' : 'h-12 w-12';
  const shelfMinHeight = expanded ? 'min-h-[6.25rem]' : 'min-h-[3.25rem]';

  return (
    <div className="flex flex-col">
      <div className="mb-2 flex items-center gap-2 text-xs">
        <span className="font-display font-medium uppercase tracking-wider text-[#646669]">
          Jokers ({jokers.length}/{maxJokers})
        </span>
        <div className="flex items-center gap-1" aria-hidden="true">
          {Array.from({ length: maxJokers }, (_, idx) => (
            <span
              key={idx}
              className={`h-1.5 w-1.5 rounded-full transition-colors ${
                idx < jokers.length ? 'bg-[#e2b714]' : 'bg-[#323437]'
              }`}
            />
          ))}
        </div>
      </div>

      <div className={`flex flex-wrap items-center gap-2.5 transition-all duration-200 ${shelfMinHeight}`}>
        {jokers.length === 0 ? (
          <span className="font-mono-type text-xs text-[#646669]/60">
            Clear a wave to buy Jokers...
          </span>
        ) : (
          jokers.map((joker) => {
            const isTriggered = triggeredJokerIds.includes(joker.id);
            const style = RARITY_STYLES[joker.rarity];

            return (
              <div key={joker.id} className="group relative">
                {/* Pure Artwork Card */}
                <div
                  tabIndex={0}
                  className={`${cardSizeClass} cursor-pointer overflow-hidden rounded-xl border-2 bg-[#18191b] transition-all duration-200 ease-out focus:outline-none focus:ring-2 focus:ring-[#e2b714] group-hover:-translate-y-2 group-hover:scale-110 group-hover:-rotate-2 group-focus-within:-translate-y-2 group-focus-within:scale-105 ${
                    style.border
                  } ${style.glow} ${
                    isTriggered
                      ? 'animate-card-pop ring-2 ring-[#e2b714] shadow-[0_0_24px_rgba(226,183,20,0.5)]'
                      : 'shadow-lg'
                  }`}
                >
                  <CardArt
                    id={joker.id}
                    name={joker.name}
                    fallbackIcon={joker.icon}
                    className="h-full w-full object-cover"
                    fallbackClassName="flex h-full w-full items-center justify-center text-3xl"
                  />
                </div>

                {/* Special Hover / Focus Inspection Popover */}
                <div className="pointer-events-none absolute left-1/2 top-full z-40 mt-3 w-64 -translate-x-1/2 scale-95 rounded-xl border border-[#323437] bg-[#18191b]/95 p-3 text-left opacity-0 shadow-2xl backdrop-blur-md transition-all duration-200 group-hover:scale-100 group-hover:opacity-100 group-focus-within:scale-100 group-focus-within:opacity-100">
                  <div className="flex items-start gap-2.5">
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-[#323437] bg-[#25272a]">
                      <CardArt
                        id={joker.id}
                        name={joker.name}
                        fallbackIcon={joker.icon}
                        className="h-full w-full object-cover"
                        fallbackClassName="flex h-full w-full items-center justify-center text-2xl"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="truncate font-display text-sm font-bold text-[#e2b714]">
                          {joker.name}
                        </span>
                        <span className={`shrink-0 rounded px-1.5 py-0.5 font-mono-type text-[9px] font-bold uppercase ${style.badge}`}>
                          {style.label}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-snug text-[#d1d0c5]/90">
                        {joker.description}
                      </p>
                      <div className="mt-1.5 font-mono-type text-[10px] uppercase tracking-wider text-[#646669]">
                        Trigger: {joker.triggerOn}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
});
