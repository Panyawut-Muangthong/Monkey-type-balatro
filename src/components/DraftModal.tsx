import type { DraftOption, JokerRarity } from '../types/game';

interface DraftModalProps {
  wave: number;
  options: DraftOption[];
  onSelect: (index: number) => void;
  ownedJokersCount?: number;
  maxJokers?: number;
}

const RARITY_CARD_STYLES: Record<JokerRarity, { border: string; tag: string; glow: string }> = {
  common: {
    border: 'border-[#646669]/70 hover:border-[#d1d0c5]',
    tag: 'bg-[#646669]/25 text-[#d1d0c5]',
    glow: 'hover:shadow-[0_0_24px_rgba(209,208,197,0.15)]',
  },
  uncommon: {
    border: 'border-[#009dff]/70 hover:border-[#009dff]',
    tag: 'bg-[#009dff]/20 text-[#009dff]',
    glow: 'hover:shadow-[0_0_24px_rgba(0,157,255,0.28)]',
  },
  rare: {
    border: 'border-[#e2b714]/80 hover:border-[#e2b714]',
    tag: 'bg-[#e2b714]/20 text-[#e2b714]',
    glow: 'hover:shadow-[0_0_26px_rgba(226,183,20,0.35)]',
  },
};

export function DraftModal({
  wave,
  options,
  onSelect,
  ownedJokersCount,
  maxJokers = 5,
}: DraftModalProps) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="animate-modal-in w-full max-w-3xl rounded-2xl border border-[#323437] bg-[#1e2022] p-6 shadow-2xl">
        <div className="text-center">
          <span className="inline-block rounded-full bg-[#e2b714]/15 px-3 py-1 font-mono-type text-xs font-bold uppercase tracking-widest text-[#e2b714]">
            Wave {wave} Cleared!
          </span>
          <h2 className="mt-2 font-display text-2xl font-bold text-[#d1d0c5] sm:text-3xl">
            Choose Your Reward
          </h2>
          <p className="mt-1 text-sm text-[#646669]">
            Press <span className="font-mono-type text-[#d1d0c5]">[1]</span>,{' '}
            <span className="font-mono-type text-[#d1d0c5]">[2]</span>, or{' '}
            <span className="font-mono-type text-[#d1d0c5]">[3]</span> — or click a card
            {ownedJokersCount !== undefined && ` • Jokers ${ownedJokersCount}/${maxJokers}`}
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {options.map((option, idx) => {
            const isJoker = option.type === 'joker';
            const title = isJoker ? option.joker.name : option.upgrade.name;
            const icon = isJoker ? option.joker.icon : option.upgrade.icon;
            const description = isJoker ? option.joker.description : option.upgrade.description;

            const style = isJoker
              ? RARITY_CARD_STYLES[option.joker.rarity]
              : {
                  border: 'border-[#34d399]/60 hover:border-[#34d399]',
                  tag: 'bg-[#34d399]/15 text-[#34d399]',
                  glow: 'hover:shadow-[0_0_24px_rgba(52,211,153,0.25)]',
                };

            return (
              <button
                key={isJoker ? option.joker.id : option.upgrade.id}
                type="button"
                onClick={() => onSelect(idx)}
                className={`group relative flex flex-col items-center rounded-2xl border-2 bg-[#25272a] p-5 text-center transition-all duration-150 hover:-translate-y-1.5 active:scale-[0.98] cursor-pointer ${style.border} ${style.glow}`}
              >
                {/* Keyboard shortcut badge */}
                <span className="absolute left-3 top-3 rounded-md border border-[#323437] bg-[#1e2022] px-2 py-0.5 font-mono-type text-xs font-bold text-[#e2b714] group-hover:border-[#e2b714]/60">
                  [{idx + 1}]
                </span>

                {/* Rarity / Type tag */}
                <span
                  className={`mt-1 self-end rounded px-2 py-0.5 font-mono-type text-[10px] font-bold uppercase tracking-wider ${style.tag}`}
                >
                  {isJoker ? option.joker.rarity : 'Upgrade'}
                </span>

                <div className="my-4 text-5xl transition-transform duration-150 group-hover:scale-110">
                  {icon}
                </div>

                <h3 className="font-display text-lg font-bold text-[#d1d0c5] group-hover:text-[#e2b714]">
                  {title}
                </h3>

                <p className="mt-2 text-xs leading-relaxed text-[#d1d0c5]/80">{description}</p>

                {isJoker && (
                  <span className="mt-auto pt-4 font-mono-type text-[10px] uppercase tracking-wider text-[#646669]">
                    Trigger: {option.joker.triggerOn}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
