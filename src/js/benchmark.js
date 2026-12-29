import { buildScenario, isSortedDescending, SCENARIOS } from './scenarios.js';
import { allStrategies } from './strategies/index.js';

/**
 * Pengukuran running time.
 *
 * Yang diukur HANYA pemanggilan strategy.run(...). Penyalinan data, pembuatan skenario,
 * verifikasi hasil, dan render UI dilakukan di luar jendela performance.now().
 *
 * Agar akurat pada n kecil (waktu < 1 ms dan timer browser dibulatkan), beberapa
 * eksekusi dikelompokkan dalam satu "batch" lalu waktunya dibagi jumlah batch.
 * Setiap sampel = rata-rata waktu per eksekusi dalam satu batch; hasil akhir = median sampel.
 */

export const DEFAULT_SIZES = [100, 200, 400, 600, 800, 1000];

function timeBatch(strategy, base, batch) {
  const copies = new Array(batch);
  for (let i = 0; i < batch; i++) copies[i] = base.slice();   // di luar pengukuran

  const t0 = performance.now();
  for (let i = 0; i < batch; i++) strategy.run(copies[i]);
  const t1 = performance.now();
  return t1 - t0;
}

function median(values) {
  // Insertion sort sederhana (dilarang memakai Array.sort walau untuk statistik)
  const v = values.slice();
  for (let i = 1; i < v.length; i++) {
    const key = v[i];
    let j = i - 1;
    while (j >= 0 && v[j] > key) { v[j + 1] = v[j]; j--; }
    v[j + 1] = key;
  }
  const mid = v.length >> 1;
  return v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2;
}

function summarizeSamples(samples, comparisons, batch) {
  const sum = samples.reduce((s, x) => s + x, 0);
  return {
    medianMs: median(samples),
    meanMs: sum / samples.length,
    minMs: Math.min(...samples),
    comparisons,
    batch,
  };
}

function calcBatchSize(pilot, targetMs, maxBatch) {
  return Math.min(maxBatch, Math.max(1, Math.ceil(targetMs / Math.max(pilot, 0.0005))));
}

function validateRepeats(repeats) {
  const count = Number(repeats);
  if (!Number.isInteger(count) || count < 1) {
    throw new Error('Jumlah pengulangan (repeats) harus berupa bilangan bulat minimal 1.');
  }
  return count;
}

function throwIfAborted(signal) {
  if (signal?.aborted) {
    const err = new Error('Benchmark dibatalkan.');
    err.name = 'AbortError';
    throw err;
  }
}

/**
 * Ukur satu strategi pada satu data uji.
 * @returns {{medianMs:number, meanMs:number, minMs:number, comparisons:number, batch:number}}
 */
export function measure(strategy, base, { repeats = 9, targetMs = 3, maxBatch = 500 } = {}) {
  const repeatCount = validateRepeats(repeats);

  // verifikasi kebenaran hasil + hitung perbandingan (di luar pengukuran)
  const check = strategy.run(base.slice());
  if (check.sorted.length !== base.length || !isSortedDescending(check.sorted)) {
    throw new Error(`${strategy.label} menghasilkan urutan yang salah.`);
  }

  // pemanasan JIT + pilot untuk menentukan ukuran batch
  let lastWarmupMs = 0;
  for (let i = 0; i < 3; i++) lastWarmupMs = timeBatch(strategy, base, 1);
  const pilot = lastWarmupMs >= targetMs ? lastWarmupMs : timeBatch(strategy, base, 5) / 5;
  const batch = calcBatchSize(pilot, targetMs, maxBatch);

  const samples = [];
  for (let r = 0; r < repeatCount; r++) samples.push(timeBatch(strategy, base, batch) / batch);

  return summarizeSamples(samples, check.comparisons, batch);
}

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

/**
 * Versi asinkron measure() yang memberi kesempatan UI melakukan repaint
 * di luar jendela pengukuran agar tab browser tidak freeze saat n & repeats besar.
 */
export async function measureAsync(strategy, base, {
  repeats = 9,
  targetMs = 3,
  maxBatch = 500,
  yieldIntervalMs = 16,
  onSample = () => {},
  signal,
} = {}) {
  const repeatCount = validateRepeats(repeats);
  throwIfAborted(signal);
  let lastYield = performance.now();

  // verifikasi kebenaran hasil + hitung perbandingan (di luar pengukuran)
  const check = strategy.run(base.slice());
  if (check.sorted.length !== base.length || !isSortedDescending(check.sorted)) {
    throw new Error(`${strategy.label} menghasilkan urutan yang salah.`);
  }
  if (performance.now() - lastYield >= yieldIntervalMs) {
    await tick();
    throwIfAborted(signal);
    lastYield = performance.now();
  }

  // pemanasan JIT + pilot adaptif (hindari pilot 5x jika 1 eksekusi sudah >= targetMs)
  let lastWarmupMs = 0;
  for (let i = 0; i < 3; i++) {
    throwIfAborted(signal);
    lastWarmupMs = timeBatch(strategy, base, 1);
    if (performance.now() - lastYield >= yieldIntervalMs) {
      await tick();
      throwIfAborted(signal);
      lastYield = performance.now();
    }
  }
  throwIfAborted(signal);
  const pilot = lastWarmupMs >= targetMs ? lastWarmupMs : timeBatch(strategy, base, 5) / 5;
  if (performance.now() - lastYield >= yieldIntervalMs) {
    await tick();
    throwIfAborted(signal);
    lastYield = performance.now();
  }
  const batch = calcBatchSize(pilot, targetMs, maxBatch);

  const samples = [];
  for (let r = 0; r < repeatCount; r++) {
    throwIfAborted(signal);
    samples.push(timeBatch(strategy, base, batch) / batch);
    if (performance.now() - lastYield >= yieldIntervalMs) {
      onSample({ sampleIndex: r + 1, repeats: repeatCount, batch });
      await tick();
      throwIfAborted(signal);
      lastYield = performance.now();
    }
  }

  return summarizeSamples(samples, check.comparisons, batch);
}

