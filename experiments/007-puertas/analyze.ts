/** Preregistered analysis: reads runs/007 and writes results.json next to this file. */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { binomialP } from '../stats.ts';

interface Result { job: string; sight: boolean; mutants: number; parent: string; doors: { kind: string }[] }

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const results: Result[] = readdirSync(path('../../runs/007')).filter((f) => f.endsWith('.json')).sort()
  .map((file) => JSON.parse(readFileSync(path(`../../runs/007/${file}`), 'utf8')));
const of = (kind: string) => results.filter((r) => r.job.startsWith(`${kind}-`));
if (of('young').length !== 36 || of('old').length !== 36 || of('control').length !== 3) throw new Error('incomplete runs');

const describe = (group: Result[]) => ({
  genomes: group.length, withDoor: group.filter((r) => r.doors.length > 0).length,
  doors: group.reduce((sum, r) => sum + r.doors.length, 0), mutants: group.reduce((sum, r) => sum + r.mutants, 0),
});
const old = new Map(of('old').map((r) => [r.job.split('-')[1], r.doors.length > 0]));
const pairs = of('young').map((r) => ({ young: r.doors.length > 0, old: old.get(r.job.split('-')[1])! }));
const onlyYoung = pairs.filter((p) => p.young && !p.old).length;
const onlyOld = pairs.filter((p) => !p.young && p.old).length;
const summary = {
  control: of('control').map((r) => ({ job: r.job, doors: r.doors.length, mutants: r.mutants })),
  young: describe(of('young')), old: describe(of('old')), onlyYoung, onlyOld, p: binomialP(onlyYoung, onlyYoung + onlyOld),
  sighted: { young: describe(of('young').filter((r) => r.sight)), old: describe(of('old').filter((r) => r.sight)) },
  sightless: { young: describe(of('young').filter((r) => !r.sight)), old: describe(of('old').filter((r) => !r.sight)) },
};
console.log(JSON.stringify(summary, null, 1));
writeFileSync(path('./results.json'), `${JSON.stringify({ summary, results }, null, 1)}\n`);
