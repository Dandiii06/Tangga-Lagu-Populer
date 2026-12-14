import { SortStrategy, ranksBefore } from './SortStrategy.js';

/**
 * Insertion Sort (ITERATIF). Stabil, in-place, O(1) memori tambahan.
 *
 * Kompleksitas waktu:
 *   best    : O(n)    -> data sudah terurut, tiap elemen hanya dibandingkan 1x
 *   average : O(n^2)
 *   worst   : O(n^2)  -> data terurut terbalik, tiap elemen digeser sampai awal
 */
export class InsertionSort extends SortStrategy {
  get id() { return 'insertion'; }
  get label() { return 'Insertion Sort'; }
  get paradigm() { return 'iteratif'; }
  get complexity() { return { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)' }; }

  run(items) {
    const a = items;
    let comparisons = 0;

    for (let i = 1; i < a.length; i++) {
      const key = a[i];
      let j = i - 1;

      // geser elemen yang "harus berada sesudah" key ke kanan
      while (j >= 0) {
        comparisons++;
        if (!ranksBefore(key, a[j])) break;
        a[j + 1] = a[j];
        j--;
      }
      a[j + 1] = key;
    }

    return { sorted: a, comparisons };
  }
}
