import { useCallback, useEffect, useRef, useState } from 'react';
import { getJokerSellValue } from '../data/jokers';
import type { BossModifier, HelperDef, JokerDef, JokerRarity, ShopItem } from '../types/game';
import { CardArt } from './CardArt';

interface ShopCoinPopup {
  id: number;
  text: string;
  kind: 'buy' | 'sell';
}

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
  nextBoss?: BossModifier | null;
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
  nextBoss = null,
  onBuyItem,
  onSellJoker,
  onReroll,
  onContinue,
}: ShopModalProps) {
  const [flashKind, setFlashKind] = useState<'buy' | 'sell' | null>(null);
  const [coinPopups, setCoinPopups] = useState<ShopCoinPopup[]>([]);
  const [confirmSellId, setConfirmSellId] = useState<string | null>(null);
  const flashTimeoutRef = useRef<number | null>(null);
  const confirmSellTimeoutRef = useRef<number | null>(null);
  const popupSeqRef = useRef(0);

  useEffect(() => {
    return () => {
      if (flashTimeoutRef.current !== null) {
        window.clearTimeout(flashTimeoutRef.current);
      }
      if (confirmSellTimeoutRef.current !== null) {
        window.clearTimeout(confirmSellTimeoutRef.current);
      }
    };
  }, []);

  const clearConfirmSell = useCallback(() => {
    setConfirmSellId(null);
    if (confirmSellTimeoutRef.current !== null) {
      window.clearTimeout(confirmSellTimeoutRef.current);
      confirmSellTimeoutRef.current = null;
    }
  }, []);

  const triggerTransactionFx = useCallback((amountText: string, kind: 'buy' | 'sell') => {
    setFlashKind(kind);
    if (flashTimeoutRef.current !== null) {
      window.clearTimeout(flashTimeoutRef.current);
    }
    flashTimeoutRef.current = window.setTimeout(() => {
      setFlashKind(null);
      flashTimeoutRef.current = null;
    }, 280);

    popupSeqRef.current += 1;
    const id = popupSeqRef.current;
    setCoinPopups((prev) => [...prev.slice(-4), { id, text: amountText, kind }]);
    window.setTimeout(() => {
      setCoinPopups((prev) => prev.filter((p) => p.id !== id));
    }, 850);
  }, []);

  const handleBuy = useCallback(
    (item: ShopItem) => {
      clearConfirmSell();
      triggerTransactionFx(`-${item.cost} W`, 'buy');
      onBuyItem(item.uid);
    },
    [clearConfirmSell, triggerTransactionFx, onBuyItem],
  );

  const handleSell = useCallback(
    (joker: JokerDef) => {
      if (confirmSellId !== joker.id) {
        setConfirmSellId(joker.id);
        if (confirmSellTimeoutRef.current !== null) {
          window.clearTimeout(confirmSellTimeoutRef.current);
        }
        confirmSellTimeoutRef.current = window.setTimeout(() => {
          setConfirmSellId(null);
          confirmSellTimeoutRef.current = null;
        }, 2500);
        return;
      }

      clearConfirmSell();
      const sellValue = getJokerSellValue(joker.rarity);
      triggerTransactionFx(`+${sellValue} W`, 'sell');
      onSellJoker(joker.id);
    },
    [confirmSellId, clearConfirmSell, triggerTransactionFx, onSellJoker],
  );

  const handleReroll = useCallback(() => {
    clearConfirmSell();
    triggerTransactionFx(`-${rerollCost} W`, 'buy');
    onReroll();
  }, [clearConfirmSell, triggerTransactionFx, rerollCost, onReroll]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')
      ) {
        return;
      }

      if (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4') {
        const item = items[Number(e.key) - 1];
        if (!item || item.sold || wCoins < item.cost) return;
        if (item.type === 'joker' && ownedJokers.length >= maxJokers) return;
        if (item.type === 'helper' && ownedHelpers.length >= maxHelpers) return;
        e.preventDefault();
        handleBuy(item);
        return;
      }

      if (e.key === 'r' || e.key === 'R') {
        if (wCoins < rerollCost) return;
        e.preventDefault();
        handleReroll();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    items,
    wCoins,
    ownedJokers.length,
    maxJokers,
    ownedHelpers.length,
    maxHelpers,
    rerollCost,
    handleBuy,
    handleReroll,
  ]);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm overflow-y-auto">
      {/* Subtle Screen Flash on Buy (Red) / Sell (Green) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-50 transition-opacity duration-300 ${
          flashKind === 'buy'
            ? 'bg-[#ff4c40]/20 opacity-100'
            : flashKind === 'sell'
            ? 'bg-[#34d399]/20 opacity-100'
            : 'opacity-0'
        }`}
      />

      <div className="animate-modal-in relative my-auto w-full max-w-4xl rounded-2xl border border-[#323437] bg-[#1e2022] p-5 shadow-2xl sm:p-6">
        {/* Shop Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#323437] pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#e2b714]/15 px-3 py-0.5 font-mono-type text-xs font-bold uppercase tracking-widest text-[#e2b714]">
                Wave {wave} Cleared!
              </span>
              <span className="rounded-full bg-[#34d399]/15 px-2.5 py-0.5 font-mono-type text-xs font-bold text-[#34d399]">
                +{lastWaveReward} W Earned
              </span>
              {nextBoss && (
                <span
                  title={nextBoss.description}
                  className="rounded-full border border-[#ff4c40]/50 bg-[#ff4c40]/15 px-2.5 py-0.5 font-mono-type text-xs font-bold text-[#ff4c40]"
                >
                  Next: Boss Wave — {nextBoss.icon} {nextBoss.name}
                </span>
              )}
            </div>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-[#d1d0c5]">
              Typolatro Shop
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative rounded-xl border border-[#e2b714]/50 bg-[#e2b714]/15 px-4 py-2 font-mono-type text-base font-bold text-[#e2b714] shadow-[0_0_15px_rgba(226,183,20,0.18)]">
              💰 {wCoins} W
              {/* Floating +/- W popups */}
              <div className="pointer-events-none absolute inset-x-0 -top-2 flex justify-center">
                {coinPopups.map((p) => (
                  <span
                    key={p.id}
                    className={`animate-float-up absolute whitespace-nowrap font-mono-type text-lg font-extrabold drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] ${
                      p.kind === 'buy' ? 'text-[#ff4c40]' : 'text-[#34d399]'
                    }`}
                  >
                    {p.text}
                  </span>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleReroll}
              disabled={wCoins < rerollCost}
              className="cursor-pointer rounded-xl border border-[#009dff]/60 bg-[#009dff]/15 px-3.5 py-2 font-mono-type text-xs font-bold text-[#009dff] transition-all hover:bg-[#009dff]/25 disabled:cursor-not-allowed disabled:opacity-40"
            >
              ↻ Reroll ({rerollCost} W) [R]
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

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {items.map((item, idx) => {
              const canAfford = wCoins >= item.cost;
              const deficit = Math.max(0, item.cost - wCoins);
              const jokersFull = item.type === 'joker' && ownedJokers.length >= maxJokers;
              const helpersFull = item.type === 'helper' && ownedHelpers.length >= maxHelpers;
              const disabled = item.sold || !canAfford || jokersFull || helpersFull;

              const cardId =
                item.type === 'joker'
                  ? item.joker.id
                  : item.type === 'upgrade'
                  ? item.upgrade.id
                  : item.helper.id;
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
                      tag: 'bg-[#34d399]/20 text-[#34d399]',
                      glow: 'hover:shadow-[0_0_20px_rgba(52,211,153,0.22)]',
                    }
                  : {
                      border: 'border-[#009dff]/60 hover:border-[#009dff]',
                      tag: 'bg-[#009dff]/20 text-[#009dff]',
                      glow: 'hover:shadow-[0_0_20px_rgba(0,157,255,0.22)]',
                    };

              const tagLabel =
                item.type === 'joker'
                  ? item.joker.rarity
                  : item.type === 'helper'
                  ? 'Helper 1x'
                  : 'Upgrade';

              return (
                <button
                  key={item.uid}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleBuy(item)}
                  title={`${title}: ${description}`}
                  className={`group relative flex flex-col rounded-xl border-2 bg-[#25272a] p-2.5 text-left transition-all duration-150 ${
                    item.sold
                      ? 'border-[#323437] opacity-40 cursor-default'
                      : disabled
                      ? 'border-[#323437] opacity-55 cursor-not-allowed'
                      : `cursor-pointer hover:-translate-y-1.5 active:scale-[0.98] ${style.border} ${style.glow}`
                  }`}
                >
                  {/* Large Trading Card Artwork Frame */}
                  <div className="relative aspect-square w-full overflow-hidden rounded-lg border border-[#323437] bg-[#18191b]">
                    <CardArt
                      id={cardId}
                      name={title}
                      fallbackIcon={icon}
                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                      fallbackClassName="flex h-full w-full items-center justify-center text-5xl transition-transform duration-200 group-hover:scale-105"
                    />
                    <span
                      className={`absolute left-1.5 top-1.5 rounded px-1.5 py-0.5 font-mono-type text-[9px] font-bold uppercase tracking-wider backdrop-blur-sm bg-black/70 ${style.tag}`}
                    >
                      {tagLabel}
                    </span>
                    <span className="absolute right-1.5 top-1.5 rounded bg-black/75 px-1.5 py-0.5 font-mono-type text-[10px] font-bold text-[#e2b714] backdrop-blur-sm">
                      [{idx + 1}]
                    </span>
                  </div>

                  {/* Card Footer: Name + Price */}
                  <div className="mt-2.5 flex w-full items-center justify-between gap-1.5">
                    <h3 className="truncate font-display text-sm font-bold text-[#d1d0c5] group-hover:text-[#e2b714]">
                      {title}
                    </h3>
                    <span
                      className={`shrink-0 rounded-md px-2 py-0.5 font-mono-type text-xs font-bold ${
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

                  <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-[#d1d0c5]/75">
                    {description}
                  </p>

                  {!item.sold && !canAfford && (
                    <span className="mt-1.5 font-mono-type text-[10px] font-bold text-[#ca4754]">
                      Need {deficit} W
                    </span>
                  )}

                  {!item.sold && canAfford && (jokersFull || helpersFull) && (
                    <span className="mt-1.5 font-mono-type text-[10px] font-bold text-[#ca4754]">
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
                      <CardArt
                        id={joker.id}
                        name={joker.name}
                        fallbackIcon={joker.icon}
                        className="h-8 w-8 rounded-md border border-[#323437]/80 object-cover"
                        fallbackClassName="text-xl leading-none"
                      />
                      <span className="mt-1 line-clamp-1 font-display text-[11px] font-bold text-[#d1d0c5]">
                        {joker.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleSell(joker)}
                        className={`mt-1.5 w-full cursor-pointer rounded-md border py-0.5 font-mono-type text-[10px] font-bold transition-colors ${
                          confirmSellId === joker.id
                            ? 'animate-pulse border-[#ff4c40] bg-[#ff4c40]/20 text-[#ff4c40] hover:bg-[#ff4c40]/30'
                            : 'border-[#e2b714]/40 bg-[#e2b714]/15 text-[#e2b714] hover:bg-[#e2b714]/30'
                        }`}
                      >
                        {confirmSellId === joker.id
                          ? `Confirm +${sellValue}W?`
                          : `Sell +${sellValue}W`}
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
                    <CardArt
                      id={h.id}
                      name={h.name}
                      fallbackIcon={h.icon}
                      className="h-6 w-6 shrink-0 rounded border border-[#323437]/80 object-cover"
                      fallbackClassName="text-sm leading-none"
                    />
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
