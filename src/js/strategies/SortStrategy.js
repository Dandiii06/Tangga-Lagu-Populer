/**
 * Kontrak (interface) Strategy Pattern untuk semua algoritma pengurutan.
 *
 * Seluruh algoritma menerima array objek lagu `{ trackName, artists, albumName, popularity }`
 * dan mengurutkannya dari popularitas TERTINGGI ke TERENDAH (urutan chart).
 *
 * run(items)
 *   - `items` adalah salinan kerja milik pemanggil (boleh diubah/dimutasi).
 *   - mengembalikan { sorted, comparisons } dengan `sorted` berupa array terurut.
 *   - `comparisons` = jumlah pemanggilan perbandingan antar-elemen.
 */
export class SortStrategy {
  /** id singkat, dipakai di UI dan file hasil */
  get id() { throw new Error('id belum diimplementasikan'); }
  /** nama tampilan */
  get label() { throw new Error('label belum diimplementasikan'); }
  /** "iteratif" | "rekursif" */
  get paradigm() { throw new Error('paradigm belum diimplementasikan'); }
  /** kompleksitas teoritis { best, average, worst } */
  get complexity() { throw new Error('complexity belum diimplementasikan'); }

  /* eslint-disable-next-line no-unused-vars */
  run(items) { throw new Error('run() belum diimplementasikan'); }
}

/**
 * Predikat urutan chart: true jika `a` harus berada SEBELUM `b`.
 * Strict (>) supaya elemen berpopularitas sama tidak saling bertukar -> pengurutan stabil.
 */
export function ranksBefore(a, b) {
  return a.popularity > b.popularity;
}
