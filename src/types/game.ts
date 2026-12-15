export type JokerRarity = 'common' | 'uncommon' | 'rare';

export type JokerTrigger = 'keystroke' | 'word' | 'mistake' | 'passive';

export interface JokerDef {
  id: string;
  name: string;
  description: string;
  rarity: JokerRarity;
  icon: string;
  triggerOn: JokerTrigger;
}

export type UpgradeKind = 'chips' | 'mult' | 'time';

export interface UpgradeDef {
  id: string;
  name: string;
  description: string;
  icon: string;
  kind: UpgradeKind;
  value: number;
}

export type HelperKind =
  | 'double-word'
  | 'wave-skip'
  | 'time-surge'
  | 'streak-boost'
  | 'silence-boss'
  | 'tiny-words'
  | 'gold-rush';

export interface HelperDef {
  id: string;
  name: string;
  description: string;
  icon: string;
  kind: HelperKind;
  cost: number;
}

export type DraftOption =
  | {
      type: 'joker';
      joker: JokerDef;
    }
  | {
      type: 'upgrade';
      upgrade: UpgradeDef;
    };

export type ShopItem =
  | {
      uid: string;
      type: 'joker';
      joker: JokerDef;
      cost: number;
      sold: boolean;
    }
  | {
      uid: string;
      type: 'upgrade';
      upgrade: UpgradeDef;
      cost: number;
      sold: boolean;
    }
  | {
      uid: string;
      type: 'helper';
      helper: HelperDef;
      cost: number;
      sold: boolean;
    };

export interface BossModifier {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export interface WordScoreBreakdown {
  baseChips: number;
  addedChips: number;
  baseMult: number;
  multFactor: number;
  totalPoints: number;
  triggeredJokerIds: string[];
  bonusTime: number;
}

export type PopupColor = 'chips' | 'mult' | 'score' | 'time' | 'error';

export interface FloatingPopup {
  id: string;
  text: string;
  color: PopupColor;
  x?: number;
  y?: number;
}

export type DifficultyId = 'easy' | 'normal' | 'hard';

export interface DifficultyConfig {
  id: DifficultyId;
  name: string;
  subtitle: string;
  icon: string;
  initialTime: number;
  maxTimeCap: number;
  drainMultiplier: number;
  wave1Target: number;
  waveTargetGrowth: number;
  wordTimeBonus: number;
  waveClearTimeBonus: number;
  bonusWPerWave: number;
  mistakeTimePenalty: number;
  bossIntervalWaves: number;
}

export type GamePhase = 'menu' | 'idle' | 'playing' | 'shop' | 'gameover';

export interface RunStats {
  score: number;
  difficulty: DifficultyId;
  wCoins: number;
  lastWaveReward: number;
  wave: number;
  waveTarget: number;
  waveProgress: number;
  timeLeft: number;
  maxTime: number;
  wpm: number;
  rawWpm: number;
  accuracy: number;
  streak: number;
  bestStreak: number;
  wordsCompleted: number;
  totalChars: number;
  correctChars: number;
  mistakes: number;
  baseChips: number;
  baseMult: number;
  safetyNetUsed: boolean;
}
