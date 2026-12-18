import type { User } from '@supabase/supabase-js';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { DifficultyModal } from './components/DifficultyModal';
import { GameOverModal } from './components/GameOverModal';
import { HelperRow } from './components/HelperRow';
import { JokerRow } from './components/JokerRow';
import { LeaderboardModal } from './components/LeaderboardModal';
import { MainMenu } from './components/MainMenu';
import { ProfileModal } from './components/ProfileModal';
import { ReactiveBackground, type ReactiveBackgroundHandle } from './components/ReactiveBackground';
import { ScoreHud } from './components/ScoreHud';
import { SettingsModal } from './components/SettingsModal';
import { ShopModal } from './components/ShopModal';
import { TutorialModal } from './components/TutorialModal';
import { TypingArena } from './components/TypingArena';
import { DIFFICULTIES } from './data/difficulties';
import {
  BOSS_MODIFIERS,
  evaluateWordScore,
  generateShopInventory,
  getJokerSellValue,
} from './data/jokers';
import { generateShortWordQueue, generateWordQueue } from './data/words';
import {
  getUserDisplayInfo,
  submitLeaderboardRun,
  supabase,
} from './lib/supabase';
import type {
  BossModifier,
  DifficultyConfig,
  DifficultyId,
  FloatingPopup,
  GamePhase,
  HelperDef,
  JokerDef,
  RunStats,
  ShopItem,
  WordScoreBreakdown,
} from './types/game';
import { bgmEngine } from './utils/bgm';
import {
  playCardPick,
  playGameOver,
  playKeyClick,
  playWaveClear,
  playWordComplete,
  setMuted as setSoundMuted,
} from './utils/sound';

const MAX_JOKERS = 5;
const MAX_HELPERS = 3;
const REROLL_COST = 4;
const SAVE_KEY = 'typolatro_save_v1';
const OAUTH_GAMEOVER_RESTORE_KEY = 'typolatro_restore_gameover_v1';

interface SavedGameState {
  phase: GamePhase;
  wordQueue: string[];
  currentWordIndex: number;
  typedText: string;
  runStats: RunStats;
  ownedJokers: JokerDef[];
  ownedHelpers: HelperDef[];
  shopItems: ShopItem[];
  isScoreSurgeActive: boolean;
  activeBoss: BossModifier | null;
  activePlayMs: number;
  muted: boolean;
  bgmEnabled: boolean;
  crtEnabled: boolean;
}

function loadSavedState(): SavedGameState | null {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedGameState>;
    if (
      !parsed ||
      !parsed.runStats ||
      !Array.isArray(parsed.wordQueue) ||
      parsed.wordQueue.length === 0
    ) {
      return null;
    }
    return parsed as SavedGameState;
  } catch {
    return null;
  }
}

function createInitialStats(difficulty: DifficultyId = 'normal'): RunStats {
  const diff = DIFFICULTIES[difficulty];
  return {
    score: 0,
    difficulty,
    wCoins: 0,
    lastWaveReward: 0,
    wave: 1,
    waveTarget: diff.wave1Target,
    waveProgress: 0,
    timeLeft: diff.initialTime,
    maxTime: diff.initialTime,
    wpm: 0,
    rawWpm: 0,
    accuracy: 100,
    streak: 0,
    bestStreak: 0,
    wordsCompleted: 0,
    totalChars: 0,
    correctChars: 0,
    mistakes: 0,
    baseChips: 15,
    baseMult: 2,
    safetyNetUsed: false,
  };
}

function getBossForWave(wave: number, bossIntervalWaves: number): BossModifier | null {
  if (wave % bossIntervalWaves !== 0) return null;
  const idx = Math.floor(wave / bossIntervalWaves - 1) % BOSS_MODIFIERS.length;
  return BOSS_MODIFIERS[idx];
}

function computeWaveTarget(
  wave: number,
  boss: BossModifier | null,
  diff: DifficultyConfig,
): number {
  const base = Math.round(diff.wave1Target * Math.pow(diff.waveTargetGrowth, wave - 1));
  return boss?.id === 'the-taxman' ? Math.round(base * 1.3) : base;
}

