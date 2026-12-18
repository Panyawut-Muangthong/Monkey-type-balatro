import type { User } from '@supabase/supabase-js';
import { useEffect, useState, type FormEvent } from 'react';
import {
  getLinkedProviders,
  getUserDisplayInfo,
  linkProviderIdentity,
  signOutUser,
  updateDisplayName,
} from '../lib/supabase';
import { GitHubIcon, GoogleIcon } from './ProviderIcons';

interface ProfileModalProps {
  user: User;
  onUserUpdated: (user: User) => void;
  onClose: () => void;
}

export function ProfileModal({ user, onUserUpdated, onClose }: ProfileModalProps) {
  const { name: initialName, avatarUrl } = getUserDisplayInfo(user);
  const linked = getLinkedProviders(user);

  const [displayName, setDisplayName] = useState(initialName);
  const [savingName, setSavingName] = useState(false);
  const [linkingProvider, setLinkingProvider] = useState<'google' | 'github' | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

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

  const handleSaveName = async (e: FormEvent) => {
    e.preventDefault();
    setSavingName(true);
    setStatusMsg(null);
    const { user: updated, error } = await updateDisplayName(user, displayName);
    setSavingName(false);
    if (updated) {
      onUserUpdated(updated);
    }
    if (error) {
      setStatusMsg({ kind: 'err', text: error });
    } else if (updated) {
      setStatusMsg({ kind: 'ok', text: 'Display name updated!' });
    }
  };

  const handleLink = async (provider: 'google' | 'github') => {
    setLinkingProvider(provider);
    setStatusMsg(null);
    const { error } = await linkProviderIdentity(provider);
    if (error) {
      setStatusMsg({ kind: 'err', text: error });
      setLinkingProvider(null);
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-modal-in w-full max-w-md rounded-2xl border border-[#323437] bg-[#1e2022] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-[#323437] pb-4">
          <div className="flex items-center gap-3">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={initialName}
                className="h-11 w-11 rounded-full border border-[#e2b714]/50 object-cover"
              />
            ) : (
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#e2b714]/50 bg-[#e2b714]/15 font-display text-lg font-bold text-[#e2b714]">
                {initialName[0]?.toUpperCase() ?? 'T'}
              </div>
            )}
            <div>
              <span className="rounded-full bg-[#e2b714]/15 px-2 py-0.5 font-mono-type text-[10px] font-bold uppercase tracking-widest text-[#e2b714]">
                Player Profile
              </span>
              <h2 className="mt-1 font-display text-lg font-bold text-[#d1d0c5]">{initialName}</h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-[#323437] bg-[#25272a] px-2.5 py-1 font-mono-type text-xs text-[#646669] hover:text-[#d1d0c5]"
          >
            ✕
          </button>
        </div>

        {/* Display Name Form */}
        <form onSubmit={handleSaveName} className="mt-4 space-y-2">
          <label
            htmlFor="display-name-input"
            className="block font-display text-xs font-semibold uppercase tracking-wider text-[#646669]"
          >
            Leaderboard Display Name
          </label>
          <div className="flex gap-2">
            <input
              id="display-name-input"
              type="text"
              maxLength={24}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Your name on Leaderboard"
              className="min-w-0 flex-1 rounded-xl border border-[#323437] bg-[#25272a] px-3.5 py-2 font-mono-type text-sm text-[#d1d0c5] outline-none focus:border-[#e2b714]"
            />
            <button
              type="submit"
              disabled={savingName || !displayName.trim()}
              className="cursor-pointer rounded-xl bg-[#e2b714] px-4 py-2 font-display text-xs font-bold text-[#1e2022] transition-colors hover:bg-[#f0c735] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {savingName ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>

        {/* Connected Accounts (Google & GitHub Linking) */}
        <div className="mt-5 space-y-2.5">
          <div className="font-display text-xs font-semibold uppercase tracking-wider text-[#646669]">
            Linked Accounts
          </div>

          <div className="flex items-center justify-between rounded-xl border border-[#323437] bg-[#25272a] px-3.5 py-2.5">
            <div className="flex items-center gap-2.5">
              <GoogleIcon className="h-4 w-4" />
              <span className="font-display text-sm font-bold text-[#d1d0c5]">Google</span>
            </div>
            {linked.google ? (
              <span className="rounded-md bg-[#34d399]/15 px-2.5 py-1 font-mono-type text-[11px] font-bold text-[#34d399]">
                ✓ Connected
              </span>
            ) : (
              <button
                type="button"
                disabled={linkingProvider !== null}
                onClick={() => handleLink('google')}
                className="cursor-pointer rounded-lg border border-[#009dff]/50 bg-[#009dff]/15 px-3 py-1 font-mono-type text-[11px] font-bold text-[#009dff] hover:bg-[#009dff]/25 disabled:opacity-50"
              >
                {linkingProvider === 'google' ? 'Linking...' : '+ Link Google'}
              </button>
            )}
          </div>

          <div className="flex items-center justify-between rounded-xl border border-[#323437] bg-[#25272a] px-3.5 py-2.5">
            <div className="flex items-center gap-2.5">
              <GitHubIcon className="h-4 w-4 text-[#d1d0c5]" />
              <span className="font-display text-sm font-bold text-[#d1d0c5]">GitHub</span>
            </div>
            {linked.github ? (
              <span className="rounded-md bg-[#34d399]/15 px-2.5 py-1 font-mono-type text-[11px] font-bold text-[#34d399]">
                ✓ Connected
              </span>
            ) : (
              <button
                type="button"
                disabled={linkingProvider !== null}
                onClick={() => handleLink('github')}
                className="cursor-pointer rounded-lg border border-[#e2b714]/50 bg-[#e2b714]/15 px-3 py-1 font-mono-type text-[11px] font-bold text-[#e2b714] hover:bg-[#e2b714]/25 disabled:opacity-50"
              >
                {linkingProvider === 'github' ? 'Linking...' : '+ Link GitHub'}
              </button>
            )}
          </div>
        </div>

        {statusMsg && (
          <div
            className={`mt-4 rounded-lg border p-2.5 font-mono-type text-[11px] ${
              statusMsg.kind === 'ok'
                ? 'border-[#34d399]/40 bg-[#34d399]/10 text-[#34d399]'
                : 'border-[#ca4754]/50 bg-[#ca4754]/10 text-[#ca4754]'
            }`}
          >
            {statusMsg.text}
          </div>
        )}

        <div className="mt-5 flex items-center justify-between border-t border-[#323437] pt-4">
          <button
            type="button"
            onClick={handleSignOut}
            className="cursor-pointer rounded-xl border border-[#ca4754]/40 bg-[#ca4754]/10 px-4 py-2 font-mono-type text-xs font-bold text-[#ca4754] transition-colors hover:bg-[#ca4754]/20"
          >
            Sign Out
          </button>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-[#323437] bg-[#25272a] px-4 py-2 font-display text-xs font-bold text-[#d1d0c5] hover:border-[#646669]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
