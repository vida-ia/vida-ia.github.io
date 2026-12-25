/** Preregistered analysis: needs seeds 55001 to 55090 of runs/057; writes results.json next to this file. */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { equivalenceP } from '../equivalence.ts';
import { binomialP, median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
interface Moment { living: number; sterile: number; births: number }
interface Births { births: number; sterile: number }
interface Followed { moments: Moment[]; tally: Record<'fertile' | 'sterile' | 'alone', Births>; doubtful: number }
type Rule = 'none' | 'breeders' | 'anyone';
type Row = { seed: number; at: number[]; working: number } & Record<Rule, Followed>;
// Changed after running: four populations had no program that passed the test, so their worlds could not start.
const files = Array.from({ length: 90 }, (_, i) => path(`../../runs/057/${55_001 + i}.json`));
const rows = files.filter((file) => existsSync(file)).map((file): Row => JSON.parse(readFileSync(file, 'utf8')));
const RULES: Rule[] = ['none', 'breeders', 'anyone'];
const MIN_BIRTHS = 30;
const alive = rows.filter((r) => RULES.every((rule) => r[rule].moments.every((m) => m.living > 0)));
const valid = alive.filter((r) => Math.min(r.anyone.tally.fertile.births, r.anyone.tally.sterile.births) >= MIN_BIRTHS);
const share = (m: Moment) => m.sterile / m.living;
const rate = (b: Births) => (b.births ? b.sterile / b.births : 0);
/** In how many worlds a value is above zero; ties are left out. */
const above = (values: number[]) => {
  const decided = values.filter((v) => v !== 0);
  const wins = decided.filter((v) => v > 0).length;
  const some = decided.length > 0;
  return { worlds: decided.length, wins, median: median(values), p: some ? binomialP(wins, decided.length) : 1, equivalence: some ? equivalenceP(wins, decided.length, 0.2) : 1 };
};
const each = <T>(measure: (rule: Rule) => T) => Object.fromEntries(RULES.map((rule) => [rule, measure(rule)]));
/** Share of the sterile children of mixed births whose partner was sterile too. */
const fromSterile = (f: Followed) => f.tally.sterile.sterile / (f.tally.sterile.sterile + f.tally.fertile.sterile || 1);
const doubtful = (f: Followed) => f.doubtful / (f.tally.fertile.births + f.tally.sterile.births);
// Post hoc: only worlds where the test rarely fails a program that is having children, and where it accepts a fair part of the population.
const trusted = valid.filter((r) => doubtful(r.anyone) < 0.01 && doubtful(r.breeders) < 0.01 && r.working >= 0.2);
const summary = {
  notStarted: files.length - rows.length,
  alive: alive.length,
  valid: valid.length,
  // Without mixing or mutation nobody can become sterile.
  controlClean: rows.filter((r) => r.none.moments.every((m) => m.sterile === 0)).length,
  testMissesParents: median(valid.map((r) => doubtful(r.anyone))),
  worstMiss: Math.max(...valid.map((r) => doubtful(r.anyone))),
  contagious: above(valid.map((r) => rate(r.anyone.tally.sterile) - rate(r.anyone.tally.fertile))),
  mostlyFromSterile: above(valid.map((r) => fromSterile(r.anyone) - 0.5)),
  postHoc: {
    trusted: trusted.length,
    contagious: above(trusted.map((r) => rate(r.anyone.tally.sterile) - rate(r.anyone.tally.fertile))),
    mostlyFromSterile: above(trusted.map((r) => fromSterile(r.anyone) - 0.5)),
    sterileShare: each((rule) => median(trusted.map((r) => share(r[rule].moments.at(-1)!)))),
    sterileChildren: ['fertile', 'sterile'].map((_, i) => median(trusted.map((r) => rate(r.anyone.tally[i ? 'sterile' : 'fertile'])))),
    breedersFertilePartner: median(trusted.map((r) => rate(r.breeders.tally.fertile))),
    fromSterile: median(trusted.map((r) => fromSterile(r.anyone))),
    sterilePartners: median(trusted.map((r) => r.anyone.tally.sterile.births / (r.anyone.tally.sterile.births + r.anyone.tally.fertile.births))),
  },
  secondary: {
    working: median(rows.map((r) => r.working)),
    sterileShare: each((rule) => rows[0].at.map((_, i) => median(alive.map((r) => share(r[rule].moments[i]))))),
    moreThanWithBreeders: above(alive.map((r) => share(r.anyone.moments.at(-1)!) - share(r.breeders.moments.at(-1)!))),
    sterileChildren: {
      anyoneFertilePartner: median(valid.map((r) => rate(r.anyone.tally.fertile))),
      anyoneSterilePartner: median(valid.map((r) => rate(r.anyone.tally.sterile))),
      breedersFertilePartner: median(alive.map((r) => rate(r.breeders.tally.fertile))),
    },
    fromSterile: median(valid.map((r) => fromSterile(r.anyone))),
    births: each((rule) => median(alive.map((r) => r[rule].moments.at(-1)!.births))),
  },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, rows })}\n`);
