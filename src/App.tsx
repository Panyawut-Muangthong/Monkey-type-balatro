import { useCallback, useEffect, useRef, useState } from 'react';
import { DraftModal } from './components/DraftModal';
import { GameOverModal } from './components/GameOverModal';
import { JokerRow } from './components/JokerRow';
import { ReactiveBackground, type ReactiveBackgroundHandle } from './components/ReactiveBackground';
import { ScoreHud } from './components/ScoreHud';
import { TypingArena } from './components/TypingArena';
import { BOSS_MODIFIERS, evaluateWordScore, getDraftChoices } from './data/jokers';
import { generateWordQueue } from './data/words';
import type {
  BossModifier,
  DraftOption,
  FloatingPopup,
  GamePhase,
  JokerDef,
  RunStats,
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
const INITIAL_TIME = 40;
const MAX_TIME_CAP = 55;
const WAVE_CLEAR_TIME_BONUS = 5;
const WORD_COMPLETE_TIME_BONUS = 0.35;
const WAVE_1_TARGET = 400;

function createInitialStats(): RunStats {
  return {
    score: 0,
    wave: 1,
    waveTarget: WAVE_1_TARGET,
    waveProgress: 0,
    timeLeft: INITIAL_TIME,
    maxTime: INITIAL_TIME,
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

function getBossForWave(wave: number): BossModifier | null {
  if (wave % 3 !== 0) return null;
  const idx = Math.floor(wave / 3 - 1) % BOSS_MODIFIERS.length;
  return BOSS_MODIFIERS[idx];
}

function computeWaveTarget(wave: number, boss: BossModifier | null): number {
  const base = Math.round(WAVE_1_TARGET * Math.pow(1.42, wave - 1));
  return boss?.id === 'the-taxman' ? Math.round(base * 1.3) : base;
}

export function App() {
  const [phase, setPhase] = useState<GamePhase>('idle');
  const [wordQueue, setWordQueue] = useState<string[]>(() => generateWordQueue(45, false));
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [runStats, setRunStats] = useState<RunStats>(createInitialStats);
  const [ownedJokers, setOwnedJokers] = useState<JokerDef[]>([]);
  const [draftOptions, setDraftOptions] = useState<DraftOption[]>([]);
  const [activeBoss, setActiveBoss] = useState<BossModifier | null>(null);
  const [triggeredJokerIds, setTriggeredJokerIds] = useState<string[]>([]);
  const [floatingPopups, setFloatingPopups] = useState<FloatingPopup[]>([]);
  const [lastBreakdown, setLastBreakdown] = useState<WordScoreBreakdown | null>(null);
  const [hasErrorShake, setHasErrorShake] = useState(false);
  const [muted, setMuted] = useState(false);
  const [bgmEnabled, setBgmEnabled] = useState(true);
  const [crtEnabled, setCrtEnabled] = useState(true);

  // Refs for timing and per-word state without stale closures
  const bgRef = useRef<ReactiveBackgroundHandle | null>(null);
  const wordStartTimeRef = useRef<number | null>(null);
  const wordHadMistakeRef = useRef(false);
  const previousWordRef = useRef<string | undefined>(undefined);
  const isFirstWordOfWaveRef = useRef(true);
  const activePlayMsRef = useRef(0);
  const popupCounterRef = useRef(0);
  const triggerTimeoutRef = useRef<number | null>(null);
  const shakeTimeoutRef = useRef<number | null>(null);
  const gameOverPlayedRef = useRef(false);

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

  const handleRestart = useCallback(() => {
    bgmEngine.stop();
    setPhase('idle');
    setWordQueue(generateWordQueue(45, false));
    setCurrentWordIndex(0);
    setTypedText('');
    setRunStats(createInitialStats());
    setOwnedJokers([]);
    setDraftOptions([]);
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
  }, []);

  // Smooth 50ms timer loop using performance.now() delta
  useEffect(() => {
    if (effectivePhase !== 'playing') return;

    let lastTick = performance.now();
    const intervalId = window.setInterval(() => {
      const now = performance.now();
      const deltaMs = now - lastTick;
      lastTick = now;

      activePlayMsRef.current += deltaMs;
      const bossDrainMultiplier = activeBoss?.id === 'the-rush' ? 1.35 : 1;

      setRunStats((prev) => {
        const waveDrainScale = Math.min(2.2, 1 + (prev.wave - 1) * 0.08);
        const deltaSec = (deltaMs / 1000) * bossDrainMultiplier * waveDrainScale;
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
  }, [effectivePhase, activeBoss]);

  // Play Game Over sound once when transitioning to gameover
  useEffect(() => {
    if (effectivePhase === 'gameover' && !gameOverPlayedRef.current) {
      gameOverPlayedRef.current = true;
      bgmEngine.stop();
      playGameOver();
    }
  }, [effectivePhase]);

  // Keep dynamic EDM BGM synced with game phase, tension, streak & boss
  useEffect(() => {
    if (effectivePhase === 'playing') {
      bgmEngine.setPaused(false);
      bgmEngine.updateState({
        tension,
        streak: runStats.streak,
        isBoss: activeBoss !== null,
      });
    } else if (effectivePhase === 'draft') {
      bgmEngine.setPaused(true);
    }
  }, [effectivePhase, tension, runStats.streak, activeBoss]);

  const handleSelectDraft = useCallback(
    (index: number) => {
      if (phase !== 'draft') return;
      const option = draftOptions[index];
      if (!option) return;

      playCardPick();

      if (option.type === 'joker') {
        setOwnedJokers((prev) => {
          if (prev.length >= MAX_JOKERS || prev.some((j) => j.id === option.joker.id)) {
            return prev;
          }
          return [...prev, option.joker];
        });
      }

      const nextWave = runStats.wave + 1;
      const nextBoss = getBossForWave(nextWave);
      const nextTarget = computeWaveTarget(nextWave, nextBoss);

      setRunStats((prev) => {
        let nextBaseChips = prev.baseChips;
        let nextBaseMult = prev.baseMult;
        let bonusUpgradeTime = 0;

        if (option.type === 'upgrade') {
          if (option.upgrade.kind === 'chips') nextBaseChips += option.upgrade.value;
          if (option.upgrade.kind === 'mult') nextBaseMult += option.upgrade.value;
          if (option.upgrade.kind === 'time') bonusUpgradeTime += option.upgrade.value;
        }

        const nextTimeLeft = Math.min(
          MAX_TIME_CAP,
          prev.timeLeft + WAVE_CLEAR_TIME_BONUS + bonusUpgradeTime,
        );
        const nextMaxTime = Math.max(prev.maxTime, nextTimeLeft);

        return {
          ...prev,
          wave: nextWave,
          waveTarget: nextTarget,
          waveProgress: 0,
          timeLeft: nextTimeLeft,
          maxTime: nextMaxTime,
          baseChips: nextBaseChips,
          baseMult: nextBaseMult,
          safetyNetUsed: false,
        };
      });

      // Regenerate upcoming queue if entering The Marathon boss wave
      if (nextBoss?.id === 'the-marathon') {
        setWordQueue((prev) => [
          ...prev.slice(0, currentWordIndex + 1),
          ...generateWordQueue(40, true),
        ]);
      }

      setActiveBoss(nextBoss);
      setDraftOptions([]);
      setTypedText('');
      wordStartTimeRef.current = null;
      wordHadMistakeRef.current = false;
      isFirstWordOfWaveRef.current = true;
      setPhase('playing');
    },
    [phase, draftOptions, runStats.wave, currentWordIndex],
  );

  // Global window keydown listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (effectivePhase === 'draft') {
        if (e.key === '1' || e.key === '2' || e.key === '3') {
          e.preventDefault();
          handleSelectDraft(Number(e.key) - 1);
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
        });

        setLastBreakdown(breakdown);
        playWordComplete(nextStreak);
        triggerJokersBounce(breakdown.triggeredJokerIds);

        spawnPopup(`+${breakdown.totalPoints.toLocaleString()}`, 'score');
        if (breakdown.bonusTime > 0) {
          spawnPopup(`+${breakdown.bonusTime}s`, 'time');
        }

        const nextWaveProgress = runStats.waveProgress + breakdown.totalPoints;
        const clearedWave = nextWaveProgress >= runStats.waveTarget;

        const totalBonusTime = WORD_COMPLETE_TIME_BONUS + breakdown.bonusTime;

        setRunStats((prev) => {
          const nextTimeLeft = Math.min(MAX_TIME_CAP, prev.timeLeft + totalBonusTime);
          return {
            ...prev,
            score: prev.score + breakdown.totalPoints,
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
          playWaveClear();
          setDraftOptions(getDraftChoices(ownedIds, MAX_JOKERS));
          setPhase('draft');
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
        const hasSafetyNet = ownedJokers.some((j) => j.id === 'safety-net');

        if (!isCorrect) {
          wordHadMistakeRef.current = true;
          triggerErrorShake();

          if (hasGlassCannon) {
            spawnPopup('-1.5s', 'error');
            triggerJokersBounce(['glass-cannon']);
          } else if (hasSafetyNet && !runStats.safetyNetUsed) {
            spawnPopup('Shielded!', 'time');
            triggerJokersBounce(['safety-net']);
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

          if (!isCorrect) {
            if (hasSafetyNet && !prev.safetyNetUsed) {
              nextSafetyNetUsed = true;
            } else {
              nextStreak = 0;
            }

            if (hasGlassCannon) {
              nextTimeLeft = Math.max(0, prev.timeLeft - 1.5);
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
    wordQueue,
    currentWordIndex,
    typedText,
    ownedJokers,
    runStats.baseChips,
    runStats.baseMult,
    runStats.streak,
    runStats.wpm,
    runStats.waveProgress,
    runStats.waveTarget,
    runStats.safetyNetUsed,
    activeBoss,
    handleSelectDraft,
    spawnPopup,
    triggerJokersBounce,
    triggerErrorShake,
  ]);

  return (
    <div className="relative min-h-screen bg-[#1e2022] text-[#d1d0c5] flex flex-col overflow-hidden">
      <ReactiveBackground
        ref={bgRef}
        tension={tension}
        streak={runStats.streak}
        isBoss={activeBoss !== null}
        isPlaying={effectivePhase === 'playing'}
      />
      {crtEnabled && <div className="crt-overlay" aria-hidden="true" />}

      {/* Top Bar */}
      <header className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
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

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleMute}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono-type text-xs font-medium transition-colors ${
              muted
                ? 'border-[#ca4754]/50 bg-[#ca4754]/10 text-[#ca4754]'
                : 'border-[#323437] bg-[#25272a] text-[#d1d0c5] hover:border-[#646669]'
            }`}
          >
            {muted ? '🔇 Muted' : '🔊 Sound'}
          </button>

          <button
            type="button"
            onClick={handleToggleBgm}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono-type text-xs font-medium transition-colors ${
              !bgmEnabled || muted
                ? 'border-[#323437] bg-[#25272a] text-[#646669] hover:border-[#646669]'
                : 'border-[#e2b714]/50 bg-[#e2b714]/10 text-[#e2b714]'
            }`}
          >
            {bgmEnabled && !muted ? '🎵 BGM On' : '🎵 BGM Off'}
          </button>

          <button
            type="button"
            onClick={() => setCrtEnabled((prev) => !prev)}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono-type text-xs font-medium transition-colors ${
              crtEnabled
                ? 'border-[#009dff]/50 bg-[#009dff]/10 text-[#009dff]'
                : 'border-[#323437] bg-[#25272a] text-[#646669] hover:border-[#646669]'
            }`}
          >
            CRT {crtEnabled ? 'On' : 'Off'}
          </button>

          <button
            type="button"
            onClick={handleRestart}
            className="cursor-pointer rounded-lg border border-[#323437] bg-[#25272a] px-3 py-1.5 font-mono-type text-xs font-medium text-[#d1d0c5] transition-colors hover:border-[#e2b714]/60 hover:text-[#e2b714]"
          >
            ↻ Restart
          </button>
        </div>
      </header>

      {/* Main Play Area */}
      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-5 px-4 pb-10 sm:px-6">
        <JokerRow jokers={ownedJokers} maxJokers={MAX_JOKERS} triggeredJokerIds={triggeredJokerIds} />

        <ScoreHud stats={runStats} activeBoss={activeBoss} lastBreakdown={lastBreakdown} />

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

      {effectivePhase === 'draft' && (
        <DraftModal
          wave={runStats.wave}
          options={draftOptions}
          onSelect={handleSelectDraft}
          ownedJokersCount={ownedJokers.length}
          maxJokers={MAX_JOKERS}
        />
      )}

      {effectivePhase === 'gameover' && (
        <GameOverModal stats={runStats} ownedJokers={ownedJokers} onRestart={handleRestart} />
      )}
    </div>
  );
}

export default App;
