// Bundle size budget for the BUILT app (run `npm run build` first, then `npm run size`).
// Fails when a JS chunk grows past its gzip budget, so a regression shows up in CI instead of in
// the bench's load time. Raise a budget deliberately, in the same commit that needs the room.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const DIR = 'dist/assets';
/** gzip budgets in kB, by chunk name (the part before the content hash). */
const BUDGETS: Record<string, number> = {
  app: 160, // main bench bundle (~145 kB at the time of writing)
  boardCreator: 32,
  connectivity: 32,
  main: 22, // homepage
  solveWorker: 40,
};
const DEFAULT_BUDGET = 20;

const kb = (n: number) => n / 1024;
let failed = 0;
const rows: string[] = [];
for (const file of readdirSync(DIR).filter((f) => f.endsWith('.js')).sort()) {
  const name = file.replace(/-[\w-]{8}\.js$/, '');
  const gz = kb(gzipSync(readFileSync(join(DIR, file))).length);
  const budget = BUDGETS[name] ?? DEFAULT_BUDGET;
  const over = gz > budget;
  if (over) failed++;
  rows.push(`${over ? 'OVER' : '  ok'}  ${name.padEnd(16)} ${gz.toFixed(1).padStart(6)} kB gz  (budget ${budget} kB)`);
}
console.log(rows.join('\n'));
if (failed) {
  console.error(`SIZE BUDGET FAILED: ${failed} chunk(s) over budget`);
  process.exit(1);
}
console.log('SIZE BUDGET PASSED');
