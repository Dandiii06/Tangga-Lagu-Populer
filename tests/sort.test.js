import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { tracksFromCSV, parseCSV } from '../src/js/dataLoader.js';
import { allStrategies } from '../src/js/strategies/index.js';
import { buildScenario, isSortedDescending, createRng } from '../src/js/scenarios.js';
import { measure, measureAsync, runSuite, growthExponent } from '../src/js/benchmark.js';

const mk = (pops) => pops.map((p, i) => ({ trackName: `t${i}`, artists: 'a', albumName: 'b', popularity: p, id: i }));

test('parseCSV menangani kutip, koma, dan baris baru di dalam field', () => {
  const rows = parseCSV('a,b\n"x, y","li""ne\n2"\n');
  assert.deepEqual(rows, [['a', 'b'], ['x, y', 'li"ne\n2']]);
});

for (const strategy of allStrategies()) {
  test(`${strategy.label}: kasus tepi`, () => {
    assert.deepEqual(strategy.run([]).sorted, []);
    assert.deepEqual(strategy.run(mk([5])).sorted.map((t) => t.popularity), [5]);
    assert.deepEqual(strategy.run(mk([1, 2, 3])).sorted.map((t) => t.popularity), [3, 2, 1]);
  });

  test(`${strategy.label}: stabil untuk popularitas sama`, () => {
    const out = strategy.run(mk([50, 70, 50, 70, 50])).sorted;
    assert.deepEqual(out.map((t) => t.id), [1, 3, 0, 2, 4]);
  });

  test(`${strategy.label}: acak 500 elemen terurut menurun dan merupakan permutasi`, () => {
    const rng = createRng(7);
    const input = mk(Array.from({ length: 500 }, () => Math.floor(rng() * 101)));
    const out = strategy.run(input.slice()).sorted;
    assert.equal(out.length, input.length);
    assert.ok(isSortedDescending(out));
    const ids = new Set(out.map((t) => t.id));
    assert.equal(ids.size, input.length);
  });
}

test('jumlah perbandingan: Insertion best = n-1, worst = n(n-1)/2', () => {
  const ins = allStrategies().find((s) => s.id === 'insertion');
  const n = 100;
  const best = ins.run(mk(Array.from({ length: n }, (_, i) => 100 - i))).comparisons;
  const worst = ins.run(mk(Array.from({ length: n }, (_, i) => i))).comparisons;
  assert.equal(best, n - 1);
  assert.equal(worst, (n * (n - 1)) / 2);
});

test('skenario dari dataset asli memiliki bentuk yang benar', async () => {
  const data = tracksFromCSV(await readFile(new URL('../src/data/spotify_tracks.csv', import.meta.url), 'utf8'));
  assert.ok(data.length > 100000);
  const worst = buildScenario(data, 300, 'worst');
  for (let i = 1; i < worst.length; i++) assert.ok(worst[i - 1].popularity <= worst[i].popularity);
  const best = buildScenario(data, 300, 'best', { bestFraction: 0.01 });
  assert.ok(isSortedDescending(best.slice(0, 297)));
  const avg = buildScenario(data, 300, 'average');
  assert.equal(avg.length, 300);
  // bootstrap saat n melebihi ukuran dataset
  assert.equal(buildScenario(data.slice(0, 50), 200, 'average').length, 200);
});

test('tracksFromCSV menolak CSV tanpa baris popularity yang valid', () => {
  assert.throws(() => tracksFromCSV('track_name,popularity\nLagu A,bukan-angka\n'), /popularity/);
});

test('validasi repeats dan growthExponent pada kasus tepi', async () => {
  const ins = allStrategies().find((s) => s.id === 'insertion');
  const sample = mk([30, 10, 20]);
  assert.throws(() => measure(ins, sample, { repeats: 0 }), /repeats/);
  assert.throws(() => measure(ins, sample, { repeats: 2.5 }), /repeats/);
  await assert.rejects(() => measureAsync(ins, sample, { repeats: 0 }), /repeats/);
  assert.ok(Number.isNaN(growthExponent([{ x: 100, y: 1 }, { x: 100, y: 2 }])));
  assert.ok(Number.isNaN(growthExponent([{ x: 100, y: 0 }, { x: 200, y: 0 }])));
});

test('runSuite dapat dibatalkan dengan AbortController', async () => {
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(
    () => runSuite({ dataset: mk([10, 20, 30, 40]), sizes: [2, 4], repeats: 3, signal: controller.signal }),
    (err) => err.name === 'AbortError',
  );
});
