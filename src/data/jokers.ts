import type {
  BossModifier,
  DraftOption,
  HelperDef,
  JokerDef,
  JokerRarity,
  ShopItem,
  UpgradeDef,
  UpgradeKind,
  WordScoreBreakdown,
} from '../types/game';

export const HELPERS: readonly HelperDef[] = [
  {
    id: 'score-surge',
    name: 'Score Surge',
    description: 'Single-use: Your next completed word scores 2.5× total points!',
    icon: '⚡',
    kind: 'double-word',
    cost: 5,
  },
  {
    id: 'time-capsule',
    name: 'Time Capsule',
    description: 'Single-use: Instantly adds +12 seconds to the timer.',
    icon: '⏳',
    kind: 'time-surge',
    cost: 6,
  },
  {
    id: 'streak-tonic',
    name: 'Streak Tonic',
    description: 'Single-use: Instantly adds +10 to your Perfect Streak.',
    icon: '🔥',
    kind: 'streak-boost',
    cost: 5,
  },
  {
    id: 'boss-silencer',
    name: 'Boss Silencer',
    description: 'Single-use: Disables the active Boss Modifier for this wave.',
    icon: '✂️',
    kind: 'silence-boss',
    cost: 7,
  },
  {
    id: 'wave-skipper',
    name: 'Wave Skipper',
    description: 'Single-use: Instantly clears the current wave and opens the Shop!',
    icon: '🚀',
    kind: 'wave-skip',
    cost: 12,
  },
  {
    id: 'tiny-words',
    name: 'Tiny Words',
    description: 'Single-use: Replaces the next 5 words with short 3–4 letter words.',
    icon: '🪄',
    kind: 'tiny-words',
    cost: 5,
  },
  {
    id: 'gold-rush',
    name: 'Gold Rush',
    description: 'Single-use: Your next 5 completed words each grant +1 W coin.',
    icon: '🪙',
    kind: 'gold-rush',
    cost: 6,
  },
];

export function getJokerCost(rarity: JokerRarity): number {
  if (rarity === 'rare') return 16;
  if (rarity === 'uncommon') return 11;
  return 7;
}

export function getJokerSellValue(rarity: JokerRarity): number {
  if (rarity === 'rare') return 8;
  if (rarity === 'uncommon') return 6;
  return 4;
}

export function getUpgradeCost(kind: UpgradeKind): number {
  if (kind === 'mult') return 8;
  if (kind === 'chips') return 6;
  return 5;
}

export const JOKERS: readonly JokerDef[] = [
  {
    id: 'vowel-hunter',
    name: 'Vowel Hunter',
    description: '+3 Chips for every vowel (A, E, I, O, U) in the word.',
    rarity: 'common',
    icon: '🔤',
    triggerOn: 'word',
  },
  {
    id: 'consonant-crusher',
    name: 'Consonant Crusher',
    description: '+2 Chips for every consonant in the word.',
    rarity: 'common',
    icon: '🪨',
    triggerOn: 'word',
  },
  {
    id: 'first-strike',
    name: 'First Strike',
    description: '+12 Chips on the first word of each wave.',
    rarity: 'common',
    icon: '⚡',
    triggerOn: 'word',
  },
  {
    id: 'momentum',
    name: 'Momentum',
    description: '+1 Base Mult for every 5 words in your current streak (max +6).',
    rarity: 'common',
    icon: '🔥',
    triggerOn: 'word',
  },
  {
    id: 'longshot',
    name: 'Longshot',
    description: 'x1.5 Mult on words with 7 or more letters.',
    rarity: 'uncommon',
    icon: '🎯',
    triggerOn: 'word',
  },
  {
    id: 'perfectionist',
    name: 'Perfectionist',
    description: '+15 Chips and +1 Mult when a word is typed with zero mistakes.',
    rarity: 'uncommon',
    icon: '✨',
    triggerOn: 'word',
  },
  {
    id: 'safety-net',
    name: 'Safety Net',
    description: 'Once per wave, your first mistake does not break your streak.',
    rarity: 'uncommon',
    icon: '🛡️',
    triggerOn: 'mistake',
  },
  {
    id: 'time-keeper',
    name: 'Time Keeper',
    description: '+0.6s bonus time on every mistake-free word.',
    rarity: 'uncommon',
    icon: '⏳',
    triggerOn: 'word',
  },
  {
    id: 'echo',
    name: 'Echo',
    description: '+15 Chips if this word starts with the last letter of the previous word.',
    rarity: 'uncommon',
    icon: '🪞',
    triggerOn: 'word',
  },
  {
    id: 'quick-draw',
    name: 'Quick Draw',
    description: '+10 Chips and +0.4s if you complete a word in under 1.2s.',
    rarity: 'uncommon',
    icon: '🤠',
    triggerOn: 'keystroke',
  },
  {
    id: 'speed-demon',
    name: 'Speed Demon',
    description: 'x1.5 Mult whenever your current speed is 70 WPM or higher.',
    rarity: 'rare',
    icon: '😈',
    triggerOn: 'word',
  },
  {
    id: 'double-down',
    name: 'Double Down',
    description: '+30 Chips on every 5th word in your streak.',
    rarity: 'rare',
    icon: '🎲',
    triggerOn: 'word',
  },
  {
    id: 'glass-cannon',
    name: 'Glass Cannon',
    description: 'x2 Mult on every word, but each mistake costs 1.5s of timer.',
    rarity: 'rare',
    icon: '💎',
    triggerOn: 'passive',
  },
  {
    id: 'golden-key',
    name: 'Golden Key',
    description: '+25 Chips and x1.25 Mult if the word contains J, K, Q, X, or Z.',
    rarity: 'rare',
    icon: '🗝️',
    triggerOn: 'word',
  },
  {
    id: 'discount-card',
    name: 'Discount Card',
    description: 'All items in the Shop cost 2 W less (minimum 1 W).',
    rarity: 'common',
    icon: '🏷️',
    triggerOn: 'passive',
  },
  {
    id: 'twin-flames',
    name: 'Twin Flames',
    description: 'x1.5 Mult if the word has consecutive double letters (e.g. book, letter).',
    rarity: 'uncommon',
    icon: '♊',
    triggerOn: 'word',
  },
  {
    id: 'greedy-typist',
    name: 'Greedy Typist',
    description: '+1 Chips for every 1 W coin you currently hold.',
    rarity: 'uncommon',
    icon: '🐷',
    triggerOn: 'word',
  },
  {
    id: 'adrenaline',
    name: 'Adrenaline',
    description: 'x2 Mult whenever your remaining time is under 10 seconds.',
    rarity: 'uncommon',
    icon: '💉',
    triggerOn: 'word',
  },
  {
    id: 'glass-keyboard',
    name: 'Glass Keyboard',
    description: 'x2.5 Mult on every word, but each mistake costs 2 W coins.',
    rarity: 'rare',
    icon: '🪟',
    triggerOn: 'word',
  },
];

