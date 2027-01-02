export interface Zone {
  packetsPerTick: number;
  packetEnergy: number;
}

export interface SimConfig {
  width: number;
  height: number;
  packetsPerTick: number;
  packetEnergy: number;
  cellCap: number;
  founders: number;
  founderEnergy: number;
  basalCost: number;
  moveCost: number;
  eatCost: number;
  attackCost: number;
  reproduceBaseCost: number;
  /** Energy that each instruction adds to the price of reproducing, 1 if missing. Only experiments set it; files cannot. */
  lengthCost?: number;
  /** Instructions covered by each unit of upkeep, 32 if missing. Only experiments set it; files cannot. */
  upkeepStep?: number;
  /**
   * Vertical strips of equal width, west to east, each with its own packets instead of those of the whole world.
   * Only experiments set it; files cannot.
   */
  zones?: readonly Zone[];
  /** Chance that a step or a birth into another zone goes ahead, 1 if missing. Only experiments set it; files cannot. */
  crossing?: number;
  /** Chance that a birth mixes the parent with a neighbour, 0 if missing. Only experiments set it; files cannot. */
  mixRate?: number;
  /**
   * Partners come from the whole world instead of the cell next to the parent: any of the living, any of the living in
   * the zone of the parent, any of the living whose founder number is even or odd like that of the parent, the living one the fewest steps away, or the parents of the latest births, dead or not. Only experiments set it; files cannot.
   */
  mixAnywhere?: true | 'zone' | 'side' | 'nearest' | 'breeders';
  /** Only parents whose founder number is even mix; the others breed alone. Only experiments set it; files cannot. */
  mixOnly?: 'even';
  /** Chance that a birth mixes when the founder number of the parent is odd, instead of the common one. Only experiments set it; files cannot. */
  oddMixRate?: number;
  /** Mutation of the children of parents whose founder number is odd, instead of the common one. Only experiments set it; files cannot. */
  oddRates?: MutationRates;
  /** Chance that an even founder number is inherited as the next odd one, or an odd one as the even before it; 0 if missing. Only experiments set it; files cannot. */
  switchRate?: number;
  /** Chance that the child of a parent with a `dose` inherits one tenth more or one fewer, never under none or over ten; 0 if missing. Only experiments set it; files cannot. */
  doseRate?: number;
  /** The same as `doseRate` for the `afar` of the parent; 0 if missing. Only experiments set it; files cannot. */
  afarRate?: number;
  /** A child is born in a free cell at random instead of the one next to its mother, which still has to be free; or only the children of parents whose founder number is even. Only experiments set it; files cannot. */
  bornAnywhere?: true | 'even';
  /** Chance that a child that would be born far away is lost, with the energy its mother gave it; 0 if missing. Only experiments set it; files cannot. */
  farLoss?: number;
  /** Chance that a child that mixed is lost, with the energy its mother gave it; 0 if missing. Only experiments set it; files cannot. */
  mixLoss?: number;
  /**
   * With partners from the whole world or among the breeders, how many of them the parent meets before keeping the most alike; one
   * at random if missing. Only experiments set it; files cannot.
   */
  mixAmong?: number;
  /** Energy that the mother pays, up to what it has left, for each candidate that it meets after the first, with the total rounded; 0 if missing. Only experiments set it; files cannot. */
  mixCost?: number;
  /** Chance that a child has one candidate more or one fewer than it inherits, never under one; 0 if missing. Only experiments set it; files cannot. */
  amongRate?: number;
  /** The mother meets and pays as usual, but keeps the first one instead of the most alike. Only experiments set it; files cannot. */
  mixBlind?: true;
  /** With `mixAmong`, whom the mothers whose founder number is even keep, and those whose number is odd: the most alike, the least alike, the first one or the first stranger; the most alike if missing. Only experiments set it; files cannot. */
  mixKeeps?: [even: MixKeeps, odd: MixKeeps];
  /** Lines both programs up before copying the block, instead of copying it to the same place. Only experiments set it; files cannot. */
  mixAligned?: true;
  /** Children of parents whose founder number is odd get random instructions where mixing in place would have changed them. Only experiments set it; files cannot. */
  oddNoise?: true;
  maxEat: number;
  bite: number;
  instructionsPerTurn: number;
  byteMutationRate: number;
  insertRate: number;
  deleteRate: number;
  duplicateRate: number;
  /** Children that mutation makes longer or shorter than their parent lose instructions at random, or gain random ones, until they are as long. Only experiments set it; files cannot. */
  keepLength?: true;
}

/** A stranger is the first one met with fewer than `KIN` of its instructions alike, or the first of all if there is none. */
export type MixKeeps = 'like' | 'unlike' | 'first' | 'stranger';
export const KIN = 3 / 4;

export type MutationRates = Pick<SimConfig, 'byteMutationRate' | 'insertRate' | 'deleteRate' | 'duplicateRate' | 'keepLength'>;

type Kind = 'positive' | 'natural' | 'rate';

type FileKey = Exclude<keyof SimConfig, 'lengthCost' | 'upkeepStep' | 'zones' | 'crossing' | 'mixRate' | 'mixAnywhere' | 'mixOnly' | 'oddMixRate' | 'oddRates' | 'switchRate' | 'doseRate' | 'afarRate' | 'bornAnywhere' | 'farLoss' | 'mixLoss' | 'mixAmong' | 'mixCost' | 'amongRate' | 'mixBlind' | 'mixAligned' | 'oddNoise' | 'mixKeeps' | 'keepLength'>;

const KINDS: Record<FileKey, Kind> = {
  width: 'positive',
  height: 'positive',
  packetsPerTick: 'natural',
  packetEnergy: 'positive',
  cellCap: 'positive',
  founders: 'positive',
  founderEnergy: 'positive',
  basalCost: 'natural',
  moveCost: 'natural',
  eatCost: 'natural',
  attackCost: 'natural',
  reproduceBaseCost: 'natural',
  maxEat: 'positive',
  bite: 'positive',
  instructionsPerTurn: 'positive',
  byteMutationRate: 'rate',
  insertRate: 'rate',
  deleteRate: 'rate',
  duplicateRate: 'rate',
};

const RULES: Record<Kind, { ok: (n: number) => boolean; text: string }> = {
  positive: { ok: (n) => Number.isSafeInteger(n) && n >= 1, text: 'an integer >= 1' },
  natural: { ok: (n) => Number.isSafeInteger(n) && n >= 0, text: 'an integer >= 0' },
  rate: { ok: (n) => n >= 0 && n <= 1, text: 'a number between 0 and 1' },
};

export function parseConfig(value: unknown): SimConfig {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error('config must be a JSON object');
  }
  const input = value as Record<string, unknown>;
  for (const key of Object.keys(input)) {
    if (!Object.hasOwn(KINDS, key)) throw new Error(`unknown config key: ${key}`);
  }
  const config = {} as SimConfig;
  for (const key of Object.keys(KINDS) as FileKey[]) {
    if (!Object.hasOwn(input, key)) throw new Error(`missing config key: ${key}`);
    const field = input[key];
    const rule = RULES[KINDS[key]];
    if (typeof field !== 'number' || !rule.ok(field)) throw new Error(`${key} must be ${rule.text}`);
    config[key] = field;
  }
  if (config.founders > config.width * config.height) {
    throw new Error('founders must not exceed the number of cells');
  }
  return config;
}

export function withoutMutation(config: SimConfig): SimConfig {
  return { ...config, byteMutationRate: 0, insertRate: 0, deleteRate: 0, duplicateRate: 0 };
}
