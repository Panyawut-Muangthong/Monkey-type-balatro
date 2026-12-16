import { createClient, type User } from '@supabase/supabase-js';
import type { DifficultyId } from '../types/game';

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://kbnqnrmldwktaxxqwovz.supabase.co';
const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_JyZAsgZRdqamW1mCeWpmsA_h2lgHZRB';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export interface LeaderboardEntry {
  id: string;
  user_id: string;
  display_name: string;
  avatar_url: string | null;
  difficulty: DifficultyId;
  score: number;
  wave: number;
  wpm: number;
  accuracy: number;
  best_streak: number;
  jokers_count: number;
  created_at: string;
}

export function getUserDisplayInfo(user: User): { name: string; avatarUrl: string | null } {
  const meta = user.user_metadata ?? {};
  const name =
    (typeof meta.display_name === 'string' && meta.display_name.trim()) ||
    (typeof meta.full_name === 'string' && meta.full_name) ||
    (typeof meta.user_name === 'string' && meta.user_name) ||
    (typeof meta.name === 'string' && meta.name) ||
    user.email?.split('@')[0] ||
    'Typist';
  const avatarUrl =
    (typeof meta.avatar_url === 'string' && meta.avatar_url) ||
    (typeof meta.picture === 'string' && meta.picture) ||
    null;

  return { name, avatarUrl };
}

export function getLinkedProviders(user: User): { google: boolean; github: boolean } {
  const identities = user.identities ?? [];
  return {
    google: identities.some((i) => i.provider === 'google'),
    github: identities.some((i) => i.provider === 'github'),
  };
}

export async function linkProviderIdentity(
  provider: 'google' | 'github',
): Promise<{ error: string | null }> {
  const redirectTo = `${window.location.origin}${window.location.pathname}`;
  const { error } = await supabase.auth.linkIdentity({
    provider,
    options: { redirectTo },
  });
  return { error: error ? error.message : null };
}

export async function updateDisplayName(
  user: User,
  newName: string,
): Promise<{ user: User | null; error: string | null }> {
  const trimmed = newName.trim().slice(0, 24);
  if (!trimmed) {
    return { user: null, error: 'Display name cannot be empty.' };
  }

  const { data, error } = await supabase.auth.updateUser({
    data: { display_name: trimmed },
  });

  if (error) {
    return { user: null, error: error.message };
  }

  // Also update existing leaderboard entries for this user
  const { error: lbError } = await supabase
    .from('leaderboard_runs')
    .update({ display_name: trimmed })
    .eq('user_id', user.id);

  if (lbError) {
    return {
      user: data.user ?? user,
      error: `Name saved on profile, but past Leaderboard rows failed to update: ${lbError.message}`,
    };
  }

  invalidateLeaderboardCache();
  return { user: data.user ?? user, error: null };
}

export async function signInWithOAuth(provider: 'google' | 'github'): Promise<{ error: string | null }> {
  const redirectTo = `${window.location.origin}${window.location.pathname}`;
  const { error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo },
  });
  return { error: error ? error.message : null };
}

export async function signOutUser(): Promise<void> {
  await supabase.auth.signOut();
}

const LEADERBOARD_CACHE_TTL_MS = 60_000;
const leaderboardCache: Partial<
  Record<DifficultyId, { entries: LeaderboardEntry[]; fetchedAt: number }>
> = {};

export function getCachedLeaderboard(difficulty: DifficultyId): LeaderboardEntry[] | null {
  const hit = leaderboardCache[difficulty];
  if (!hit) return null;
  if (Date.now() - hit.fetchedAt > LEADERBOARD_CACHE_TTL_MS) return null;
  return hit.entries;
}

export function invalidateLeaderboardCache(difficulty?: DifficultyId): void {
  if (difficulty) {
    delete leaderboardCache[difficulty];
  } else {
    delete leaderboardCache.easy;
    delete leaderboardCache.normal;
    delete leaderboardCache.hard;
  }
}

export async function submitLeaderboardRun(params: {
  user: User;
  difficulty: DifficultyId;
  score: number;
  wave: number;
  wpm: number;
  accuracy: number;
  bestStreak: number;
  jokersCount: number;
}): Promise<{ ok: boolean; error?: string }> {
  const { name, avatarUrl } = getUserDisplayInfo(params.user);
  const { error } = await supabase.from('leaderboard_runs').insert({
    user_id: params.user.id,
    display_name: name,
    avatar_url: avatarUrl,
    difficulty: params.difficulty,
    score: Math.max(0, Math.round(params.score)),
    wave: Math.max(1, Math.round(params.wave)),
    wpm: Math.min(350, Math.max(0, Math.round(params.wpm))),
    accuracy: Math.min(100, Math.max(0, Math.round(params.accuracy))),
    best_streak: Math.max(0, Math.round(params.bestStreak)),
    jokers_count: Math.min(5, Math.max(0, params.jokersCount)),
  });

  if (error) {
    return { ok: false, error: error.message };
  }
  invalidateLeaderboardCache(params.difficulty);
  return { ok: true };
}

export async function fetchLeaderboard(
  difficulty: DifficultyId,
  limit = 20,
): Promise<{ entries: LeaderboardEntry[]; error?: string }> {
  const { data, error } = await supabase
    .from('leaderboard_runs')
    .select('*')
    .eq('difficulty', difficulty)
    .order('score', { ascending: false })
    .order('wave', { ascending: false })
    .limit(limit);

  if (error) {
    return { entries: [], error: error.message };
  }
  const entries = (data ?? []) as LeaderboardEntry[];
  leaderboardCache[difficulty] = { entries, fetchedAt: Date.now() };
  return { entries };
}