/**
 * Jalankan seluruh kombinasi ukuran x skenario x algoritma.
 * Algoritma yang berbeda diuji pada DATA YANG SAMA agar perbandingan adil.
 *
 * @returns {Promise<object[]>} baris hasil { algorithm, paradigm, scenario, n, medianMs, meanMs, minMs, comparisons }
 */
export async function runSuite({
  dataset,
  sizes = DEFAULT_SIZES,
  scenarios = Object.keys(SCENARIOS),
  repeats = 9,
  seed = 2026,
  bestFraction = 0.01,
  onProgress = () => {},
  signal,
}) {
  const repeatCount = validateRepeats(repeats);
  if (!Array.isArray(dataset) || dataset.length === 0) {
    throw new Error('Dataset kosong.');
  }
  const strategies = allStrategies();
  const results = [];
  const total = sizes.length * scenarios.length * strategies.length;
  let done = 0;

  for (const scenario of scenarios) {
    for (const n of sizes) {
      throwIfAborted(signal);
      const base = buildScenario(dataset, n, scenario, { seed, bestFraction });
      for (const strategy of strategies) {
        throwIfAborted(signal);
        onProgress({ done, total, scenario, n, algorithm: strategy.label, phase: 'start', sample: 0, repeats: repeatCount });
        await tick();                                           // tampilkan status sebelum mulai ukur
        throwIfAborted(signal);
        const m = await measureAsync(strategy, base, {
          repeats: repeatCount,
          signal,
          onSample: ({ sampleIndex, repeats: totalRepeats, batch }) => {
            onProgress({
              done,
              total,
              scenario,
              n,
              algorithm: strategy.label,
              phase: 'sample',
              sample: sampleIndex,
              repeats: totalRepeats,
              batch,
            });
          },
        });
        results.push({
          algorithm: strategy.id,
          label: strategy.label,
          paradigm: strategy.paradigm,
          scenario,
          n,
          medianMs: m.medianMs,
          meanMs: m.meanMs,
          minMs: m.minMs,
          comparisons: m.comparisons,
        });
        done++;
        onProgress({ done, total, scenario, n, algorithm: strategy.label, phase: 'done', sample: repeatCount, repeats: repeatCount });
        await tick();                                           // beri kesempatan UI update
        throwIfAborted(signal);
      }
    }
  }
  return results;
}

/**
 * Eksponen pertumbuhan empiris: kemiringan regresi linear pada skala log-log
 * dari metrik terhadap n. Mendekati 1 => ~linear / n log n, mendekati 2 => kuadratik.
 */
export function growthExponent(points) {
  const pts = points.filter((p) => p.x > 0 && p.y > 0).map((p) => [Math.log(p.x), Math.log(p.y)]);
  if (pts.length < 2) return NaN;
  const n = pts.length;
  const sx = pts.reduce((s, p) => s + p[0], 0);
  const sy = pts.reduce((s, p) => s + p[1], 0);
  const sxx = pts.reduce((s, p) => s + p[0] * p[0], 0);
  const sxy = pts.reduce((s, p) => s + p[0] * p[1], 0);
  const denom = n * sxx - sx * sx;
  if (denom === 0) return NaN;
  return (n * sxy - sx * sy) / denom;
}

/** Rangkum eksponen pertumbuhan per (algoritma, skenario) untuk metrik tertentu. */
export function summarizeGrowth(results, metric = 'medianMs') {
  const groups = new Map();
  for (const r of results) {
    const key = `${r.algorithm}|${r.scenario}`;
    if (!groups.has(key)) groups.set(key, { algorithm: r.algorithm, label: r.label, scenario: r.scenario, pts: [] });
    groups.get(key).pts.push({ x: r.n, y: r[metric] });
  }
  return [...groups.values()].map((g) => ({
    algorithm: g.algorithm,
    label: g.label,
    scenario: g.scenario,
    exponent: growthExponent(g.pts),
  }));
}

export function resultsToCSV(results) {
  const head = ['algorithm', 'paradigm', 'scenario', 'n', 'median_ms', 'mean_ms', 'min_ms', 'comparisons'];
  const lines = [head.join(',')];
  for (const r of results) {
    lines.push([r.algorithm, r.paradigm, r.scenario, r.n,
      r.medianMs.toFixed(6), r.meanMs.toFixed(6), r.minMs.toFixed(6), r.comparisons].join(','));
  }
  return lines.join('\n');
}
