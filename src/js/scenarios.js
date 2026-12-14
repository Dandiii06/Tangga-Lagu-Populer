import { MergeSort } from './strategies/MergeSort.js';

/**
 * Pembuat data uji dari dataset asli.
 *
 * Skenario (urutan target = popularitas menurun):
 *   average : sampel acak dari dataset (urutan acak)
 *   best    : data yang sudah terurut menurun + sebagian kecil data baru ditambahkan di akhir
 *             (kasus "pembaruan inkremental" pada soal)
 *   worst   : data terurut TERBALIK (menaik) -> setiap elemen harus bergeser ke posisi awal
 *
 * Persiapan data (termasuk mengurutkan untuk membuat skenario) memakai Merge Sort buatan
 * sendiri dan dilakukan DI LUAR bagian yang diukur waktunya.
 */

export const SCENARIOS = {
  best:    { id: 'best',    label: 'Best case (hampir terurut)' },
  average: { id: 'average', label: 'Average case (acak)' },
  worst:   { id: 'worst',   label: 'Worst case (terurut terbalik)' },
};

/** PRNG deterministik (mulberry32) agar hasil bisa direproduksi. */
export function createRng(seed = 2026) {
  let s = seed >>> 0;
  return function rng() {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Ambil n data dari dataset.
 *  - n <= ukuran dataset: sampling tanpa pengembalian (partial Fisher-Yates)
 *  - n >  ukuran dataset: bootstrap (sampling dengan pengembalian) dari data asli
 */
export function sampleTracks(dataset, n, rng) {
  if (n > dataset.length) {
    const out = new Array(n);
    for (let i = 0; i < n; i++) out[i] = dataset[Math.floor(rng() * dataset.length)];
    return out;
  }
  const idx = new Int32Array(dataset.length);
  for (let i = 0; i < idx.length; i++) idx[i] = i;
  const out = new Array(n);
  for (let i = 0; i < n; i++) {
    const j = i + Math.floor(rng() * (idx.length - i));
    const tmp = idx[i]; idx[i] = idx[j]; idx[j] = tmp;
    out[i] = dataset[idx[i]];
  }
  return out;
}

function sortedDescending(items) {
  return new MergeSort().run(items.slice()).sorted;
}

/**
 * @param {object[]} dataset        seluruh lagu dari dataset
 * @param {number}   n              ukuran data uji
 * @param {'best'|'average'|'worst'} scenario
 * @param {object}   [opts]
 * @param {number}   [opts.seed=2026]
 * @param {number}   [opts.bestFraction=0.01]  porsi data baru di akhir untuk best case
 * @returns {object[]} array baru berisi n lagu sesuai skenario
 */
export function buildScenario(dataset, n, scenario, opts = {}) {
  const { seed = 2026, bestFraction = 0.01 } = opts;
  // seed unik per (n) agar sampel konsisten antar-skenario dan antar-algoritma
  const rng = createRng(seed + n);
  const sample = sampleTracks(dataset, n, rng);

  switch (scenario) {
    case 'average':
      return sample;

    case 'worst': {
      const desc = sortedDescending(sample);
      const asc = new Array(n);
      for (let i = 0; i < n; i++) asc[i] = desc[n - 1 - i];
      return asc;
    }

    case 'best': {
      const fresh = Math.min(n - 1, Math.max(1, Math.round(n * bestFraction)));
      const head = sortedDescending(sample.slice(0, n - fresh));
      return head.concat(sample.slice(n - fresh));
    }

    default:
      throw new Error(`Skenario tidak dikenal: ${scenario}`);
  }
}

/** Cek apakah array sudah terurut menurun berdasarkan popularitas. */
export function isSortedDescending(items) {
  for (let i = 1; i < items.length; i++) {
    if (items[i - 1].popularity < items[i].popularity) return false;
  }
  return true;
}
