import { useEffect } from 'react';

interface SettingsModalProps {
  muted: boolean;
  bgmEnabled: boolean;
  crtEnabled: boolean;
  cardsExpanded: boolean;
  onToggleMute: () => void;
  onToggleBgm: () => void;
  onToggleCrt: () => void;
  onToggleCardsExpanded: () => void;
  onClose: () => void;
}

export function SettingsModal({
  muted,
  bgmEnabled,
  crtEnabled,
  cardsExpanded,
  onToggleMute,
  onToggleBgm,
  onToggleCrt,
  onToggleCardsExpanded,
  onClose,
}: SettingsModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-modal-in w-full max-w-md rounded-2xl border border-[#323437] bg-[#1e2022] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-[#323437] pb-4">
          <div>
            <span className="rounded-full bg-[#e2b714]/15 px-2.5 py-0.5 font-mono-type text-[10px] font-bold uppercase tracking-widest text-[#e2b714]">
              Preferences
            </span>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-[#d1d0c5]">
              ⚙ Settings
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-[#323437] bg-[#25272a] px-3 py-1 font-mono-type text-xs text-[#646669] hover:text-[#d1d0c5]"
          >
            ✕ [Esc]
          </button>
        </div>

        <div className="mt-5 space-y-3">
          {/* Sound Effects */}
          <div className="flex items-center justify-between rounded-xl border border-[#323437] bg-[#25272a] px-4 py-3">
            <div>
              <div className="font-display text-sm font-bold text-[#d1d0c5]">Sound Effects</div>
              <div className="font-mono-type text-[11px] text-[#646669]">
                Key clicks, combos & wave clear SFX
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleMute}
              className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono-type text-xs font-bold transition-colors ${
                !muted
                  ? 'border-[#34d399]/60 bg-[#34d399]/15 text-[#34d399]'
                  : 'border-[#323437] bg-[#1e2022] text-[#646669]'
              }`}
            >
              {!muted ? '🔊 On' : '🔇 Muted'}
            </button>
          </div>

          {/* Background Music */}
          <div className="flex items-center justify-between rounded-xl border border-[#323437] bg-[#25272a] px-4 py-3">
            <div>
              <div className="font-display text-sm font-bold text-[#d1d0c5]">Background Music</div>
              <div className="font-mono-type text-[11px] text-[#646669]">
                Ambient synthwave loop
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleBgm}
              className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono-type text-xs font-bold transition-colors ${
                bgmEnabled
                  ? 'border-[#009dff]/60 bg-[#009dff]/15 text-[#009dff]'
                  : 'border-[#323437] bg-[#1e2022] text-[#646669]'
              }`}
            >
              {bgmEnabled ? '🎵 On' : '🎵 Off'}
            </button>
          </div>

          {/* CRT Overlay */}
          <div className="flex items-center justify-between rounded-xl border border-[#323437] bg-[#25272a] px-4 py-3">
            <div>
              <div className="font-display text-sm font-bold text-[#d1d0c5]">CRT Scanlines</div>
              <div className="font-mono-type text-[11px] text-[#646669]">
                Retro arcade screen overlay
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleCrt}
              className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono-type text-xs font-bold transition-colors ${
                crtEnabled
                  ? 'border-[#e2b714]/60 bg-[#e2b714]/15 text-[#e2b714]'
                  : 'border-[#323437] bg-[#1e2022] text-[#646669]'
              }`}
            >
              {crtEnabled ? '📺 On' : '📺 Off'}
            </button>
          </div>

          {/* Card Art Size */}
          <div className="flex items-center justify-between rounded-xl border border-[#323437] bg-[#25272a] px-4 py-3">
            <div>
              <div className="font-display text-sm font-bold text-[#d1d0c5]">Card Art Size</div>
              <div className="font-mono-type text-[11px] text-[#646669]">
                Joker & Helper shelf size
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleCardsExpanded}
              className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono-type text-xs font-bold transition-colors ${
                cardsExpanded
                  ? 'border-[#e2b714]/60 bg-[#e2b714]/15 text-[#e2b714]'
                  : 'border-[#009dff]/60 bg-[#009dff]/15 text-[#009dff]'
              }`}
            >
              {cardsExpanded ? 'Large' : 'Compact'}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full cursor-pointer rounded-xl bg-[#e2b714] py-2.5 font-display text-sm font-bold text-[#1e2022] transition-colors hover:bg-[#f0c735]"
        >
          Done
        </button>
      </div>
    </div>
  );
}
