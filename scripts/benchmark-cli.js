// Benchmark tanpa UI (Node). Hasil disimpan ke results/benchmark-node.json dan results/benchmark-node.csv
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tracksFromCSV } from '../src/js/dataLoader.js';
import { runSuite, summarizeGrowth, resultsToCSV, DEFAULT_SIZES } from '../src/js/benchmark.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const text = await readFile(resolve(root, 'src/data/spotify_tracks.csv'), 'utf8');
const dataset = tracksFromCSV(text);
console.log(`Dataset: ${dataset.length} lagu`);

const results = await runSuite({
  dataset,
  sizes: DEFAULT_SIZES,
  onProgress: ({ done, total }) => process.stdout.write(`\r${done}/${total}`),
});
console.log('');

const growthTime = summarizeGrowth(results, 'medianMs');
const growthCmp = summarizeGrowth(results, 'comparisons');
console.table(results.map((r) => ({ algo: r.algorithm, scenario: r.scenario, n: r.n, ms: +r.medianMs.toFixed(4), cmp: r.comparisons })));
console.table(growthTime.map((g, i) => ({ algo: g.algorithm, scenario: g.scenario, exp_time: +g.exponent.toFixed(2), exp_cmp: +growthCmp[i].exponent.toFixed(2) })));

await mkdir(resolve(root, 'results'), { recursive: true });
await writeFile(resolve(root, 'results/benchmark-node.json'), JSON.stringify({ results, growthTime, growthCmp }, null, 2));
await writeFile(resolve(root, 'results/benchmark-node.csv'), resultsToCSV(results));
console.log('Tersimpan di results/');
