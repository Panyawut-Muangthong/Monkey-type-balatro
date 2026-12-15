import { getJokerSellValue } from '../data/jokers';
import type { HelperDef, JokerDef, JokerRarity, ShopItem } from '../types/game';

interface ShopModalProps {
  wave: number;
  wCoins: number;
  lastWaveReward: number;
  items: ShopItem[];
  ownedJokers: JokerDef[];
  maxJokers: number;
  ownedHelpers: HelperDef[];
  maxHelpers: number;
  rerollCost: number;
  onBuyItem: (uid: string) => void;
  onSellJoker: (jokerId: string) => void;
  onReroll: () => void;
  onContinue: () => void;
}

const RARITY_STYLES: Record<JokerRarity, { border: string; tag: string; glow: string }> = {
  common: {
    border: 'border-[#646669]/70 hover:border-[#d1d0c5]',
    tag: 'bg-[#646669]/25 text-[#d1d0c5]',
    glow: 'hover:shadow-[0_0_20px_rgba(209,208,197,0.14)]',
  },
  uncommon: {
    border: 'border-[#009dff]/70 hover:border-[#009dff]',
    tag: 'bg-[#009dff]/20 text-[#009dff]',
    glow: 'hover:shadow-[0_0_22px_rgba(0,157,255,0.24)]',
  },
  rare: {
    border: 'border-[#e2b714]/80 hover:border-[#e2b714]',
    tag: 'bg-[#e2b714]/20 text-[#e2b714]',
    glow: 'hover:shadow-[0_0_24px_rgba(226,183,20,0.3)]',
  },
};

