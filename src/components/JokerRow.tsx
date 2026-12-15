import type { JokerDef, JokerRarity } from '../types/game';

interface JokerRowProps {
  jokers: JokerDef[];
  maxJokers?: number;
  triggeredJokerIds: string[];
}

const RARITY_STYLES: Record<JokerRarity, { border: string; badge: string; label: string }> = {
  common: {
    border: 'border-[#646669]/70',
    badge: 'bg-[#646669]/25 text-[#d1d0c5]',
    label: 'Common',
  },
  uncommon: {
    border: 'border-[#009dff]/70',
    badge: 'bg-[#009dff]/20 text-[#009dff]',
    label: 'Uncommon',
  },
  rare: {
    border: 'border-[#e2b714]/80',
    badge: 'bg-[#e2b714]/20 text-[#e2b714]',
    label: 'Rare',
  },
};

export function JokerRow({ jokers, maxJokers = 5, triggeredJokerIds }: JokerRowProps) {
  const slots = Array.from({ length: maxJokers }, (_, idx) => jokers[idx] ?? null);

  return (
    <div className="w-full">
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <span className="font-display font-medium uppercase tracking-wider text-[#646669]">
          Jokers ({jokers.length}/{maxJokers})
        </span>
      </div>
      <div className="grid grid-cols-5 gap-2.5">
        {slots.map((joker, idx) => {
          if (!joker) {
            return (
              <div
                key={`empty-${idx}`}
                className="flex h-20 flex-col items-center justify-center rounded-xl border border-dashed border-[#323437] bg-[#1e2022]/60 text-xs text-[#646669]/60"
              >
                <span className="font-mono-type text-[11px]">EMPTY</span>
              </div>
            );
          }

          const isTriggered = triggeredJokerIds.includes(joker.id);
          const style = RARITY_STYLES[joker.rarity];

          return (
            <div
              key={joker.id}
              title={`${joker.name} (${style.label}): ${joker.description}`}
              className={`group relative flex h-20 cursor-default flex-col items-center justify-center rounded-xl border-2 bg-[#25272a] px-2 py-1.5 text-center transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#2c2e31] ${
                style.border
              } ${
                isTriggered
                  ? 'animate-card-pop ring-2 ring-[#e2b714] shadow-[0_0_22px_rgba(226,183,20,0.4)]'
                  : 'shadow-md'
              }`}
            >
              <span className="text-2xl leading-none" aria-hidden="true">
                {joker.icon}
              </span>
              <span className="mt-1 line-clamp-1 font-display text-xs font-bold text-[#d1d0c5]">
                {joker.name}
              </span>
              <span
                className={`mt-0.5 rounded px-1.5 py-[1px] text-[9px] font-bold uppercase tracking-wider ${style.badge}`}
              >
                {style.label}
              </span>

              {/* Hover Tooltip */}
              <div className="pointer-events-none absolute left-1/2 top-full z-30 mt-2 hidden w-48 -translate-x-1/2 rounded-lg border border-[#323437] bg-[#18191b] p-2.5 text-left shadow-xl group-hover:block">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-display text-xs font-bold text-[#e2b714]">
                    {joker.name}
                  </span>
                  <span className={`rounded px-1 text-[9px] font-bold uppercase ${style.badge}`}>
                    {style.label}
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-snug text-[#d1d0c5]/90">
                  {joker.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
