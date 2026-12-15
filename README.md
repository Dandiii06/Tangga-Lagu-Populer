# Tangga Lagu Populer: Insertion Sort vs Merge Sort pada Dataset Spotify

Tugas Besar Analisis Kompleksitas Algoritma (SE-49-04). Studi kasus nomor 10: *Fitur Urutkan Lagu berdasarkan Popularitas (aplikasi streaming musik)*.

## Anggota Kelompok

| NIM | Nama Lengkap | Peran |
<<<<<<< HEAD
| 103022500114 | Rizki Dandi Saputra (Ketua) | Brainstorming, Create Readme, buat algoritma, tampilan |
| 103022530019 | Fawwaz Azizi Zilulloh  | Brainstorming, Create Readme,  |
=======
|---|---|---|
| 103022500114 | Rizki Dandi Saputra (Ketua) | Brainstorming, Create Readme, buat algoritma insertion, tampilan |
| 103022530019 | Fawwaz Azizi Zilulloh  | Brainstorming, Create Readme, buat algoritma merge |
>>>>>>> 69bbac137aa7ed5b6c900ff0c0c5dafb936347fc

## 1. Deskripsi Studi Kasus

Sebuah aplikasi streaming musik ingin menampilkan **chart lagu terpopuler**: pengguna mengurutkan daftar lagu berdasarkan skor `popularity` (0–100) dari yang tertinggi, lalu melihat tren musik terkini.