export const UPGRADES: readonly UpgradeDef[] = [
  {
    id: 'upgrade-chips',
    name: 'Chip Forge',
    description: 'Permanently gain +10 Base Chips for the rest of the run.',
    icon: '🔵',
    kind: 'chips',
    value: 10,
  },
  {
    id: 'upgrade-mult',
    name: 'Mult Catalyst',
    description: 'Permanently gain +2 Base Mult for the rest of the run.',
    icon: '🔴',
    kind: 'mult',
    value: 2,
  },
  {
    id: 'upgrade-time',
    name: 'Time Surge',
    description: 'Immediately add +12s to your remaining run timer.',
    icon: '⏱️',
    kind: 'time',
    value: 12,
  },
];

export const BOSS_MODIFIERS: readonly BossModifier[] = [
  {
    id: 'the-blindfold',
    name: 'The Blindfold',
    description: 'Upcoming words in the queue are hidden until they become active.',
    icon: '🕶️',
  },
  {
    id: 'the-taxman',
    name: 'The Taxman',
    description: 'Wave score target is +30% higher, but you gain +1 Base Mult for this wave.',
    icon: '💼',
  },
  {
    id: 'the-marathon',
    name: 'The Marathon',
    description: 'Longer 6–10 letter words appear much more frequently.',
    icon: '🏔️',
  },
  {
    id: 'the-rush',
    name: 'The Rush',
    description: 'The timer drains 25% faster during this boss wave.',
    icon: '⚡',
  },
];

function shuffleArray<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generates 3 draft choices for the between-wave shop.
 * Offers up to 2 unowned Jokers (weighted by rarity) plus Upgrades,
 * or fills with Upgrades when at `maxJokers` or all Jokers are owned.
 */
export function getDraftChoices(ownedJokerIds: string[], maxJokers: number): DraftOption[] {
  const ownedSet = new Set(ownedJokerIds);
  const availableJokers = JOKERS.filter((j) => !ownedSet.has(j.id));
  const hasJokerSlot = ownedJokerIds.length < maxJokers;

  const choices: DraftOption[] = [];

  if (hasJokerSlot && availableJokers.length > 0) {
    // Weighted pool: common 3x, uncommon 2x, rare 1x
    const weighted: JokerDef[] = [];
    for (const joker of availableJokers) {
      const weight = joker.rarity === 'common' ? 3 : joker.rarity === 'uncommon' ? 2 : 1;
      for (let w = 0; w < weight; w++) {
        weighted.push(joker);
      }
    }

    const pickedIds = new Set<string>();
    const targetJokerCount = Math.min(2, availableJokers.length);

    let guard = 0;
    while (pickedIds.size < targetJokerCount && guard < 50) {
      guard++;
      const pick = weighted[Math.floor(Math.random() * weighted.length)];
      if (!pickedIds.has(pick.id)) {
        pickedIds.add(pick.id);
        choices.push({ type: 'joker', joker: pick });
      }
    }
  }

  const shuffledUpgrades = shuffleArray(UPGRADES);
  for (const upgrade of shuffledUpgrades) {
    if (choices.length >= 3) break;
    choices.push({ type: 'upgrade', upgrade });
  }

  return choices.slice(0, 3);
}