export function App() {
  const [initialSave] = useState<SavedGameState | null>(() => loadSavedState());
  const [restoredFromOAuth] = useState<boolean>(() => {
    try {
      const flag = window.localStorage.getItem(OAUTH_GAMEOVER_RESTORE_KEY);
      if (flag === '1') {
        window.localStorage.removeItem(OAUTH_GAMEOVER_RESTORE_KEY);
        return true;
      }
    } catch {
      // Ignore storage errors
    }
    return false;
  });

  const [phase, setPhase] = useState<GamePhase>(() =>
    restoredFromOAuth && initialSave?.phase === 'gameover' ? 'gameover' : 'menu',
  );
  const [showTutorial, setShowTutorial] = useState(false);
  const [showDifficultyModal, setShowDifficultyModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showLeaderboardModal, setShowLeaderboardModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'submitting' | 'saved' | 'error'>('idle');
  const [savedPreview, setSavedPreview] = useState<SavedGameState | null>(() => initialSave);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [wordQueue, setWordQueue] = useState<string[]>(() =>
    initialSave?.wordQueue?.length ? initialSave.wordQueue : generateWordQueue(45, false),
  );
  const [currentWordIndex, setCurrentWordIndex] = useState<number>(
    () => initialSave?.currentWordIndex ?? 0,
  );
  const [typedText, setTypedText] = useState<string>(() => initialSave?.typedText ?? '');
  const [runStats, setRunStats] = useState<RunStats>(() =>
    initialSave?.runStats
      ? { ...initialSave.runStats, difficulty: initialSave.runStats.difficulty ?? 'normal' }
      : createInitialStats('normal'),
  );
  const [ownedJokers, setOwnedJokers] = useState<JokerDef[]>(
    () => initialSave?.ownedJokers ?? [],
  );
  const [ownedHelpers, setOwnedHelpers] = useState<HelperDef[]>(
    () => initialSave?.ownedHelpers ?? [],
  );
  const [shopItems, setShopItems] = useState<ShopItem[]>(() => initialSave?.shopItems ?? []);
  const [shopRerollCount, setShopRerollCount] = useState(0);
  const [isScoreSurgeActive, setIsScoreSurgeActive] = useState<boolean>(
    () => initialSave?.isScoreSurgeActive ?? false,
  );
  const [goldRushRemaining, setGoldRushRemaining] = useState<number>(0);
  const [activeBoss, setActiveBoss] = useState<BossModifier | null>(
    () => initialSave?.activeBoss ?? null,
  );
  const [triggeredJokerIds, setTriggeredJokerIds] = useState<string[]>([]);
  const [floatingPopups, setFloatingPopups] = useState<FloatingPopup[]>([]);
  const [lastBreakdown, setLastBreakdown] = useState<WordScoreBreakdown | null>(null);
  const [hasErrorShake, setHasErrorShake] = useState(false);
  const [muted, setMuted] = useState<boolean>(() => initialSave?.muted ?? false);
  const [bgmEnabled, setBgmEnabled] = useState<boolean>(() => initialSave?.bgmEnabled ?? true);
  const [crtEnabled, setCrtEnabled] = useState<boolean>(() => initialSave?.crtEnabled ?? true);
  const [cardsExpanded, setCardsExpanded] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true,
  );

  // Refs for timing and per-word state without stale closures
  const bgRef = useRef<ReactiveBackgroundHandle | null>(null);
  const wordStartTimeRef = useRef<number | null>(null);
  const wordHadMistakeRef = useRef(false);
  const previousWordRef = useRef<string | undefined>(undefined);
  const isFirstWordOfWaveRef = useRef(true);
  const activePlayMsRef = useRef(initialSave?.activePlayMs ?? 0);
  const popupCounterRef = useRef(0);
  const triggerTimeoutRef = useRef<number | null>(null);
  const shakeTimeoutRef = useRef<number | null>(null);
  const gameOverPlayedRef = useRef(restoredFromOAuth && initialSave?.phase === 'gameover');
  const scoreSubmittedRef = useRef(false);

  const effectivePhase: GamePhase =
    phase === 'playing' && runStats.timeLeft <= 0 ? 'gameover' : phase;

  // Tension 0..1 ramps up sharply when timeLeft drops below 12s
  const tension =
    effectivePhase === 'playing'
      ? Math.min(1, Math.max(0, (12 - runStats.timeLeft) / 10.5))
      : 0;

  const spawnPopup = useCallback((text: string, color: FloatingPopup['color']) => {
    popupCounterRef.current += 1;
    const id = `popup-${popupCounterRef.current}-${Date.now()}`;
    const xOffset = 42 + ((popupCounterRef.current * 13) % 17);
    const yOffset = ((popupCounterRef.current % 3) - 1) * 10;

    setFloatingPopups((prev) => [...prev.slice(-6), { id, text, color, x: xOffset, y: yOffset }]);
    window.setTimeout(() => {
      setFloatingPopups((prev) => prev.filter((p) => p.id !== id));
    }, 880);
  }, []);

  const triggerJokersBounce = useCallback((ids: string[]) => {
    if (ids.length === 0) return;
    setTriggeredJokerIds(ids);
    if (triggerTimeoutRef.current !== null) {
      window.clearTimeout(triggerTimeoutRef.current);
    }
    triggerTimeoutRef.current = window.setTimeout(() => {
      setTriggeredJokerIds([]);
      triggerTimeoutRef.current = null;
    }, 450);
  }, []);

  const triggerErrorShake = useCallback(() => {
    setHasErrorShake(true);
    if (shakeTimeoutRef.current !== null) {
      window.clearTimeout(shakeTimeoutRef.current);
    }
    shakeTimeoutRef.current = window.setTimeout(() => {
      setHasErrorShake(false);
      shakeTimeoutRef.current = null;
    }, 260);
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      setSoundMuted(next);
      bgmEngine.setMuted(next || !bgmEnabled);
      return next;
    });
  }, [bgmEnabled]);

  const handleToggleBgm = useCallback(() => {
    setBgmEnabled((prev) => {
      const next = !prev;
      bgmEngine.setMuted(muted || !next);
      return next;
    });
  }, [muted]);

  const currentDiff = DIFFICULTIES[runStats.difficulty ?? 'normal'];

  const startNewRun = useCallback((difficulty: DifficultyId) => {
    bgmEngine.stop();
    try {
      window.localStorage.removeItem(SAVE_KEY);
    } catch {
      // Ignore storage errors
    }
    setPhase('idle');
    setIsPaused(false);
    setWordQueue(generateWordQueue(45, false));
    setCurrentWordIndex(0);
    setTypedText('');
    setRunStats(createInitialStats(difficulty));
    setOwnedJokers([]);
    setOwnedHelpers([]);
    setShopItems([]);
    setIsScoreSurgeActive(false);
    setGoldRushRemaining(0);
    setActiveBoss(null);
    setTriggeredJokerIds([]);
    setFloatingPopups([]);
    setLastBreakdown(null);
    setHasErrorShake(false);
    wordStartTimeRef.current = null;
    wordHadMistakeRef.current = false;
    previousWordRef.current = undefined;
    isFirstWordOfWaveRef.current = true;
    activePlayMsRef.current = 0;
    gameOverPlayedRef.current = false;
    scoreSubmittedRef.current = false;
    setSavedPreview(null);
    setShowTutorial(false);
    setShowDifficultyModal(false);
    setSubmitStatus('idle');
  }, []);

  const handleRestart = useCallback(() => {
    startNewRun(runStats.difficulty ?? 'normal');
  }, [startNewRun, runStats.difficulty]);

  const handleContinueGame = useCallback(() => {
    const save = loadSavedState();
    if (!save || !save.runStats || save.runStats.timeLeft <= 0) return;

    bgmEngine.stop();
    setWordQueue(save.wordQueue.length ? save.wordQueue : generateWordQueue(45, false));
    setCurrentWordIndex(save.currentWordIndex ?? 0);
    setTypedText(save.typedText ?? '');
    setRunStats({ ...save.runStats, difficulty: save.runStats.difficulty ?? 'normal' });
    setOwnedJokers(save.ownedJokers ?? []);
    setOwnedHelpers(save.ownedHelpers ?? []);
    setShopItems(save.shopItems ?? []);
    setIsScoreSurgeActive(save.isScoreSurgeActive ?? false);
    setActiveBoss(save.activeBoss ?? null);
    activePlayMsRef.current = save.activePlayMs ?? 0;
    gameOverPlayedRef.current = false;
    scoreSubmittedRef.current = false;
    setTriggeredJokerIds([]);
    setFloatingPopups([]);
    setLastBreakdown(null);
    setHasErrorShake(false);

    const targetPhase = save.phase === 'menu' || save.phase === 'gameover' ? 'idle' : save.phase;
    setIsPaused(targetPhase === 'playing');
    setPhase(targetPhase);
  }, []);

  const handleReturnToMenu = useCallback(() => {
    bgmEngine.stop();
    if (effectivePhase !== 'menu' && effectivePhase !== 'gameover') {
      setSavedPreview(loadSavedState());
    }
    setIsPaused(false);
    setPhase('menu');
  }, [effectivePhase]);

  const handleOpenAuth = useCallback(() => {
    if (effectivePhase === 'gameover' && latestSaveRef.current) {
      try {
        window.localStorage.setItem(SAVE_KEY, JSON.stringify(latestSaveRef.current));
        window.localStorage.setItem(OAUTH_GAMEOVER_RESTORE_KEY, '1');
      } catch {
        // Ignore storage errors
      }
    }
    setShowAuthModal(true);
  }, [effectivePhase]);

  // Sync initial mute preferences on mount
  useEffect(() => {
    setSoundMuted(muted);
    bgmEngine.setMuted(muted || !bgmEnabled);
  }, [muted, bgmEnabled]);

  // Keep latest snapshot in a ref for beforeunload & periodic saves
  const latestSaveRef = useRef<SavedGameState | null>(null);
  useEffect(() => {
    latestSaveRef.current = {
      phase: effectivePhase,
      wordQueue,
      currentWordIndex,
      typedText,
      runStats,
      ownedJokers,
      ownedHelpers,
      shopItems,
      isScoreSurgeActive,
      activeBoss,
      activePlayMs: activePlayMsRef.current,
      muted,
      bgmEnabled,
      crtEnabled,
    };
  }, [
    effectivePhase,
    showTutorial,
    showDifficultyModal,
    showAuthModal,
    showProfileModal,
    showLeaderboardModal,
    showSettingsModal,
    isPaused,
    currentDiff,
    wordQueue,
    currentWordIndex,
    typedText,
    runStats,
    ownedJokers,
    ownedHelpers,
    shopItems,
    isScoreSurgeActive,
    activeBoss,
    muted,
    bgmEnabled,
    crtEnabled,
  ]);

  // Persist discrete state transitions & preferences immediately (skip overwriting save while on menu)
  useEffect(() => {
    if (effectivePhase === 'menu' || !latestSaveRef.current) return;
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(latestSaveRef.current));
    } catch {
      // Ignore quota/storage errors
    }
  }, [
    effectivePhase,
    currentWordIndex,
    runStats.wave,
    runStats.wCoins,
    runStats.wordsCompleted,
    ownedJokers,
    ownedHelpers,
    shopItems,
    isScoreSurgeActive,
    activeBoss,
    muted,
    bgmEnabled,
    crtEnabled,
  ]);

  // Save exact timeLeft on page reload/close and every 1s during active play
  useEffect(() => {
    const flushSave = () => {
      if (effectivePhase === 'menu' || !latestSaveRef.current) return;
      try {
        window.localStorage.setItem(SAVE_KEY, JSON.stringify(latestSaveRef.current));
      } catch {
        // Ignore storage errors
      }
    };

    window.addEventListener('beforeunload', flushSave);
    const id = effectivePhase === 'playing' ? window.setInterval(flushSave, 1000) : null;

    return () => {
      window.removeEventListener('beforeunload', flushSave);
      if (id !== null) window.clearInterval(id);
    };
  }, [effectivePhase]);

  // Smooth 50ms timer loop using performance.now() delta
  useEffect(() => {
    if (effectivePhase !== 'playing' || isPaused) return;

    let lastTick = performance.now();
    const intervalId = window.setInterval(() => {
      const now = performance.now();
      const deltaMs = now - lastTick;
      lastTick = now;

      activePlayMsRef.current += deltaMs;
      const bossDrainMultiplier = activeBoss?.id === 'the-rush' ? 1.35 : 1;

      setRunStats((prev) => {
        const waveDrainScale = Math.min(2.2, 1 + (prev.wave - 1) * 0.08);
        const deltaSec =
          (deltaMs / 1000) * bossDrainMultiplier * waveDrainScale * currentDiff.drainMultiplier;
        const nextTime = Math.max(0, prev.timeLeft - deltaSec);
        const minutes = Math.max(0.05, activePlayMsRef.current / 60000);
        const wpm = prev.correctChars > 0 ? (prev.correctChars / 5) / minutes : 0;
        const rawWpm = prev.totalChars > 0 ? (prev.totalChars / 5) / minutes : 0;

        return {
          ...prev,
          timeLeft: nextTime,
          wpm,
          rawWpm,
        };
      });
    }, 50);

    return () => window.clearInterval(intervalId);
  }, [effectivePhase, isPaused, activeBoss, currentDiff.drainMultiplier]);

  // Subscribe to Supabase Auth session
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  // Play Game Over sound once & auto-submit score if logged in
  useEffect(() => {
    if (effectivePhase !== 'gameover') return;

    if (!gameOverPlayedRef.current) {
      gameOverPlayedRef.current = true;
      bgmEngine.stop();
      playGameOver();
    }

    if (user && runStats.score > 0 && !scoreSubmittedRef.current) {
      scoreSubmittedRef.current = true;
      setSubmitStatus('submitting');
      void submitLeaderboardRun({
        user,
        difficulty: runStats.difficulty ?? 'normal',
        score: runStats.score,
        wave: runStats.wave,
        wpm: runStats.wpm,
        accuracy: runStats.accuracy,
        bestStreak: runStats.bestStreak,
        jokersCount: ownedJokers.length,
      }).then((res) => {
        setSubmitStatus(res.ok ? 'saved' : 'error');
      });
    }
  }, [
    effectivePhase,
    user,
    runStats.difficulty,
    runStats.score,
    runStats.wave,
    runStats.wpm,
    runStats.accuracy,
    runStats.bestStreak,
    ownedJokers.length,
  ]);

  // Keep dynamic EDM BGM synced with game phase, pause state, tension, streak & boss
  useEffect(() => {
    if (effectivePhase === 'playing' && !isPaused) {
      bgmEngine.setPaused(false);
      bgmEngine.updateState({
        tension,
        streak: runStats.streak,
        isBoss: activeBoss !== null,
      });
    } else if (effectivePhase === 'shop' || isPaused) {
      bgmEngine.setPaused(true);
    }
  }, [effectivePhase, isPaused, tension, runStats.streak, activeBoss]);

  const currentRerollCost = REROLL_COST + shopRerollCount * 2;

  const enterShop = useCallback(
    (wave: number, timeLeft: number, ownedJokerIds: string[]) => {
      playWaveClear();
      const reward =
        8 + Math.min(10, wave) + Math.min(3, Math.floor(timeLeft / 15)) + currentDiff.bonusWPerWave;
      setRunStats((prev) => ({
        ...prev,
        wCoins: prev.wCoins + reward,
        lastWaveReward: reward,
      }));
      setShopRerollCount(0);
      setShopItems(generateShopInventory(ownedJokerIds, MAX_JOKERS, wave));
      setPhase('shop');
    },
    [currentDiff.bonusWPerWave],
  );

  const handleBuyShopItem = useCallback(
    (uid: string) => {
      if (phase !== 'shop') return;
      const item = shopItems.find((i) => i.uid === uid);
      if (!item || item.sold || runStats.wCoins < item.cost) return;

      if (item.type === 'joker' && ownedJokers.length >= MAX_JOKERS) return;
      if (item.type === 'helper' && ownedHelpers.length >= MAX_HELPERS) return;

      playCardPick();

      setRunStats((prev) => {
        let nextBaseChips = prev.baseChips;
        let nextBaseMult = prev.baseMult;
        let nextTimeLeft = prev.timeLeft;

        if (item.type === 'upgrade') {
          if (item.upgrade.kind === 'chips') nextBaseChips += item.upgrade.value;
          if (item.upgrade.kind === 'mult') nextBaseMult += item.upgrade.value;
          if (item.upgrade.kind === 'time') {
            nextTimeLeft = Math.min(currentDiff.maxTimeCap, prev.timeLeft + item.upgrade.value);
          }
        }

        return {
          ...prev,
          wCoins: prev.wCoins - item.cost,
          baseChips: nextBaseChips,
          baseMult: nextBaseMult,
          timeLeft: nextTimeLeft,
          maxTime: Math.max(prev.maxTime, nextTimeLeft),
        };
      });

      if (item.type === 'joker') {
        setOwnedJokers((prev) => {
          if (prev.length >= MAX_JOKERS || prev.some((j) => j.id === item.joker.id)) return prev;
          return [...prev, item.joker];
        });
      } else if (item.type === 'helper') {
        setOwnedHelpers((prev) => {
          if (prev.length >= MAX_HELPERS) return prev;
          return [...prev, item.helper];
        });
      }

      setShopItems((prev) => prev.map((i) => (i.uid === uid ? { ...i, sold: true } : i)));
    },
    [phase, shopItems, runStats.wCoins, ownedJokers.length, ownedHelpers.length, currentDiff.maxTimeCap],
  );

  const handleSellJoker = useCallback(
    (jokerId: string) => {
      if (phase !== 'shop') return;
      const joker = ownedJokers.find((j) => j.id === jokerId);
      if (!joker) return;

      playCardPick();
      const sellValue = getJokerSellValue(joker.rarity);
      setOwnedJokers((prev) => prev.filter((j) => j.id !== jokerId));
      setRunStats((prev) => ({
        ...prev,
        wCoins: prev.wCoins + sellValue,
      }));
    },
    [phase, ownedJokers],
  );

  const handleRerollShop = useCallback(() => {
    if (phase !== 'shop' || runStats.wCoins < currentRerollCost) return;
    playCardPick();
    setRunStats((prev) => ({
      ...prev,
      wCoins: prev.wCoins - currentRerollCost,
    }));
    setShopRerollCount((prev) => prev + 1);
    setShopItems(
      generateShopInventory(
        ownedJokers.map((j) => j.id),
        MAX_JOKERS,
        runStats.wave,
      ),
    );
  }, [phase, runStats.wCoins, runStats.wave, currentRerollCost, ownedJokers]);

  const handleContinueFromShop = useCallback(() => {
    if (phase !== 'shop') return;
    playCardPick();

    const nextWave = runStats.wave + 1;
    const nextBoss = getBossForWave(nextWave, currentDiff.bossIntervalWaves);
    const nextTarget = computeWaveTarget(nextWave, nextBoss, currentDiff);

    setRunStats((prev) => {
      const nextTimeLeft = Math.min(
        currentDiff.maxTimeCap,
        prev.timeLeft + currentDiff.waveClearTimeBonus,
      );
      const nextMaxTime = Math.max(prev.maxTime, nextTimeLeft);
      return {
        ...prev,
        wave: nextWave,
        waveTarget: nextTarget,
        waveProgress: 0,
        timeLeft: nextTimeLeft,
        maxTime: nextMaxTime,
        safetyNetUsed: false,
      };
    });

    if (nextBoss?.id === 'the-marathon') {
      setWordQueue((prev) => [
        ...prev.slice(0, currentWordIndex + 1),
        ...generateWordQueue(40, true),
      ]);
    }

    setActiveBoss(nextBoss);
    setShopItems([]);
    setTypedText('');
    wordStartTimeRef.current = null;
    wordHadMistakeRef.current = false;
    isFirstWordOfWaveRef.current = true;
    setIsPaused(true);
    setPhase('playing');
  }, [phase, runStats.wave, currentWordIndex, currentDiff]);

  const handleTogglePause = useCallback(() => {
    if (effectivePhase !== 'playing') return;
    setIsPaused((prev) => {
      const next = !prev;
      if (!next && !bgmEngine.getBeatMetrics().isPlaying) {
        bgmEngine.start();
      }
      return next;
    });
  }, [effectivePhase]);

  const handleUseHelper = useCallback(
    (slotIndex: number) => {
      if (effectivePhase !== 'playing') return;
      const helper = ownedHelpers[slotIndex];
      if (!helper) return;

      playCardPick();
      setOwnedHelpers((prev) => prev.filter((_, idx) => idx !== slotIndex));

      if (helper.kind === 'double-word') {
        setIsScoreSurgeActive(true);
        spawnPopup('2.5× Armed!', 'mult');
      } else if (helper.kind === 'time-surge') {
        setRunStats((prev) => {
          const nextTime = Math.min(currentDiff.maxTimeCap, prev.timeLeft + 12);
          return { ...prev, timeLeft: nextTime, maxTime: Math.max(prev.maxTime, nextTime) };
        });
        spawnPopup('+12s Time', 'time');
      } else if (helper.kind === 'streak-boost') {
        setRunStats((prev) => {
          const nextStreak = prev.streak + 10;
          return { ...prev, streak: nextStreak, bestStreak: Math.max(prev.bestStreak, nextStreak) };
        });
        spawnPopup('+10 Streak!', 'chips');
      } else if (helper.kind === 'silence-boss') {
        setActiveBoss(null);
        spawnPopup('Boss Silenced!', 'score');
      } else if (helper.kind === 'wave-skip') {
        enterShop(
          runStats.wave,
          runStats.timeLeft,
          ownedJokers.map((j) => j.id),
        );
      } else if (helper.kind === 'tiny-words') {
        setWordQueue((prev) => [
          ...prev.slice(0, currentWordIndex + 1),
          ...generateShortWordQueue(5),
          ...prev.slice(currentWordIndex + 6),
        ]);
        spawnPopup('5 Tiny Words!', 'chips');
      } else if (helper.kind === 'gold-rush') {
        setGoldRushRemaining(5);
        spawnPopup('Gold Rush (5)!', 'score');
      }
    },
    [
      effectivePhase,
      ownedHelpers,
      spawnPopup,
      enterShop,
      runStats.wave,
      runStats.timeLeft,
      ownedJokers,
      currentWordIndex,
      currentDiff.maxTimeCap,
    ],
  );

  // Global window keydown listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (
        effectivePhase === 'menu' ||
        showTutorial ||
        showDifficultyModal ||
        showAuthModal ||
        showProfileModal ||
        showLeaderboardModal ||
        showSettingsModal
      ) {
        return;
      }

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) &&
        target.dataset.typingProxy !== 'true'
      ) {
        return;
      }

      if (effectivePhase === 'shop') {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleContinueFromShop();
        }
        return;
      }

      if (effectivePhase === 'gameover') return;

      // Start run immediately on first printable letter in 'idle'
      if (effectivePhase === 'idle') {
        if (e.key.length === 1 && /^[a-zA-Z]$/.test(e.key)) {
          e.preventDefault();
          setPhase('playing');
          bgmEngine.start();
          wordStartTimeRef.current = performance.now();
          wordHadMistakeRef.current = false;
          const char = e.key.toLowerCase();
          const targetWord = wordQueue[currentWordIndex] ?? '';
          const isCorrect = targetWord[0] === char;

          playKeyClick(isCorrect);
          bgRef.current?.spawnChar(char, isCorrect);
          setTypedText(char);

          if (!isCorrect) {
            wordHadMistakeRef.current = true;
            triggerErrorShake();
          }

          setRunStats((prev) => {
            const totalChars = prev.totalChars + 1;
            const correctChars = prev.correctChars + (isCorrect ? 1 : 0);
            const mistakes = prev.mistakes + (isCorrect ? 0 : 1);
            const accuracy = totalChars > 0 ? (correctChars / totalChars) * 100 : 100;
            return {
              ...prev,
              totalChars,
              correctChars,
              mistakes,
              accuracy,
            };
          });
        }
        return;
      }

      // 'playing' phase
      if (e.key === 'Escape') {
        e.preventDefault();
        handleTogglePause();
        return;
      }

      const isGameplayKey =
        e.key === '1' ||
        e.key === '2' ||
        e.key === '3' ||
        e.key === 'Backspace' ||
        e.key === ' ' ||
        (e.key.length === 1 && /^[a-zA-Z]$/.test(e.key));

      if (isPaused && isGameplayKey) {
        setIsPaused(false);
        if (!bgmEngine.getBeatMetrics().isPlaying) {
          bgmEngine.start();
        }
      }

      if (e.key === '1' || e.key === '2' || e.key === '3') {
        e.preventDefault();
        handleUseHelper(Number(e.key) - 1);
        return;
      }

      const targetWord = wordQueue[currentWordIndex] ?? '';

      if (e.key === 'Backspace') {
        e.preventDefault();
        setTypedText((prev) => prev.slice(0, -1));
        return;
      }

      if (e.key === ' ') {
        e.preventDefault();
        if (typedText.length === 0) return;

        // Require exact match before advancing word
        if (typedText !== targetWord) {
          playKeyClick(false);
          triggerErrorShake();
          wordHadMistakeRef.current = true;
          setRunStats((prev) => {
            const mistakes = prev.mistakes + 1;
            const totalChars = prev.totalChars + 1;
            const accuracy = totalChars > 0 ? (prev.correctChars / totalChars) * 100 : 100;
            return { ...prev, mistakes, totalChars, accuracy, streak: 0 };
          });
          return;
        }

        const ownedIds = ownedJokers.map((j) => j.id);
        const nextStreak = runStats.streak + 1;
        const wordDurationMs =
          wordStartTimeRef.current !== null ? performance.now() - wordStartTimeRef.current : undefined;

        const breakdown = evaluateWordScore({
          word: targetWord,
          ownedJokerIds: ownedIds,
          baseChips: runStats.baseChips,
          baseMult: runStats.baseMult,
          streak: nextStreak,
          wpm: runStats.wpm,
          wordHadMistake: wordHadMistakeRef.current,
          isFirstWordOfWave: isFirstWordOfWaveRef.current,
          previousWord: previousWordRef.current,
          wordDurationMs,
          bossModifierId: activeBoss?.id ?? null,
          doubleWordMultiplier: isScoreSurgeActive ? 2.5 : 1,
          wCoins: runStats.wCoins,
          timeLeft: runStats.timeLeft,
        });

        if (isScoreSurgeActive) {
          setIsScoreSurgeActive(false);
        }

        const goldRushBonusW = goldRushRemaining > 0 ? 1 : 0;
        if (goldRushRemaining > 0) {
          setGoldRushRemaining((prev) => Math.max(0, prev - 1));
          spawnPopup('+1 W', 'score');
        }

        setLastBreakdown(breakdown);
        playWordComplete(nextStreak);
        triggerJokersBounce(breakdown.triggeredJokerIds);

        spawnPopup(`+${breakdown.totalPoints.toLocaleString()}`, 'score');
        if (breakdown.bonusTime > 0) {
          spawnPopup(`+${breakdown.bonusTime}s`, 'time');
        }

        const nextWaveProgress = runStats.waveProgress + breakdown.totalPoints;
        const clearedWave = nextWaveProgress >= runStats.waveTarget;

        const totalBonusTime = currentDiff.wordTimeBonus + breakdown.bonusTime;

        setRunStats((prev) => {
          const nextTimeLeft = Math.min(currentDiff.maxTimeCap, prev.timeLeft + totalBonusTime);
          return {
            ...prev,
            score: prev.score + breakdown.totalPoints,
            wCoins: prev.wCoins + goldRushBonusW,
            waveProgress: prev.waveProgress + breakdown.totalPoints,
            timeLeft: nextTimeLeft,
            maxTime: Math.max(prev.maxTime, nextTimeLeft),
            streak: nextStreak,
            bestStreak: Math.max(prev.bestStreak, nextStreak),
            wordsCompleted: prev.wordsCompleted + 1,
          };
        });

        previousWordRef.current = targetWord;
        isFirstWordOfWaveRef.current = false;
        wordStartTimeRef.current = null;
        wordHadMistakeRef.current = false;

        const nextIndex = currentWordIndex + 1;
        setCurrentWordIndex(nextIndex);
        setTypedText('');

        // Refill queue when running low
        if (wordQueue.length - nextIndex < 15) {
          const preferLong = activeBoss?.id === 'the-marathon';
          setWordQueue((prev) => [...prev, ...generateWordQueue(30, preferLong)]);
        }

        if (clearedWave) {
          enterShop(runStats.wave, runStats.timeLeft, ownedIds);
        }
        return;
      }

      // Printable letter key (a-z / A-Z)
      if (e.key.length === 1 && /^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        if (wordStartTimeRef.current === null) {
          wordStartTimeRef.current = performance.now();
        }

        const char = e.key.toLowerCase();
        const nextPos = typedText.length;
        const isCorrect = nextPos < targetWord.length && targetWord[nextPos] === char;

        playKeyClick(isCorrect);
        bgRef.current?.spawnChar(char, isCorrect);
        setTypedText((prev) => prev + char);

        const hasGlassCannon = ownedJokers.some((j) => j.id === 'glass-cannon');
        const hasGlassKeyboard = ownedJokers.some((j) => j.id === 'glass-keyboard');
        const hasSafetyNet = ownedJokers.some((j) => j.id === 'safety-net');

        if (!isCorrect) {
          wordHadMistakeRef.current = true;
          triggerErrorShake();

          if (hasGlassCannon) {
            spawnPopup('-1.5s', 'error');
            triggerJokersBounce(['glass-cannon']);
          }
          if (hasGlassKeyboard) {
            spawnPopup('-2 W', 'error');
            triggerJokersBounce(['glass-keyboard']);
          }
          if (!hasGlassCannon && !hasGlassKeyboard && hasSafetyNet && !runStats.safetyNetUsed) {
            spawnPopup('Shielded!', 'time');
            triggerJokersBounce(['safety-net']);
          } else if (currentDiff.mistakeTimePenalty > 0 && !hasGlassCannon) {
            spawnPopup(`-${currentDiff.mistakeTimePenalty}s`, 'error');
          }
        }

        setRunStats((prev) => {
          const totalChars = prev.totalChars + 1;
          const correctChars = prev.correctChars + (isCorrect ? 1 : 0);
          const mistakes = prev.mistakes + (isCorrect ? 0 : 1);
          const accuracy = totalChars > 0 ? (correctChars / totalChars) * 100 : 100;

          let nextStreak = prev.streak;
          let nextSafetyNetUsed = prev.safetyNetUsed;
          let nextTimeLeft = prev.timeLeft;
          let nextWCoins = prev.wCoins;

          if (!isCorrect) {
            const shieldedBySafetyNet = hasSafetyNet && !prev.safetyNetUsed;
            if (shieldedBySafetyNet) {
              nextSafetyNetUsed = true;
            } else {
              nextStreak = 0;
              if (currentDiff.mistakeTimePenalty > 0) {
                nextTimeLeft = Math.max(0, nextTimeLeft - currentDiff.mistakeTimePenalty);
              }
            }

            if (hasGlassCannon) {
              nextTimeLeft = Math.max(0, nextTimeLeft - 1.5);
            }
            if (hasGlassKeyboard) {
              nextWCoins = Math.max(0, prev.wCoins - 2);
            }
          }

          const minutes = Math.max(0.05, activePlayMsRef.current / 60000);
          const wpm = correctChars > 0 ? (correctChars / 5) / minutes : 0;
          const rawWpm = totalChars > 0 ? (totalChars / 5) / minutes : 0;

          return {
            ...prev,
            totalChars,
            correctChars,
            mistakes,
            accuracy,
            streak: nextStreak,
            safetyNetUsed: nextSafetyNetUsed,
            timeLeft: nextTimeLeft,
            wCoins: nextWCoins,
            wpm,
            rawWpm,
          };
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    effectivePhase,
    showTutorial,
    showDifficultyModal,
    showAuthModal,
    showProfileModal,
    showLeaderboardModal,
    showSettingsModal,
    isPaused,
    currentDiff,
    wordQueue,
    currentWordIndex,
    typedText,
    ownedJokers,
    runStats.baseChips,
    runStats.baseMult,
    runStats.streak,
    runStats.wpm,
    runStats.wave,
    runStats.waveProgress,
    runStats.waveTarget,
    runStats.timeLeft,
    runStats.wCoins,
    runStats.safetyNetUsed,
    activeBoss,
    isScoreSurgeActive,
    goldRushRemaining,
    enterShop,
    handleContinueFromShop,
    handleTogglePause,
    handleUseHelper,
    spawnPopup,
    triggerJokersBounce,
    triggerErrorShake,
  ]);

  return (
    <div className="relative min-h-screen bg-[#1e2022] text-[#d1d0c5] flex flex-col overflow-x-hidden">
      <ReactiveBackground
        ref={bgRef}
        tension={tension}
        streak={runStats.streak}
        isBoss={activeBoss !== null}
        isPlaying={effectivePhase === 'playing'}
      />
      {crtEnabled && <div className="crt-overlay" aria-hidden="true" />}

      {/* Top Bar */}
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#e2b714]/40 bg-[#e2b714]/15 font-mono-type text-lg font-bold text-[#e2b714] shadow-[0_0_15px_rgba(226,183,20,0.2)]">
            T
          </div>
          <div>
            <h1 className="font-display text-xl font-bold tracking-tight text-[#d1d0c5]">
              TYPO<span className="text-[#e2b714]">LATRO</span>
            </h1>
            <p className="font-mono-type text-[10px] uppercase tracking-widest text-[#646669]">
              Endless Typing Roguelike
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {user ? (
            <button
              type="button"
              onClick={() => setShowProfileModal(true)}
              className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#323437] bg-[#25272a] px-2.5 py-1 transition-colors hover:border-[#e2b714]/60"
            >
              {getUserDisplayInfo(user).avatarUrl && (
                <img
                  src={getUserDisplayInfo(user).avatarUrl ?? ''}
                  alt={getUserDisplayInfo(user).name}
                  className="h-5 w-5 rounded-full object-cover"
                />
              )}
              <span className="max-w-[110px] truncate font-display text-xs font-bold text-[#d1d0c5]">
                {getUserDisplayInfo(user).name}
              </span>
              <span className="font-mono-type text-[10px] text-[#e2b714]">✎</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleOpenAuth}
              className="cursor-pointer rounded-lg border border-[#009dff]/50 bg-[#009dff]/10 px-3 py-1.5 font-mono-type text-xs font-bold text-[#009dff] transition-colors hover:bg-[#009dff]/20"
            >
              👤 Sign In
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowSettingsModal(true)}
            className="cursor-pointer rounded-lg border border-[#323437] bg-[#25272a] px-3 py-1.5 font-mono-type text-xs font-medium text-[#d1d0c5] transition-colors hover:border-[#e2b714]/60 hover:text-[#e2b714]"
          >
            ⚙ Settings
          </button>

          {effectivePhase !== 'menu' && (
            <>
              <button
                type="button"
                onClick={handleReturnToMenu}
                className="cursor-pointer rounded-lg border border-[#323437] bg-[#25272a] px-3 py-1.5 font-mono-type text-xs font-medium text-[#d1d0c5] transition-colors hover:border-[#009dff]/60 hover:text-[#009dff]"
              >
                ⌂ Menu
              </button>

              {effectivePhase === 'playing' && (
                <button
                  type="button"
                  onClick={handleTogglePause}
                  className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono-type text-xs font-medium transition-colors ${
                    isPaused
                      ? 'border-[#e2b714] bg-[#e2b714]/20 text-[#e2b714]'
                      : 'border-[#323437] bg-[#25272a] text-[#d1d0c5] hover:border-[#e2b714]/60 hover:text-[#e2b714]'
                  }`}
                >
                  {isPaused ? '▶ Resume [Esc]' : '⏸ Pause [Esc]'}
                </button>
              )}

              <button
                type="button"
                onClick={handleRestart}
                className="cursor-pointer rounded-lg border border-[#323437] bg-[#25272a] px-3 py-1.5 font-mono-type text-xs font-medium text-[#d1d0c5] transition-colors hover:border-[#e2b714]/60 hover:text-[#e2b714]"
              >
                ↻ Restart
              </button>
            </>
          )}
        </div>
      </header>

      {/* Main Content: Main Menu or Play Area */}
      {effectivePhase === 'menu' ? (
        <MainMenu
          savedStats={savedPreview?.runStats ?? null}
          onNewGame={() => setShowDifficultyModal(true)}
          onContinue={handleContinueGame}
          onOpenTutorial={() => setShowTutorial(true)}
          onOpenLeaderboard={() => setShowLeaderboardModal(true)}
          onOpenSettings={() => setShowSettingsModal(true)}
        />
      ) : (
        <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-start gap-3 px-4 pt-2 pb-8 sm:justify-center sm:px-6 sm:pt-0">
        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={() => setCardsExpanded((prev) => !prev)}
            className="cursor-pointer rounded-full border border-[#323437] bg-[#25272a]/80 px-3 py-1 font-mono-type text-[11px] font-medium text-[#d1d0c5]/80 transition-colors hover:border-[#e2b714]/50 hover:text-[#e2b714]"
          >
            {cardsExpanded ? '⤡ Compact Cards' : '⤢ Expand Card Art'}
          </button>
        </div>

        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <JokerRow
            jokers={ownedJokers}
            maxJokers={MAX_JOKERS}
            triggeredJokerIds={triggeredJokerIds}
            expanded={cardsExpanded}
          />

          <HelperRow
            helpers={ownedHelpers}
            maxHelpers={MAX_HELPERS}
            onUseHelper={handleUseHelper}
            isScoreSurgeActive={isScoreSurgeActive}
            goldRushRemaining={goldRushRemaining}
            disabled={effectivePhase !== 'playing'}
            expanded={cardsExpanded}
          />
        </div>

        <ScoreHud stats={runStats} activeBoss={activeBoss} lastBreakdown={lastBreakdown} />

        {isPaused && effectivePhase === 'playing' && (
          <div className="mx-auto flex items-center gap-3 rounded-full border border-[#e2b714]/50 bg-[#e2b714]/15 px-4 py-1.5 font-mono-type text-xs font-bold text-[#e2b714]">
            <span className="animate-pulse">
              ⏸ PAUSED — Press [Esc] or start typing to resume
            </span>
            <button
              type="button"
              onClick={handleTogglePause}
              className="cursor-pointer rounded-full bg-[#e2b714] px-2.5 py-0.5 text-[11px] font-bold text-[#1e2022] transition-colors hover:bg-[#f0c735]"
            >
              ▶ Resume
            </button>
          </div>
        )}

        <TypingArena
          wordQueue={wordQueue}
          currentWordIndex={currentWordIndex}
          typedText={typedText}
          phase={effectivePhase}
          floatingPopups={floatingPopups}
          activeBoss={activeBoss}
          hasErrorShake={hasErrorShake}
        />
      </main>
      )}

      {showTutorial && (
        <TutorialModal
          onClose={() => setShowTutorial(false)}
          onStartNewGame={() => {
            setShowTutorial(false);
            setShowDifficultyModal(true);
          }}
        />
      )}

      {showDifficultyModal && (
        <DifficultyModal
          onSelect={startNewRun}
          onClose={() => setShowDifficultyModal(false)}
        />
      )}

      {effectivePhase === 'shop' && (
        <ShopModal
          wave={runStats.wave}
          wCoins={runStats.wCoins}
          lastWaveReward={runStats.lastWaveReward}
          items={shopItems}
          ownedJokers={ownedJokers}
          maxJokers={MAX_JOKERS}
          ownedHelpers={ownedHelpers}
          maxHelpers={MAX_HELPERS}
          rerollCost={currentRerollCost}
          nextBoss={getBossForWave(runStats.wave + 1, currentDiff.bossIntervalWaves)}
          onBuyItem={handleBuyShopItem}
          onSellJoker={handleSellJoker}
          onReroll={handleRerollShop}
          onContinue={handleContinueFromShop}
        />
      )}

      {effectivePhase === 'gameover' && (
        <GameOverModal
          stats={runStats}
          ownedJokers={ownedJokers}
          onRestart={handleRestart}
          onOpenLeaderboard={() => setShowLeaderboardModal(true)}
          onOpenAuth={handleOpenAuth}
          onReturnToMenu={handleReturnToMenu}
          onChangeDifficulty={() => {
            setShowDifficultyModal(true);
          }}
          isLoggedIn={user !== null}
          submitStatus={submitStatus}
        />
      )}

      {showSettingsModal && (
        <SettingsModal
          muted={muted}
          bgmEnabled={bgmEnabled}
          crtEnabled={crtEnabled}
          cardsExpanded={cardsExpanded}
          onToggleMute={handleToggleMute}
          onToggleBgm={handleToggleBgm}
          onToggleCrt={() => setCrtEnabled((prev) => !prev)}
          onToggleCardsExpanded={() => setCardsExpanded((prev) => !prev)}
          onClose={() => setShowSettingsModal(false)}
        />
      )}

      {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />}

      {showProfileModal && user && (
        <ProfileModal
          user={user}
          onUserUpdated={setUser}
          onClose={() => setShowProfileModal(false)}
        />
      )}

      {showLeaderboardModal && (
        <LeaderboardModal
          initialDifficulty={runStats.difficulty ?? 'normal'}
          currentUserId={user?.id ?? null}
          onClose={() => setShowLeaderboardModal(false)}
        />
      )}
    </div>
  );
}

export default App;
