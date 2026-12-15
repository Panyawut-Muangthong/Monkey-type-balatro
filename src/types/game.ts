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

export type DraftOption =
  | {
      type: 'joker';
      joker: JokerDef;
    }
  | {
      type: 'upgrade';
      upgrade: UpgradeDef;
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

export type GamePhase = 'idle' | 'playing' | 'draft' | 'gameover';

export interface RunStats {
  score: number;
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