let shopItemSeq = 0;

/**
 * Generates 4 items for the between-wave Shop:
 * a mix of Jokers (if available), Upgrades, and Single-Use Helpers.
 */
export function generateShopInventory(
  ownedJokerIds: string[],
  maxJokers: number,
  wave = 1,
): ShopItem[] {
  const ownedSet = new Set(ownedJokerIds);
  const hasDiscount = ownedSet.has('discount-card');
  const waveInflation = Math.floor((Math.max(1, wave) - 1) / 3);
  const applyDiscount = (cost: number) =>
    Math.max(1, cost + waveInflation - (hasDiscount ? 2 : 0));

  const availableJokers = JOKERS.filter((j) => !ownedSet.has(j.id));
  const items: ShopItem[] = [];

  // 1-2 Jokers weighted by rarity (even if slots are full, player can sell a Joker first!)
  const weighted: JokerDef[] = [];
  for (const joker of availableJokers) {
    const weight = joker.rarity === 'common' ? 3 : joker.rarity === 'uncommon' ? 2 : 1;
    for (let w = 0; w < weight; w++) {
      weighted.push(joker);
    }
  }

  const pickedJokerIds = new Set<string>();
  const targetJokers = Math.min(ownedJokerIds.length >= maxJokers ? 1 : 2, availableJokers.length);
  let guard = 0;
  while (pickedJokerIds.size < targetJokers && guard < 50) {
    guard++;
    const pick = weighted[Math.floor(Math.random() * weighted.length)];
    if (!pickedJokerIds.has(pick.id)) {
      pickedJokerIds.add(pick.id);
      shopItemSeq += 1;
      items.push({
        uid: `shop-${shopItemSeq}`,
        type: 'joker',
        joker: pick,
        cost: applyDiscount(getJokerCost(pick.rarity)),
        sold: false,
      });
    }
  }

  // 1 Upgrade card
  const shuffledUpgrades = shuffleArray(UPGRADES);
  if (shuffledUpgrades.length > 0) {
    const up = shuffledUpgrades[0];
    shopItemSeq += 1;
    items.push({
      uid: `shop-${shopItemSeq}`,
      type: 'upgrade',
      upgrade: up,
      cost: applyDiscount(getUpgradeCost(up.kind)),
      sold: false,
    });
  }

  // Fill remaining slots (up to 4 total) with Single-Use Helpers
  const shuffledHelpers = shuffleArray(HELPERS);
  for (const helper of shuffledHelpers) {
    if (items.length >= 4) break;
    shopItemSeq += 1;
    items.push({
      uid: `shop-${shopItemSeq}`,
      type: 'helper',
      helper,
      cost: applyDiscount(helper.cost),
      sold: false,
    });
  }

  return items;
}

export interface EvaluateWordParams {
  word: string;
  ownedJokerIds: string[];
  baseChips: number;
  baseMult: number;
  streak: number;
  wpm: number;
  wordHadMistake: boolean;
  isFirstWordOfWave: boolean;
  previousWord?: string;
  wordDurationMs?: number;
  bossModifierId?: string | null;
  doubleWordMultiplier?: number;
  wCoins?: number;
  timeLeft?: number;
}

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);
const RARE_LETTERS = new Set(['j', 'k', 'q', 'x', 'z']);

/**
 * Evaluates a completed word using Balatro-style Chips x Mult scoring.
 * `totalPoints = Math.round((baseChips + addedChips) * (effectiveBaseMult * multFactor))`
 */
