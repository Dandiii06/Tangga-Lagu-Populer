# ADR-001: Kapan memakai Insertion Sort dan kapan Merge Sort untuk chart lagu

- **Status:** Diterima
- **Konteks fitur:** Urutan lagu berdasarkan popularitas (aplikasi streaming musik)

## Konteks

Fitur chart harus mengurutkan lagu dari popularitas tertinggi ke terendah. Ada dua kebutuhan yang berbeda:

1. **Membangun chart dari nol** untuk ribuan lagu (data acak).
2. **Memperbarui chart secara berkala**: daftar yang sudah terurut kemarin hanya mendapat sedikit lagu baru atau perubahan skor hari ini (data hampir terurut).

Kedua algoritma sudah diimplementasikan di balik satu kontrak `SortStrategy` (Strategy Pattern), sehingga pemilihan dapat dilakukan tanpa mengubah kode pemanggil.

## Opsi

| | Insertion Sort (iteratif) | Merge Sort (rekursif) |
|---|---|---|
| Waktu best / average / worst | O(n) / O(n²) / O(n²) | O(n log n) di semua kasus |
| Memori tambahan | O(1) | O(n) |
| Stabil | Ya | Ya (dengan perbandingan strict) |
| Overhead konstan | Sangat kecil | Lebih besar (rekursi, array bantu) |

## Bukti empiris (n = 1000, median dari 15 sampel)

| Kondisi data | Insertion Sort | Merge Sort | Pemenang |
|---|---|---|---|
| Hampir terurut (1% data baru) | 0,0106 ms | 0,0480 ms | Insertion, sekitar 4,5× lebih cepat |
| Acak | 0,4571 ms | 0,1000 ms | Merge, sekitar 4,6× lebih cepat |
| Terurut terbalik | 0,7250 ms | 0,0632 ms | Merge, sekitar 11,5× lebih cepat |

Pada n = 100 data hampir terurut, Insertion Sort sekitar 7,7× lebih cepat (0,0006 ms vs 0,0046 ms). Pada data acak n = 100 keduanya imbang (0,0042 ms vs 0,0040 ms), jadi titik silang ada di sekitar n ≈ 100.

## Keputusan

- **Pembaruan inkremental / data hampir terurut / n kecil (sekitar 100 atau kurang):** pakai **Insertion Sort**. Biayanya mendekati linear, tidak butuh memori tambahan, dan konstanta kecil.
- **Pengurutan ulang data besar dari nol, atau urutan awal tidak diketahui:** pakai **Merge Sort**. Waktunya terjamin O(n log n) dan tidak runtuh pada urutan terburuk.
- Jika kondisi data tidak diketahui, default ke **Merge Sort**, karena kerugian terburuknya jauh lebih kecil daripada kerugian terburuk Insertion Sort.

## Konsekuensi

- Aplikasi menyediakan kedua algoritma sehingga pengguna dapat membandingkan langsung.
- Memilih Insertion Sort berarti menerima risiko kuadratik jika data ternyata tidak hampir terurut; pemanggil sebaiknya memeriksa seberapa terurut data (misalnya jumlah inversi kecil) sebelum memilihnya.
- Kedua algoritma stabil, jadi lagu berpopularitas sama mempertahankan urutan awalnya. Ini penting karena dataset hanya punya 101 nilai popularitas berbeda untuk 114.000 lagu.
