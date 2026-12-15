export const WORD_BANK: readonly string[] = [
  // 3-letter words
  'ace', 'act', 'add', 'age', 'aim', 'air', 'ale', 'ant', 'ape', 'arc',
  'ark', 'arm', 'art', 'ash', 'ask', 'awe', 'axe', 'bad', 'bag', 'bar',
  'bat', 'bay', 'bed', 'bee', 'bet', 'bit', 'bow', 'box', 'boy', 'bud',
  'bug', 'bun', 'bus', 'buy', 'cab', 'cad', 'cam', 'can', 'cap', 'car',
  'cat', 'cob', 'cod', 'cog', 'cop', 'cow', 'cry', 'cub', 'cue', 'cup',
  // 4-letter words
  'able', 'acid', 'aged', 'ally', 'also', 'alto', 'arch', 'area', 'army', 'atom',
  'aura', 'auto', 'avid', 'axis', 'back', 'bail', 'bait', 'bake', 'bald', 'ball',
  'band', 'bang', 'bank', 'bard', 'bark', 'barn', 'base', 'bash', 'bask', 'bass',
  'beam', 'bean', 'bear', 'beat', 'bell', 'belt', 'bend', 'best', 'beta', 'bias',
  'bike', 'bird', 'bite', 'blip', 'blob', 'blog', 'blow', 'blue', 'blur', 'boar',
  'boat', 'body', 'boil', 'bold', 'bolt', 'bomb', 'bond', 'bone', 'book', 'boom',
  'boot', 'born', 'boss', 'both', 'bout', 'bowl', 'brew', 'brim', 'brow', 'buck',
  'buff', 'bulb', 'bulk', 'bull', 'bump', 'burn', 'burp', 'bust', 'busy', 'buzz',
  // 5-letter words
  'abyss', 'acorn', 'actor', 'acute', 'adapt', 'adept', 'admin', 'adobe', 'adopt', 'after',
  'again', 'agent', 'agile', 'aging', 'aglow', 'agony', 'ahead', 'aisle', 'alarm', 'album',
  'alert', 'algae', 'alias', 'alibi', 'alien', 'align', 'alike', 'alive', 'allay', 'alley',
  'allot', 'allow', 'alloy', 'aloft', 'alone', 'along', 'aloof', 'aloud', 'alpha', 'altar',
  'alter', 'amaze', 'amber', 'amble', 'amend', 'amiss', 'among', 'ample', 'amply', 'amuse',
  'angel', 'anger', 'angle', 'angry', 'angst', 'anime', 'ankle', 'annex', 'annoy', 'antic',
  'anvil', 'aorta', 'apart', 'aphid', 'apple', 'apply', 'apron', 'aptly', 'arbor', 'ardor',
  'arena', 'argue', 'arise', 'armor', 'aroma', 'arose', 'array', 'arrow', 'arson', 'artsy',
  // 6-letter words
  'abacus', 'abduct', 'abound', 'abrupt', 'absent', 'absorb', 'absurd', 'accent', 'accept', 'access',
  'accord', 'accrue', 'accuse', 'across', 'acting', 'action', 'active', 'actual', 'adagio', 'adjust',
  'admire', 'advent', 'adverb', 'advice', 'advise', 'aerial', 'affair', 'affect', 'affirm', 'afford',
  'afloat', 'afraid', 'agency', 'agenda', 'agreed', 'ailing', 'aiming', 'airway', 'akimbo', 'albino',
  'alcove', 'alerts', 'alibis', 'aliens', 'allege', 'allied', 'allude', 'allure', 'almond', 'almost',
  'alpine', 'always', 'amazed', 'amazon', 'ambled', 'ambush', 'amends', 'amount', 'amused', 'anchor',
  'arcane', 'arcade', 'archer', 'arctic', 'ardent', 'argent', 'astral', 'asylum', 'atomic', 'attire',
  // 7-letter words
  'alchemy', 'allegro', 'amateur', 'ambient', 'amplify', 'anagram', 'ancient', 'android', 'anemone', 'anomaly',
  'antenna', 'antique', 'apricot', 'aquatic', 'archive', 'arsenal', 'article', 'artisan', 'artwork', 'asphalt',
  'assault', 'atelier', 'athlete', 'auction', 'audible', 'augment', 'aurorae', 'aussie', 'authors', 'avenues',
  'average', 'awesome', 'azimuth', 'baboon', 'backdrop', 'balance', 'balcony', 'ballast', 'balloon', 'bamboo',
  'bandage', 'bandana', 'banquet', 'bantam', 'bargain', 'barrage', 'barrier', 'battery', 'bazaar', 'beacons',
  // 8-letter words
  'absolute', 'abstract', 'academic', 'accurate', 'achieved', 'acoustic', 'activate', 'adaptive', 'adjacent', 'adjusted',
  'admiring', 'adrenalin', 'advanced', 'advocate', 'aerobics', 'affinity', 'aftermath', 'agitated', 'airborne', 'alacrity',
  'alchemist', 'algorithm', 'allegory', 'alliance', 'alligator', 'alphabet', 'altitude', 'amethyst', 'amplified', 'anchored',
  'animated', 'annotate', 'announce', 'answered', 'antidote', 'anything', 'anywhere', 'aperture', 'appetite', 'applause',
  'approach', 'approval', 'aquarium', 'arboreal', 'archived', 'argument', 'armchair', 'aromatic', 'arranged', 'artifact',
  // 9-10 letter words
  'abundance', 'accelerate', 'accessible', 'accomplish', 'accordion', 'accumulate', 'accusation', 'achievable', 'acrobatics', 'activation',
  'adaptation', 'additional', 'adjustable', 'admiration', 'adrenaline', 'advantaged', 'adventures', 'afterglow', 'aggression', 'alchemists',
  'algorithms', 'allegiance', 'alligators', 'allocation', 'alphabets', 'altogether', 'ambassador', 'ambiguity', 'ambitious', 'amusement',
  'analytical', 'ancestors', 'animations', 'anniversary', 'annotated', 'anonymous', 'antarctica', 'antecedent', 'anticipate', 'apologetic',
  'apparatus', 'apparently', 'appearance', 'appetizing', 'applauding', 'applicable', 'appreciate', 'apprentice', 'aquamarine', 'archipelago',
  'architects', 'arithmetic', 'artillery', 'ascendance', 'aspiration', 'assembling', 'assessment', 'assignment', 'assistance', 'associate',
  'astonished', 'astronomer', 'atmosphere', 'attachment', 'attainable', 'attendance', 'attraction', 'attributes', 'auditorium', 'augmented',
  'authentic', 'autobiography', 'automated', 'avalanche', 'background', 'backsplash', 'ballistics', 'bandwagon', 'bankruptcy', 'barricades',
  'basketball', 'battlefield', 'becomingly', 'benchmark', 'beneficial', 'benevolent', 'bestseller', 'binoculars', 'biographer', 'blacksmith',
  'blistering', 'blockade', 'blueprints', 'boardwalk', 'boisterous', 'bombardment', 'bookkeeper', 'boomerang', 'borderline', 'botanicals',
  'bountiful', 'brainstorm', 'breakdance', 'breathless', 'brilliance', 'broadband', 'broadcast', 'brushstroke', 'bubblegum', 'buccaneers'
].filter((w) => w.length >= 3 && w.length <= 10);

/**
 * Generates a randomized queue of English words from the curated word bank.
 * When `preferLong` is true, weights 6-10 letter words much more heavily.
 */
export function generateWordQueue(count: number, preferLong = false): string[] {
  if (count <= 0) return [];

  const shortOrMed = WORD_BANK.filter((w) => w.length <= 5);
  const longWords = WORD_BANK.filter((w) => w.length >= 6);

  const queue: string[] = [];
  let lastWord = '';

  for (let i = 0; i < count; i++) {
    const useLongPool = preferLong
      ? Math.random() < 0.78 && longWords.length > 0
      : Math.random() < 0.42 && longWords.length > 0;

    const pool = useLongPool ? longWords : shortOrMed;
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
