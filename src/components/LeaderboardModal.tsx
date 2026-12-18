import { useCallback, useEffect, useState } from 'react';
import { DIFFICULTY_LIST } from '../data/difficulties';
import {
  fetchLeaderboard,
  getCachedLeaderboard,
  type LeaderboardEntry,
} from '../lib/supabase';
import type { DifficultyId } from '../types/game';

interface LeaderboardModalProps {
  initialDifficulty?: DifficultyId;
  currentUserId?: string | null;
  onClose: () => void;
}

export function LeaderboardModal({
  initialDifficulty = 'normal',
  currentUserId,
  onClose,
}: LeaderboardModalProps) {
  const [difficulty, setDifficulty] = useState<DifficultyId>(initialDifficulty);
  const [entries, setEntries] = useState<LeaderboardEntry[]>(
    () => getCachedLeaderboard(initialDifficulty) ?? [],
  );
  const [loading, setLoading] = useState(() => getCachedLeaderboard(initialDifficulty) === null);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadRankings = useCallback(async (targetDiff: DifficultyId, force = false) => {
    const cached = force ? null : getCachedLeaderboard(targetDiff);
    if (cached) {
      setEntries(cached);
      setLoading(false);
      setRefreshing(true);
    } else {
      setLoading(true);
      setRefreshing(false);
    }
    setErrorMsg(null);

    const { entries: rows, error } = await fetchLeaderboard(targetDiff, 25);
    if (error) {
      if (!cached) {
        setErrorMsg(error);
        setEntries([]);
      }
    } else {
      setEntries(rows);
    }
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    void loadRankings(difficulty, false);
  }, [difficulty, loadRankings]);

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm overflow-y-auto">
      <div className="animate-modal-in my-auto w-full max-w-4xl rounded-2xl border border-[#323437] bg-[#1e2022] p-6 shadow-2xl">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#323437] pb-4">
          <div>
            <span className="rounded-full bg-[#e2b714]/15 px-3 py-0.5 font-mono-type text-xs font-bold uppercase tracking-widest text-[#e2b714]">
              Global Rankings
            </span>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-[#d1d0c5]">
              🏆 Leaderboard
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={refreshing || loading}
              onClick={() => void loadRankings(difficulty, true)}
              className="cursor-pointer rounded-lg border border-[#323437] bg-[#25272a] px-3 py-1 font-mono-type text-xs text-[#d1d0c5] hover:border-[#009dff]/60 hover:text-[#009dff] disabled:opacity-50"
            >
              {refreshing ? '↻ Syncing...' : '↻ Refresh'}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-[#323437] bg-[#25272a] px-3 py-1 font-mono-type text-xs text-[#646669] hover:text-[#d1d0c5]"
            >
              ✕ [Esc]
            </button>
          </div>
        </div>

        {/* Difficulty Tabs */}
        <div className="mt-4 flex gap-2">
          {DIFFICULTY_LIST.map((diff) => {
            const active = difficulty === diff.id;
            return (
              <button
                key={diff.id}
                type="button"
                onClick={() => setDifficulty(diff.id)}
                className={`cursor-pointer rounded-xl border px-4 py-2 font-display text-xs font-bold transition-all ${
                  active
                    ? 'border-[#e2b714] bg-[#e2b714]/15 text-[#e2b714]'
                    : 'border-[#323437] bg-[#25272a] text-[#646669] hover:text-[#d1d0c5]'
                }`}
              >
                {diff.icon} {diff.name}
              </button>
            );
          })}
        </div>

        {/* Table */}
        <div className="mt-4 max-h-[24rem] overflow-x-auto overflow-y-auto rounded-xl border border-[#323437] bg-[#25272a]/50">
          {loading ? (
            <div className="py-12 text-center font-mono-type text-xs text-[#646669]">
              Loading rankings...
            </div>
          ) : errorMsg ? (
            <div className="p-6 text-center">
              <p className="font-mono-type text-xs text-[#ca4754]">{errorMsg}</p>
              <p className="mt-2 font-mono-type text-[11px] text-[#646669]">
                Make sure you ran `supabase/schema.sql` in Supabase SQL Editor.
              </p>
            </div>
          ) : entries.length === 0 ? (
            <div className="py-12 text-center font-mono-type text-xs text-[#646669]">
              No runs recorded for {difficulty.toUpperCase()} yet. Be the first!
            </div>
          ) : (
            <table className="w-full text-left font-mono-type text-xs">
              <thead className="border-b border-[#323437] bg-[#1e2022]/80 text-[10px] uppercase tracking-wider text-[#646669]">
                <tr>
                  <th className="px-4 py-2.5">Rank</th>
                  <th className="px-4 py-2.5">Player</th>
                  <th className="px-4 py-2.5 text-right">Wave</th>
                  <th className="px-4 py-2.5 text-right">WPM</th>
                  <th className="px-4 py-2.5 text-right">Acc</th>
                  <th className="px-4 py-2.5 text-right">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#323437]/60">
                {entries.map((entry, idx) => {
                  const isMe = currentUserId && entry.user_id === currentUserId;
                  const rankBadge =
                    idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
                  return (
                    <tr
                      key={entry.id}
                      className={isMe ? 'bg-[#e2b714]/10 text-[#d1d0c5]' : 'text-[#d1d0c5]/85'}
                    >
                      <td className="px-4 py-2.5 font-bold">{rankBadge}</td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          {entry.avatar_url ? (
                            <img
                              src={entry.avatar_url}
                              alt={entry.display_name}
                              className="h-6 w-6 rounded-full border border-[#323437] object-cover"
                            />
                          ) : (
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#323437] text-[10px] font-bold">
                              {entry.display_name[0]?.toUpperCase() ?? 'T'}
                            </span>
                          )}
                          <span className={`font-display font-bold ${isMe ? 'text-[#e2b714]' : ''}`}>
                            {entry.display_name}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-right">W{entry.wave}</td>
                      <td className="px-4 py-2.5 text-right text-[#009dff]">{entry.wpm}</td>
                      <td className="px-4 py-2.5 text-right">{entry.accuracy}%</td>
                      <td className="px-4 py-2.5 text-right font-bold text-[#e2b714]">
                        {entry.score.toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
