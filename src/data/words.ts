import * as randomWords from 'random-words';

const EXTRA_RARE_WORDS: readonly string[] = [
  'xenon', 'xerox', 'xylem', 'quartz', 'quasar', 'quest', 'quick', 'quiet', 'quill', 'quilt',
  'quirk', 'quite', 'quiz', 'quote', 'zebra', 'zenith', 'zero', 'zest', 'zigzag', 'zinc',
  'zipper', 'zodiac', 'zombie', 'zone', 'zoom', 'jazz', 'jinx', 'joker', 'jolt', 'joyful',
  'kayak', 'kebab', 'kettle', 'keycap', 'knight', 'knack', 'vortex', 'vivid', 'velvet',
];

const rawDictionary: readonly string[] =
  (randomWords as unknown as { wordList?: readonly string[] }).wordList ??
  (randomWords.generate({ exactly: 800, minLength: 3, maxLength: 10 }) as string[]);

const filteredDictionary = rawDictionary.filter((w) => /^[a-z]{3,10}$/.test(w));

export const WORD_BANK: readonly string[] = Array.from(
  new Set([...filteredDictionary, ...EXTRA_RARE_WORDS]),
);

const SHORT_OR_MED_WORDS = WORD_BANK.filter((w) => w.length <= 5);
const TINY_WORDS = WORD_BANK.filter((w) => w.length >= 3 && w.length <= 4);
const LONG_WORDS = WORD_BANK.filter((w) => w.length >= 6);

/**
 * Generates a queue of strictly 3-4 letter words (used by Tiny Words helper).
 */
export function generateShortWordQueue(count: number): string[] {
  if (count <= 0 || TINY_WORDS.length === 0) return [];
  const queue: string[] = [];
  let lastWord = '';
  for (let i = 0; i < count; i++) {
    let pick = TINY_WORDS[Math.floor(Math.random() * TINY_WORDS.length)];
    if (pick === lastWord && TINY_WORDS.length > 1) {
      pick = TINY_WORDS[(TINY_WORDS.indexOf(pick) + 1) % TINY_WORDS.length];
    }
    queue.push(pick);
    lastWord = pick;
  }
  return queue;
}

/**
 * Generates a randomized queue of English words from the dictionary word bank.
 * When `preferLong` is true, weights 6-10 letter words much more heavily.
 */
export function generateWordQueue(count: number, preferLong = false): string[] {
  if (count <= 0) return [];

  const queue: string[] = [];
  let lastWord = '';

  for (let i = 0; i < count; i++) {
    const useLongPool = preferLong
      ? Math.random() < 0.78 && LONG_WORDS.length > 0
      : Math.random() < 0.42 && LONG_WORDS.length > 0;

    const pool = useLongPool ? LONG_WORDS : SHORT_OR_MED_WORDS;
    let pick = pool[Math.floor(Math.random() * pool.length)];

    // Avoid immediate duplicate words
    if (pick === lastWord && pool.length > 1) {
      pick = pool[(pool.indexOf(pick) + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length];
    }

    queue.push(pick);
    lastWord = pick;
  }

  return queue;
}