export function evaluateWordScore(params: EvaluateWordParams): WordScoreBreakdown {
  const {
    word,
    ownedJokerIds,
    baseChips,
    baseMult,
    streak,
    wpm,
    wordHadMistake,
    isFirstWordOfWave,
    previousWord,
    wordDurationMs,
    bossModifierId,
    doubleWordMultiplier = 1,
    wCoins = 0,
    timeLeft = 99,
  } = params;

  const owned = new Set(ownedJokerIds);
  const lowerWord = word.toLowerCase();
  const triggeredJokerIds: string[] = [];

  // Each letter in the word contributes +5 base word chips
  let addedChips = lowerWord.length * 5;
  let effectiveBaseMult = baseMult + (bossModifierId === 'the-taxman' ? 1 : 0);
  let multFactor = 1;
  let bonusTime = 0;

  // Vowel Hunter
  if (owned.has('vowel-hunter')) {
    let vowelCount = 0;
    for (const ch of lowerWord) {
      if (VOWELS.has(ch)) vowelCount++;
    }
    if (vowelCount > 0) {
      addedChips += vowelCount * 3;
      triggeredJokerIds.push('vowel-hunter');
    }
  }

  // Consonant Crusher
  if (owned.has('consonant-crusher')) {
    let consonantCount = 0;
    for (const ch of lowerWord) {
      if (ch >= 'a' && ch <= 'z' && !VOWELS.has(ch)) consonantCount++;
    }
    if (consonantCount > 0) {
      addedChips += consonantCount * 2;
      triggeredJokerIds.push('consonant-crusher');
    }
  }

  // First Strike
  if (owned.has('first-strike') && isFirstWordOfWave) {
    addedChips += 12;
    triggeredJokerIds.push('first-strike');
  }

  // Momentum
  if (owned.has('momentum') && streak >= 5) {
    const momentumMult = Math.min(6, Math.floor(streak / 5));
    if (momentumMult > 0) {
      effectiveBaseMult += momentumMult;
      triggeredJokerIds.push('momentum');
    }
  }

  // Longshot
  if (owned.has('longshot') && lowerWord.length >= 7) {
    multFactor *= 1.5;
    triggeredJokerIds.push('longshot');
  }

  // Perfectionist
  if (owned.has('perfectionist') && !wordHadMistake) {
    addedChips += 15;
    effectiveBaseMult += 1;
    triggeredJokerIds.push('perfectionist');
  }

  // Time Keeper
  if (owned.has('time-keeper') && !wordHadMistake) {
    bonusTime += 0.6;
    triggeredJokerIds.push('time-keeper');
  }

  // Echo
  if (owned.has('echo') && previousWord && previousWord.length > 0 && lowerWord.length > 0) {
    const lastChar = previousWord[previousWord.length - 1].toLowerCase();
    if (lowerWord[0] === lastChar) {
      addedChips += 15;
      triggeredJokerIds.push('echo');
    }
  }

  // Quick Draw
  if (owned.has('quick-draw') && wordDurationMs !== undefined && wordDurationMs > 0 && wordDurationMs < 1200) {
    addedChips += 10;
    bonusTime += 0.4;
    triggeredJokerIds.push('quick-draw');
  }

  // Speed Demon
  if (owned.has('speed-demon') && wpm >= 70) {
    multFactor *= 1.5;
    triggeredJokerIds.push('speed-demon');
  }

  // Double Down
  if (owned.has('double-down') && streak > 0 && streak % 5 === 0) {
    addedChips += 30;
    triggeredJokerIds.push('double-down');
  }

  // Glass Cannon
  if (owned.has('glass-cannon')) {
    multFactor *= 2;
    triggeredJokerIds.push('glass-cannon');
  }

  // Golden Key
  if (owned.has('golden-key')) {
    let hasRare = false;
    for (const ch of lowerWord) {
      if (RARE_LETTERS.has(ch)) {
        hasRare = true;
        break;
      }
    }
    if (hasRare) {
      addedChips += 25;
      multFactor *= 1.25;
      triggeredJokerIds.push('golden-key');
    }
  }

  // Twin Flames
  if (owned.has('twin-flames') && /([a-z])\1/.test(lowerWord)) {
    multFactor *= 1.5;
    triggeredJokerIds.push('twin-flames');
  }

  // Greedy Typist
  if (owned.has('greedy-typist') && wCoins > 0) {
    addedChips += wCoins;
    triggeredJokerIds.push('greedy-typist');
  }

  // Adrenaline
  if (owned.has('adrenaline') && timeLeft < 10) {
    multFactor *= 2;
    triggeredJokerIds.push('adrenaline');
  }

  // Glass Keyboard
  if (owned.has('glass-keyboard')) {
    multFactor *= 2.5;
    triggeredJokerIds.push('glass-keyboard');
  }

  if (doubleWordMultiplier > 1) {
    multFactor *= doubleWordMultiplier;
  }

  const totalPoints = Math.round((baseChips + addedChips) * (effectiveBaseMult * multFactor));

  return {
    baseChips,
    addedChips,
    baseMult: effectiveBaseMult,
    multFactor: Number(multFactor.toFixed(2)),
    totalPoints,
    triggeredJokerIds,
    bonusTime: Number(bonusTime.toFixed(2)),
  };
}
