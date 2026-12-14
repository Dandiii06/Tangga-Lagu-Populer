import { SortStrategy, ranksBefore } from './SortStrategy.js';

/**
 * Merge Sort (REKURSIF, top-down). Stabil, memori tambahan O(n).
 *
 * Relasi rekurens: T(n) = 2T(n/2) + Θ(n)  ->  Θ(n log n) pada semua kasus.
 * (Teorema Master, kasus 2: a=2, b=2, f(n)=Θ(n)).
 */
export class MergeSort extends SortStrategy {
  get id() { return 'merge'; }
  get label() { return 'Merge Sort'; }
  get paradigm() { return 'rekursif'; }
  get complexity() { return { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)' }; }

  run(items) {
    const a = items;
    const aux = new Array(a.length);
    const counter = { comparisons: 0 };

    sortRange(a, aux, 0, a.length - 1, counter);

    return { sorted: a, comparisons: counter.comparisons };
  }
}

/** Urutkan a[lo..hi] secara rekursif. */
function sortRange(a, aux, lo, hi, counter) {
  if (lo >= hi) return;                       // basis: 0 atau 1 elemen sudah terurut
  const mid = (lo + hi) >>> 1;
  sortRange(a, aux, lo, mid, counter);        // bagi: setengah kiri
  sortRange(a, aux, mid + 1, hi, counter);    // bagi: setengah kanan
  merge(a, aux, lo, mid, hi, counter);        // gabung
}

/** Gabungkan a[lo..mid] dan a[mid+1..hi] yang masing-masing sudah terurut. */
function merge(a, aux, lo, mid, hi, counter) {
  for (let k = lo; k <= hi; k++) aux[k] = a[k];

  let i = lo;
  let j = mid + 1;
  for (let k = lo; k <= hi; k++) {
    if (i > mid) {
      a[k] = aux[j++];
    } else if (j > hi) {
      a[k] = aux[i++];
    } else {
      counter.comparisons++;
      // ambil dari kanan hanya jika benar-benar harus lebih dulu -> stabil
      if (ranksBefore(aux[j], aux[i])) a[k] = aux[j++];
      else a[k] = aux[i++];
    }
  }
}