export function ShopModal({
  wave,
  wCoins,
  lastWaveReward,
  items,
  ownedJokers,
  maxJokers,
  ownedHelpers,
  maxHelpers,
  rerollCost,
  onBuyItem,
  onSellJoker,
  onReroll,
  onContinue,
}: ShopModalProps) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm overflow-y-auto">
      <div className="animate-modal-in my-auto w-full max-w-4xl rounded-2xl border border-[#323437] bg-[#1e2022] p-5 shadow-2xl sm:p-6">
        {/* Shop Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#323437] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-[#e2b714]/15 px-3 py-0.5 font-mono-type text-xs font-bold uppercase tracking-widest text-[#e2b714]">
                Wave {wave} Cleared!
              </span>
              <span className="rounded-full bg-[#34d399]/15 px-2.5 py-0.5 font-mono-type text-xs font-bold text-[#34d399]">
                +{lastWaveReward} W Earned
              </span>
            </div>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-[#d1d0c5]">
              Typolatro Shop
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="rounded-xl border border-[#e2b714]/50 bg-[#e2b714]/15 px-4 py-2 font-mono-type text-base font-bold text-[#e2b714] shadow-[0_0_15px_rgba(226,183,20,0.18)]">
              💰 {wCoins} W
            </div>

            <button
              type="button"
              onClick={onReroll}
              disabled={wCoins < rerollCost}
              className="cursor-pointer rounded-xl border border-[#009dff]/60 bg-[#009dff]/15 px-3.5 py-2 font-mono-type text-xs font-bold text-[#009dff] transition-all hover:bg-[#009dff]/25 disabled:cursor-not-allowed disabled:opacity-40"
            >
              ↻ Reroll ({rerollCost} W)
            </button>

            <button
              type="button"
              onClick={onContinue}
              className="cursor-pointer rounded-xl bg-[#e2b714] px-4 py-2 font-display text-sm font-bold text-[#1e2022] transition-all hover:bg-[#f0c735] active:scale-[0.98]"
            >
              Next Wave → [Enter]
            </button>
          </div>
        </div>

        {/* Shop Offerings */}
        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between text-xs text-[#646669]">
            <span className="font-display font-semibold uppercase tracking-wider">
              For Sale (Jokers, Upgrades & Single-Use Helpers)
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((item) => {
              const canAfford = wCoins >= item.cost;
              const jokersFull = item.type === 'joker' && ownedJokers.length >= maxJokers;
              const helpersFull = item.type === 'helper' && ownedHelpers.length >= maxHelpers;
              const disabled = item.sold || !canAfford || jokersFull || helpersFull;

              const title =
                item.type === 'joker'
                  ? item.joker.name
                  : item.type === 'upgrade'
                  ? item.upgrade.name
                  : item.helper.name;
              const icon =
                item.type === 'joker'
                  ? item.joker.icon
                  : item.type === 'upgrade'
                  ? item.upgrade.icon
                  : item.helper.icon;
              const description =
                item.type === 'joker'
                  ? item.joker.description
                  : item.type === 'upgrade'
                  ? item.upgrade.description
                  : item.helper.description;

              const style =
                item.type === 'joker'
                  ? RARITY_STYLES[item.joker.rarity]
                  : item.type === 'helper'
                  ? {
                      border: 'border-[#34d399]/60 hover:border-[#34d399]',
                      tag: 'bg-[#34d399]/15 text-[#34d399]',
                      glow: 'hover:shadow-[0_0_20px_rgba(52,211,153,0.22)]',
                    }
                  : {
                      border: 'border-[#009dff]/60 hover:border-[#009dff]',
                      tag: 'bg-[#009dff]/15 text-[#009dff]',
                      glow: 'hover:shadow-[0_0_20px_rgba(0,157,255,0.22)]',
                    };

              const tagLabel =
                item.type === 'joker'
                  ? item.joker.rarity
                  : item.type === 'helper'
                  ? 'Helper (1x)'
                  : 'Upgrade';

              return (
                <button
                  key={item.uid}
                  type="button"
                  disabled={disabled}
                  onClick={() => onBuyItem(item.uid)}
                  className={`group relative flex flex-col items-center rounded-xl border-2 bg-[#25272a] p-4 text-center transition-all duration-150 ${
                    item.sold
                      ? 'border-[#323437] opacity-40 cursor-default'
                      : disabled
                      ? 'border-[#323437] opacity-55 cursor-not-allowed'
                      : `cursor-pointer hover:-translate-y-1 active:scale-[0.98] ${style.border} ${style.glow}`
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-1">
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono-type text-[10px] font-bold uppercase tracking-wider ${style.tag}`}
                    >
                      {tagLabel}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 font-mono-type text-xs font-bold ${
                        item.sold
                          ? 'bg-[#323437] text-[#646669]'
                          : canAfford
                          ? 'bg-[#e2b714]/20 text-[#e2b714]'
                          : 'bg-[#ca4754]/20 text-[#ca4754]'
                      }`}
                    >
                      {item.sold ? 'SOLD' : `${item.cost} W`}
                    </span>
                  </div>

                  <div className="my-3 text-4xl transition-transform duration-150 group-hover:scale-110">
                    {icon}
                  </div>

                  <h3 className="font-display text-sm font-bold text-[#d1d0c5] group-hover:text-[#e2b714]">
                    {title}
                  </h3>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-[#d1d0c5]/80">
                    {description}
                  </p>

                  {!item.sold && (jokersFull || helpersFull) && (
                    <span className="mt-2 font-mono-type text-[10px] font-bold text-[#ca4754]">
                      {jokersFull ? 'Joker slots full (sell one below)' : 'Helper slots full (3/3)'}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Owned Jokers (Sellable) & Owned Helpers */}
        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#323437] pt-4 lg:grid-cols-12">
          {/* Sellable Jokers */}
          <div className="lg:col-span-8">
            <div className="mb-2 flex items-center justify-between text-xs text-[#646669]">
              <span className="font-display font-semibold uppercase tracking-wider">
                Your Jokers ({ownedJokers.length}/{maxJokers}) — Click Sell to earn W
              </span>
            </div>

            {ownedJokers.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#323437] bg-[#1e2022]/60 py-4 text-center font-mono-type text-xs text-[#646669]">
                No Jokers owned yet
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                {ownedJokers.map((joker) => {
                  const sellValue = getJokerSellValue(joker.rarity);
                  return (
                    <div
                      key={joker.id}
                      title={joker.description}
                      className="flex flex-col items-center justify-between rounded-xl border border-[#323437] bg-[#25272a] p-2 text-center"
                    >
                      <span className="text-xl leading-none">{joker.icon}</span>
                      <span className="mt-1 line-clamp-1 font-display text-[11px] font-bold text-[#d1d0c5]">
                        {joker.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => onSellJoker(joker.id)}
                        className="mt-1.5 w-full cursor-pointer rounded-md border border-[#e2b714]/40 bg-[#e2b714]/15 py-0.5 font-mono-type text-[10px] font-bold text-[#e2b714] transition-colors hover:bg-[#e2b714]/30"
                      >
                        Sell +{sellValue}W
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Owned Helpers */}
          <div className="lg:col-span-4">
            <div className="mb-2 text-xs text-[#646669]">
              <span className="font-display font-semibold uppercase tracking-wider">
                Your Helpers ({ownedHelpers.length}/{maxHelpers})
              </span>
            </div>
            <div className="space-y-1.5">
              {Array.from({ length: maxHelpers }, (_, idx) => {
                const h = ownedHelpers[idx];
                if (!h) {
                  return (
                    <div
                      key={`shop-h-empty-${idx}`}
                      className="flex h-9 items-center justify-center rounded-lg border border-dashed border-[#323437] font-mono-type text-[11px] text-[#646669]/60"
                    >
                      Slot {idx + 1} Empty
                    </div>
                  );
                }
                return (
                  <div
                    key={`${h.id}-${idx}`}
                    title={h.description}
                    className="flex h-9 items-center gap-2 rounded-lg border border-[#34d399]/40 bg-[#25272a] px-2.5 text-xs"
                  >
                    <span>{h.icon}</span>
                    <span className="truncate font-display font-bold text-[#d1d0c5]">{h.name}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