Data yang dipakai adalah **Spotify Tracks Dataset** ([Kaggle, maharshipandya](https://www.kaggle.com/datasets/maharshipandya/-spotify-tracks-dataset)): 114.000 lagu. Kolom yang dipakai: `popularity` (kunci pengurutan), serta `track_name`, `artists`, `album_name` sebagai data pendukung.

Karakteristik data yang memengaruhi analisis:

- `popularity` bertipe bilangan bulat 0–100 dengan hanya **101 nilai berbeda**, jadi sangat banyak nilai kembar (16.020 lagu bernilai 0). Karena itu kedua algoritma dibuat **stabil**: lagu berpopularitas sama tidak saling bertukar.
- Data aslinya tidak terurut, sehingga cocok untuk skenario *average case*. Skenario *best* dan *worst* dibuat dari sampel data asli.

Tugasnya: mengimplementasikan **Insertion Sort (iteratif)** dan **Merge Sort (rekursif)** sendiri (tanpa `Array.sort()` atau library), lalu membandingkan efisiensinya secara teori dan empiris.

## 2. Algoritma yang Dipilih dan Relevansinya

### Insertion Sort (iteratif)

Elemen diambil satu per satu dari bagian belum terurut, lalu disisipkan ke posisi yang tepat pada bagian yang sudah terurut dengan menggeser elemen yang lebih rendah popularitasnya ke kanan.

- Waktu: **O(n)** best case (data sudah terurut), **O(n²)** average dan worst case.
- Memori tambahan O(1), in-place, stabil.
- Relevansi: chart musik sering **diperbarui sedikit-sedikit** (beberapa lagu baru masuk ke daftar yang sudah terurut). Pada kondisi ini Insertion Sort mendekati linear dan tidak butuh memori tambahan.

### Merge Sort (rekursif)

Daftar dibagi dua secara rekursif sampai tersisa satu elemen, lalu dua bagian terurut digabung kembali.

- Relasi rekurens: `T(n) = 2T(n/2) + Θ(n)`. Menurut Teorema Master (kasus 2, a=2, b=2, f(n)=Θ(n)) hasilnya **Θ(n log n)** pada best, average, dan worst case.
- Memori tambahan O(n), stabil.
- Relevansi: saat chart harus **dibangun ulang dari nol** untuk ribuan lagu atau urutan awalnya tidak diketahui, Merge Sort memberi waktu yang terjamin.

Kedua algoritma diakses lewat satu kontrak `SortStrategy` (**Strategy Pattern**), jadi dapat saling ditukar tanpa mengubah kode pemanggil:

```js
const strategy = createStrategy('insertion'); // atau 'merge'
const { sorted, comparisons } = strategy.run(salinanData);
```

## 3. Cara Menjalankan

Prasyarat: **Node.js 18 atau lebih baru**. Tidak ada dependensi yang perlu di-install.

```bash
git clone <URL-REPO-ANDA>
cd <nama-repo>
npm start
```

Buka **http://localhost:5173**. Aplikasi harus dibuka lewat server lokal (bukan klik dua kali `index.html`) karena browser memblokir `fetch()` file CSV dari `file://`. Alternatif tanpa Node: `cd src && python3 -m http.server 5173`.

Perintah lain:

| Perintah | Fungsi |
|---|---|
| `npm test` | Menjalankan 9 tes (kebenaran urutan, stabilitas, jumlah perbandingan, skenario data) |
| `npm run benchmark` | Benchmark tanpa UI di Node, hasil di `results/benchmark-node.*` |
| `python3 scripts/capture.py` | Membuat ulang screenshot dan grafik README dari aplikasi (butuh `pip install playwright` dan server berjalan) |

### Struktur proyek

```
├── README.md
├── docs/ADR-001-pemilihan-algoritma-pengurutan.md
├── screenshots/                  → gambar untuk README (grafik dan tampilan aplikasi)
├── results/                      → data mentah hasil benchmark (JSON/CSV)
├── scripts/                      → server lokal, benchmark CLI, pembuat screenshot
├── tests/sort.test.js
└── src/
    ├── index.html
    ├── css/style.css
    ├── data/spotify_tracks.csv   → dataset asli, 4 kolom yang dipakai
    └── js/
        ├── app.js                → UI
        ├── dataLoader.js         → parser CSV
        ├── scenarios.js          → sampling/bootstrap + pembuat skenario best/average/worst
        ├── benchmark.js          → pengukuran waktu dan eksponen pertumbuhan
        ├── charts.js             → grafik canvas
        └── strategies/           → SortStrategy, InsertionSort, MergeSort
```

## 4. Tampilan Aplikasi

**Fitur urutkan chart.** Pengguna memilih algoritma, jumlah lagu, dan kondisi data. Aplikasi menampilkan waktu eksekusi, jumlah perbandingan, kompleksitas teoritis untuk kondisi itu, dan 20 lagu teratas.

![Merge Sort pada 1000 lagu acak](screenshots/01-urutkan-merge-sort.png)

Insertion Sort pada data terurut terbalik (kondisi terburuk) membutuhkan ratusan ribu perbandingan untuk 1000 lagu:

![Insertion Sort worst case](screenshots/02-urutkan-insertion-worst.png)

> Waktu pada satu kali klik "Urutkan" mencakup efek pemanasan JIT dan bisa berubah-ubah. Angka yang dipakai untuk analisis berasal dari tab **Uji performa**, yang memakai pemanasan, batch, dan median.

**Uji performa.** Menjalankan semua kombinasi ukuran × kondisi data × algoritma (di sini 6 × 3 × 2 = 36 pengukuran), menggambar grafik, dan menampilkan eksponen pertumbuhan empiris.

![Tab uji performa](screenshots/03-benchmark-grafik.png)
![Tabel eksponen pertumbuhan](screenshots/04-benchmark-tabel.png)

## 5. Metodologi Pengujian

- **Data uji dari dataset asli.** Setiap ukuran n diambil dengan sampling tanpa pengembalian dari 114.000 lagu (bootstrap otomatis jika n melebihi ukuran dataset). Seed tetap (2026), jadi hasil dapat direproduksi.
- **Ukuran data:** 100, 200, 400, 600, 800, 1000 (6 ukuran).
- **Tiga kondisi data** (urutan target: popularitas menurun):
  - *Best case*: data yang sudah terurut menurun, ditambah **1%** lagu baru di akhir (pembaruan inkremental).
  - *Average case*: sampel acak.
  - *Worst case*: data terurut **menaik** (terbalik dari urutan target).
- **Kedua algoritma diuji pada data yang sama** di tiap sel pengujian.
- **Yang diukur hanya `strategy.run(...)`** dengan `performance.now()`. Penyalinan data, pembuatan skenario, verifikasi hasil, dan render UI dilakukan di luar jendela pengukuran. Data skenario disiapkan dengan Merge Sort buatan sendiri, bukan `Array.sort()`.
- **Akurasi.** Beberapa eksekusi dikelompokkan dalam satu batch (agar tidak terbatas resolusi timer), lalu hasilnya adalah **median dari 15 sampel**. Setiap hasil juga diverifikasi benar-urut sebelum diukur.
- **Jumlah perbandingan** dicatat sebagai metrik pelengkap karena tidak terpengaruh noise mesin.

Lingkungan pengukuran: Chromium 158 headless di Linux (container). Angka absolut akan berbeda di perangkat lain; yang perlu dibandingkan adalah pola dan rasionya. Ganti angka dan grafik dengan hasil dari komputer Anda sendiri jika diperlukan (jalankan tab **Uji performa**, lalu "Simpan PNG").

## 6. Grafik Perbandingan Running Time

Skala sumbu Y linear. Garis merah: Insertion Sort (iteratif), garis hijau-biru: Merge Sort (rekursif).

![Running time best case](screenshots/grafik-waktu-best.png)
![Running time average case](screenshots/grafik-waktu-average.png)
![Running time worst case](screenshots/grafik-waktu-worst.png)

Grafik jumlah perbandingan (tidak bergantung mesin):

![Perbandingan best case](screenshots/grafik-perbandingan-best.png)
![Perbandingan average case](screenshots/grafik-perbandingan-average.png)
![Perbandingan worst case](screenshots/grafik-perbandingan-worst.png)

Skala logaritmik (garis lurus dengan kemiringan berbeda memperlihatkan perbedaan orde pertumbuhan):

![Waktu worst case, skala log](screenshots/grafik-waktu-worst-log.png)

### Data hasil (median waktu dalam ms; perbandingan dalam jumlah operasi)

**Best case (hampir terurut)**

| n | Waktu Insertion | Waktu Merge | Perbandingan Insertion | Perbandingan Merge |
|---|---|---|---|---|
| 100 | 0,0006 | 0,0046 | 192 | 360 |
| 200 | 0,0008 | 0,0099 | 269 | 816 |
| 400 | 0,0026 | 0,0227 | 1.184 | 1.841 |
| 600 | 0,0044 | 0,0293 | 2.060 | 2.945 |
| 800 | 0,0096 | 0,0451 | 5.158 | 4.098 |
| 1000 | 0,0106 | 0,0480 | 5.266 | 5.098 |

**Average case (acak)**

| n | Waktu Insertion | Waktu Merge | Perbandingan Insertion | Perbandingan Merge |
|---|---|---|---|---|
| 100 | 0,0042 | 0,0040 | 2.477 | 542 |
| 200 | 0,0233 | 0,0119 | 9.711 | 1.229 |
| 400 | 0,0784 | 0,0245 | 40.859 | 2.871 |
| 600 | 0,1632 | 0,0460 | 86.400 | 4.642 |
| 800 | 0,2727 | 0,0684 | 151.960 | 6.471 |
| 1000 | 0,4571 | 0,1000 | 246.476 | 8.387 |

**Worst case (terurut terbalik)**

| n | Waktu Insertion | Waktu Merge | Perbandingan Insertion | Perbandingan Merge |
|---|---|---|---|---|
| 100 | 0,0096 | 0,0044 | 4.859 | 348 |
| 200 | 0,0373 | 0,0098 | 19.402 | 846 |
| 400 | 0,1467 | 0,0219 | 77.864 | 2.000 |
| 600 | 0,2800 | 0,0360 | 174.782 | 3.204 |
| 800 | 0,5500 | 0,0493 | 309.642 | 4.548 |
| 1000 | 0,7250 | 0,0632 | 484.728 | 5.735 |

Data mentah lengkap: `results/benchmark-browser.json` (browser) dan `results/benchmark-node.json` / `.csv` (Node).

## 7. Kelas Kompleksitas

### Hasil analisis teori

| Algoritma | Paradigma | Best case | Average case | Worst case | Memori tambahan |
|---|---|---|---|---|---|
| Insertion Sort | Iteratif | O(n) | O(n²) | O(n²) | O(1) |
| Merge Sort | Rekursif | O(n log n) | O(n log n) | O(n log n) | O(n) |

Penurunan singkat:

- **Insertion Sort.** Loop luar berjalan n−1 kali. Pada data sudah terurut, loop dalam berhenti seketika: `C(n) = n − 1` perbandingan, jadi Θ(n). Pada data terbalik, elemen ke-i bergeser sejauh i posisi: `C(n) = 1 + 2 + … + (n−1) = n(n−1)/2`, jadi Θ(n²). Pada data acak, rata-rata setengah dari itu, tetap Θ(n²).
- **Merge Sort.** Pembagian menghasilkan 2 submasalah berukuran n/2 dan penggabungan butuh Θ(n): `T(n) = 2T(n/2) + Θ(n)`, jadi Θ(n log n) apa pun urutan datanya.

### Eksponen pertumbuhan empiris

Kemiringan regresi log-log dari hasil pengukuran terhadap n (rentang 100 sampai 1000). Sekitar 1 berarti linear atau n log n; sekitar 2 berarti kuadratik.

| Kondisi | Algoritma | Eksponen waktu | Eksponen perbandingan |
|---|---|---|---|
| Best | Insertion Sort | 1,35 | 1,59 |
| Best | Merge Sort | 1,04 | 1,16 |
| Average | Insertion Sort | 1,97 | 1,99 |
| Average | Merge Sort | 1,36 | 1,19 |
| Worst | Insertion Sort | 1,90 | 2,00 |
| Worst | Merge Sort | 1,16 | 1,22 |

Catatan pembacaan: fungsi n log n pada rentang 100–1000 secara teoritis memiliki eksponen lokal sekitar 1,18, bukan tepat 1, sehingga nilai 1,1–1,4 untuk Merge Sort sesuai dengan Θ(n log n).

## 8. Analisis Perbandingan

**Insertion Sort pada data acak dan terbalik tumbuh kuadratik, sesuai teori.** Eksponen perbandingannya 1,99 (acak) dan 2,00 (terbalik). Perbandingan pada data acak untuk n = 1000 adalah 246.476, mendekati n²/4 = 250.000, dan pada data terbalik 484.728, mendekati n(n−1)/2 = 499.500. Selisih kecilnya akibat nilai popularitas yang kembar: dengan hanya 101 nilai berbeda, sebagian elemen berhenti bergeser lebih awal karena perbandingan bersifat strict (stabil). Eksponen waktu (1,97 dan 1,90) sedikit di bawah eksponen perbandingan karena pada n kecil waktu dipengaruhi biaya tetap dan efek cache/JIT. Ketika n naik dari 100 ke 1000 (10×), waktu worst case naik sekitar 75× (0,0096 ms menjadi 0,7250 ms), mendekati 100× yang diharapkan dari n².

**Merge Sort tumbuh mendekati n log n.** Jumlah perbandingannya hanya 5.735 sampai 8.387 untuk n = 1000, sementara n log₂ n ≈ 9.966. Pada data acak, Merge Sort 4,6× lebih cepat dari Insertion Sort di n = 1000; pada data terbalik 11,5× lebih cepat. Jarak ini melebar seiring n, yang merupakan inti dari perbedaan O(n²) dan O(n log n). Grafik skala log memperlihatkan Insertion Sort berkemiringan lebih curam daripada Merge Sort.

**Merge Sort sedikit lebih cepat pada data terbalik daripada acak.** Pada data terurut (menaik atau menurun), setiap penggabungan menghabiskan salah satu sisi lebih awal sehingga perbandingannya lebih sedikit (5.735 vs 8.387 pada n = 1000), padahal kelas kompleksitasnya sama. Ini contoh bahwa Θ(n log n) menyembunyikan konstanta yang bergantung pada data.

**Best case: Insertion Sort mengungguli Merge Sort, sesuai prediksi teori.** Pada data hampir terurut, n = 1000, Insertion Sort memerlukan 0,0106 ms dibanding 0,0480 ms untuk Merge Sort (sekitar 4,5× lebih cepat), dan pada n = 100 sekitar 7,7× lebih cepat. Penyebabnya: Insertion Sort hanya menggeser elemen yang memang salah tempat, sedangkan Merge Sort tetap membagi dan menyalin seluruh data (konstanta rekursi dan array bantu). Kesimpulan ini menjadi dasar keputusan di [ADR-001](docs/ADR-001-pemilihan-algoritma-pengurutan.md).

**Catatan kejujuran pada best case.** Karena best case dibuat dengan menambahkan 1% data baru yang acak, jumlah elemen yang salah tempat ikut tumbuh bersama n (sekitar 0,01·n elemen yang masing-masing bergeser sampai n/2 posisi). Akibatnya eksponen empirisnya 1,35 (waktu) dan 1,59 (perbandingan), di antara 1 dan 2, bukan tepat 1. Ini bukan O(n) murni, tetapi kuadratik dengan koefisien sangat kecil (sekitar 0,005·n²). Untuk data yang benar-benar terurut, jumlah perbandingan Insertion Sort tepat n − 1, yang diverifikasi di `tests/sort.test.js`.

**Titik silang.** Pada data acak dengan n = 100, kedua algoritma imbang (0,0042 ms vs 0,0040 ms). Di bawah sekitar n = 100 pemilihan hampir tidak berpengaruh, dan di atasnya Merge Sort semakin unggul pada data acak. Titik silang ini bergantung pada mesin dan implementasi, namun polanya konsisten dengan teori: konstanta kecil Insertion Sort menang untuk n kecil, orde pertumbuhan Merge Sort menang untuk n besar.

**Trade-off lain.** Merge Sort membutuhkan memori tambahan O(n), sedangkan Insertion Sort O(1). Kedua algoritma stabil, penting untuk dataset ini yang punya banyak nilai popularitas kembar.

**Kesimpulan.** Hasil empiris konsisten dengan teori pada seluruh kondisi: Insertion Sort kuadratik pada data acak dan terbalik namun unggul pada data hampir terurut; Merge Sort tumbuh sekitar n log n dan stabil performanya di semua kondisi. Untuk chart musik, gunakan Insertion Sort untuk pembaruan kecil pada daftar yang sudah terurut, dan Merge Sort untuk membangun ulang chart besar.

## 9. Mini ADR

Ringkasan keputusan (rincian di [`docs/ADR-001-pemilihan-algoritma-pengurutan.md`](docs/ADR-001-pemilihan-algoritma-pengurutan.md)):

| Kondisi | Algoritma yang dipilih | Alasan |
|---|---|---|
| Pembaruan inkremental, data hampir terurut, atau n kecil (sekitar 100 ke bawah) | **Insertion Sort** | Mendekati linear, tanpa memori tambahan, konstanta kecil (4,5× lebih cepat pada n = 1000 data hampir terurut) |
| Pengurutan ulang data besar dari nol | **Merge Sort** | Terjamin O(n log n) (4,6× lebih cepat pada data acak, 11,5× pada data terbalik untuk n = 1000) |
| Kondisi data tidak diketahui | **Merge Sort** | Risiko terburuk jauh lebih kecil |

## 10. Referensi

1. Cormen, T. H., Leiserson, C. E., Rivest, R. L., & Stein, C. *Introduction to Algorithms* (edisi ke-3 atau ke-4). MIT Press. Bab 2 (Insertion Sort, Merge Sort) dan Bab 4 (Teorema Master).
2. Levitin, A. *Introduction to the Design and Analysis of Algorithms*. Pearson. Bab 2 (analisis efisiensi) dan Bab 5 (Merge Sort).
3. Pandya, M. *Spotify Tracks Dataset*. Kaggle. https://www.kaggle.com/datasets/maharshipandya/-spotify-tracks-dataset
4. MDN Web Docs. *Performance: now()*. https://developer.mozilla.org/en-US/docs/Web/API/Performance/now
5. Materi kuliah Analisis Kompleksitas Algoritma, Telkom University.
