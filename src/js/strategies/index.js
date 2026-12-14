import { InsertionSort } from './InsertionSort.js';
import { MergeSort } from './MergeSort.js';

/** Registry strategi. Menambah algoritma baru cukup mendaftarkannya di sini. */
const registry = {
  insertion: InsertionSort,
  merge: MergeSort,
};

export const strategyIds = Object.keys(registry);

export function createStrategy(id) {
  const Strategy = registry[id];
  if (!Strategy) throw new Error(`Algoritma tidak dikenal: ${id}`);
  return new Strategy();
}

export function allStrategies() {
  return strategyIds.map(createStrategy);
}
