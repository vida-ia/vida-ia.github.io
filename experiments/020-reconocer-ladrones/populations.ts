/** Populations of experiments 015 and 016 that evolved without theft and were never pushed. */
const PILOTED = new Set([16001, 16002, 16003, 16004, 16009, 16013, 16014, 16020, 16026, 16032, 16041, 16044, 16054]);
const range = (first: number, count: number) => Array.from({ length: count }, (_, i) => first + i);

export const POPULATIONS = [...range(15001, 40), ...range(16001, 60)].filter((p) => !PILOTED.has(p));
