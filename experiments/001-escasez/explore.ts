/** EXPLORATORY, not preregistered: who carries ATTACK in the final populations. */
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { readOrganisms } from '../../src/io/files.ts';
import { OP, disassemble, fromHex } from '../../src/sim/genome.ts';
import { median } from '../stats.ts';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
const { worlds } = JSON.parse(readFileSync(path('./results.json'), 'utf8')) as {
  worlds: { arm: string; seed: number; stolenShare: number }[];
};
const rows = worlds.map((world) => {
  const genomes = readOrganisms(path(`../../runs/001/${world.arm}-${world.seed}.jsonl`)).map((r) => r.genome);
  const carriers = genomes.filter((hex) => fromHex(hex).some((byte, i) => i % 3 === 0 && byte % 16 === OP.ATTACK));
  return { ...world, genomes, carriers: carriers.length / genomes.length };
});
for (const arm of ['baseline', 'scarce', 'small']) {
  const mine = rows.filter((row) => row.arm === arm);
  console.log(arm, 'median share of ATTACK carriers', median(mine.map((r) => r.carriers)).toFixed(3),
    '| worlds with majority carriers', mine.filter((r) => r.carriers > 0.5).length,
    '| worlds with theft >= 5 %', mine.filter((r) => r.stolenShare >= 0.05).length);
}
for (const { arm, seed, stolenShare, carriers, genomes } of rows.filter((r) => r.stolenShare >= 0.05)) {
  const counts = Map.groupBy(genomes, (hex) => hex);
  const [hex, copies] = [...counts].sort((x, y) => y[1].length - x[1].length)[0];
  console.log(`\n${arm} ${seed}: theft ${(100 * stolenShare).toFixed(1)} %, carriers ${carriers.toFixed(2)}, dominant ${copies.length}/${genomes.length}`);
  console.log(disassemble(fromHex(hex)).replaceAll('\n', ' | '));
}
