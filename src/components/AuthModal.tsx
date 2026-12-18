import { useEffect, useState } from 'react';
import { signInWithOAuth } from '../lib/supabase';
import { GitHubIcon, GoogleIcon } from './ProviderIcons';

interface AuthModalProps {
  onClose: () => void;
}

export function AuthModal({ onClose }: AuthModalProps) {
  const [loadingProvider, setLoadingProvider] = useState<'google' | 'github' | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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

  const handleOAuth = async (provider: 'google' | 'github') => {
    setLoadingProvider(provider);
    setErrorMsg(null);
    const { error } = await signInWithOAuth(provider);
    if (error) {
      setErrorMsg(error);
      setLoadingProvider(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-modal-in w-full max-w-sm rounded-2xl border border-[#323437] bg-[#1e2022] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="rounded-full bg-[#e2b714]/15 px-2.5 py-0.5 font-mono-type text-[10px] font-bold uppercase tracking-widest text-[#e2b714]">
              Account
            </span>
            <h2 className="mt-1.5 font-display text-xl font-bold text-[#d1d0c5]">
              Sign In to Typolatro
            </h2>
            <p className="mt-1 text-xs text-[#646669]">
              Save your high scores to the global Leaderboard.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-[#323437] bg-[#25272a] px-2.5 py-1 font-mono-type text-xs text-[#646669] hover:text-[#d1d0c5]"
          >
            ✕
          </button>
        </div>

        <div className="mt-5 space-y-3">
          <button
            type="button"
            disabled={loadingProvider !== null}
            onClick={() => handleOAuth('google')}
            className="flex w-full cursor-pointer items-center justify-center gap-3 rounded-xl border border-[#323437] bg-[#25272a] px-4 py-3 font-display text-sm font-bold text-[#d1d0c5] transition-all hover:border-[#009dff]/70 hover:bg-[#2c2e31] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <GoogleIcon className="h-5 w-5" />
            <span>
              {loadingProvider === 'google' ? 'Redirecting to Google...' : 'Continue with Google'}
            </span>
          </button>

          <button
            type="button"
            disabled={loadingProvider !== null}
            onClick={() => handleOAuth('github')}
            className="flex w-full cursor-pointer items-center justify-center gap-3 rounded-xl border border-[#323437] bg-[#25272a] px-4 py-3 font-display text-sm font-bold text-[#d1d0c5] transition-all hover:border-[#e2b714]/70 hover:bg-[#2c2e31] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <GitHubIcon className="h-5 w-5" />
            <span>
              {loadingProvider === 'github' ? 'Redirecting to GitHub...' : 'Continue with GitHub'}
            </span>
          </button>
        </div>

        {errorMsg && (
          <div className="mt-4 rounded-lg border border-[#ca4754]/50 bg-[#ca4754]/10 p-2.5 font-mono-type text-[11px] text-[#ca4754]">
            {errorMsg}
          </div>
        )}
      </div>
    </div>
  );
}
