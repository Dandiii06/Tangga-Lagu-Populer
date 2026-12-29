# Tangga Lagu Populer: Insertion Sort vs Merge Sort pada Dataset Spotify

- **Mata Kuliah:** Analisis Kompleksitas Algoritma (CAK2BAB2)
- **Semester:** Ganjil 2026/2027
- **Kelas:** SE-49-04
- **Studi Kasus:** #10 Fitur Urutkan Lagu berdasarkan Popularitas (Aplikasi Streaming Musik)
- **Repositori:** `Tangga-Lagu-Populer`

Repositori ini dibuat untuk memenuhi Tugas Besar mata kuliah **Analisis Kompleksitas Algoritma (CAK2BAB2)**. Aplikasi yang dibangun adalah aplikasi web tangga lagu (_chart_) bergaya layanan streaming musik untuk mengurutkan lagu berdasarkan skor `popularity` dari **114.000 lagu** pada **Spotify Tracks Dataset**. Proyek ini membandingkan secara teoritis dan empiris efisiensi **Insertion Sort (Iteratif)** dan **Merge Sort (Rekursif)** yang diakses melalui satu kontrak bersama (**Strategy Pattern**).

---

## Anggota Kelompok

```text
+------------------------------------------------------------------------------+
|                                TIM PENGEMBANG                                |
+---------------------+----------------------+---------------------------------+
| Nama & NIM          | Modul Algoritma      | Fokus Pengerjaan                |
+---------------------+----------------------+---------------------------------+
| Rizki Dandi Saputra | Insertion Sort       | Implementasi algoritma Iteratif,|
| NIM: 103022500114   | (Iteratif)           | Brainstorming ide,              |
|                     | Merge Sort (Rekursif)| pembuatan tampilan & readme     |
+---------------------+----------------------+---------------------------------+
| Fawwaz Azizi        | Merge Sort (Rekursif)| Implementasi algoritma Rekursif,|
| Zilulloh            |                      | Brainstorming ide,              |
| NIM: 103022500114   |                      | pembuatan tampilan & readme     |
+---------------------+----------------------+---------------------------------+
```
Setiap algoritma pengurutan dipisahkan ke dalam file modul independen di dalam `src/js/strategies/` dan dihubungkan melalui satu kontrak bersama (`SortStrategy.js`), sehingga mudah diuji, ditukar, dan dipresentasikan.

---

## Deskripsi Studi Kasus

Aplikasi streaming musik perlu menampilkan **chart lagu terpopuler**, yaitu daftar lagu yang diurutkan dari skor `popularity` tertinggi ke terendah. Ada dua kebutuhan yang berbeda:

1. **Membangun chart dari nol** untuk banyak lagu yang urutannya acak.
2. **Memperbarui chart secara berkala**, yaitu daftar yang sudah terurut hanya mendapat sedikit lagu baru.

Proyek ini membandingkan pengurutan sisip iteratif (**Insertion Sort**) dengan pengurutan _divide and conquer_ rekursif (**Merge Sort**) untuk menentukan algoritma mana yang tepat pada masing-masing kebutuhan.

### User Story

> _"Sebagai pengguna aplikasi streaming musik, saya ingin mengurutkan lagu berdasarkan popularitas, sehingga saya bisa cepat melihat tren musik terkini."_

### Dataset yang Digunakan

- **Nama dataset:** Spotify Tracks Dataset
- **Sumber:** [Kaggle - Spotify Tracks Dataset (`maharshipandya/-spotify-tracks-dataset`)](https://www.kaggle.com/datasets/maharshipandya/-spotify-tracks-dataset)
- **Lokasi file lokal:** `src/data/spotify_tracks.csv`
- **Jumlah data:** **114.000 baris lagu**
- **Kolom yang digunakan (4 kolom):**
  - `popularity` sebagai kunci pengurutan (bilangan bulat 0–100).
  - `track_name` sebagai judul lagu.
  - `artists` sebagai nama artis.
  - `album_name` sebagai nama album.
- **Karakteristik data:** hanya ada **101 nilai `popularity` berbeda**, sehingga banyak nilai kembar (16.020 lagu bernilai 0). Karena itu kedua algoritma dibuat **stabil**.
- **Pengelolaan data uji:** setiap ukuran `n` diambil dengan _sampling_ tanpa pengembalian dari dataset asli menggunakan _seed_ tetap (`2026`), sehingga data uji dapat direproduksi.

### Fitur Aplikasi

- **Tab Urutkan Chart:** memilih algoritma, jumlah lagu (`2` s.d. `20.000`), kondisi data (acak, hampir terurut, terurut terbalik), dan _seed_. Aplikasi menampilkan waktu eksekusi, jumlah perbandingan, ukuran data, kompleksitas teoritis, dan **20 lagu teratas**.
- **Tab Uji Performa:** menjalankan benchmark seluruh kombinasi ukuran × kondisi × algoritma dengan ukuran data, jumlah pengulangan, persentase data baru (_best case_), dan _seed_ yang bisa diatur.
- **Grafik Interaktif:** 3 grafik (_best_, _average_, _worst_) berbasis `<canvas>` tanpa library, dengan pilihan metrik (waktu atau perbandingan) dan skala sumbu Y (linear atau logaritmik).
- **Ekspor Hasil:** unduh data sebagai CSV atau JSON dan simpan grafik sebagai PNG.
- **Pilih CSV Lain:** pengguna dapat memuat berkas CSV sendiri yang memiliki kolom `popularity` dan `track_name`.
- **100% Implementasi Manual:** pengurutan tidak memakai `Array.prototype.sort()` maupun library.

---

## Algoritma yang Dipilih dan Relevansinya

### 1. Insertion Sort (Iteratif): `src/js/strategies/InsertionSort.js`

Insertion Sort mengambil elemen satu per satu mulai indeks `1`, lalu menggeser elemen yang popularitasnya lebih rendah ke kanan sampai posisi yang tepat ditemukan. Perulangan dalam langsung berhenti (`break`) ketika elemen tidak perlu digeser lagi. Setiap perbandingan menambah penghitung `comparisons`.

- **Relevansi terhadap studi kasus:** chart musik sering diperbarui sedikit demi sedikit. Pada data yang sudah hampir terurut, Insertion Sort hanya bekerja pada elemen yang salah tempat dan hanya butuh memori tambahan $O(1)$. Pada data acak atau terbalik, waktunya tumbuh kuadratik.

### 2. Merge Sort (Rekursif): `src/js/strategies/MergeSort.js`

Merge Sort membagi rentang `lo..hi` menjadi dua bagian di `mid = (lo + hi) >>> 1`, mengurutkan masing-masing secara rekursif (basis: `lo >= hi`), lalu menggabungkannya dengan fungsi `merge()` menggunakan array bantu `aux`.

- **Relevansi terhadap studi kasus:** saat chart harus dibangun ulang dari nol atau urutan awalnya tidak diketahui, Merge Sort menjamin $\Theta(n \log n)$ pada semua kasus, dengan biaya memori tambahan $O(n)$.

### 3. Penerapan Sort Interface (Strategy Pattern): `src/js/strategies/SortStrategy.js`

- **`SortStrategy` (Base Class):** mewajibkan setiap algoritma memiliki `id`, `label`, `paradigm`, `complexity`, dan method `run(items)` yang mengembalikan `{ sorted, comparisons }`.
- **`ranksBefore(a, b)`:** aturan urutan chart bersama (`a.popularity > b.popularity`). Perbandingan _strict_ ini menjaga kestabilan.
- **`index.js` (Registry):** `createStrategy(id)` dan `allStrategies()` dipakai oleh UI, benchmark, dan tes, sehingga algoritma dapat ditukar tanpa mengubah kode pemanggil.

```js
const strategy = createStrategy('insertion'); // atau 'merge'
const { sorted, comparisons } = strategy.run(salinanData);
```

---

## Struktur Repositori

```text
Rizki_SE-49-04_Tangga-Lagu-Insertion-vs-Merge-Sort/
├── package.json                  # Skrip start, test, benchmark
├── README.md                     # Dokumentasi utama dan laporan hasil pengujian
├── .gitignore
├── docs/
│   └── ADR-001-pemilihan-algoritma-pengurutan.md
├── screenshots/                  # Screenshot UI dan grafik benchmark
├── results/
│   ├── benchmark-browser.json    # Hasil pengukuran di browser (data utama)
│   ├── benchmark-node.json       # Hasil pengukuran di Node.js
│   └── benchmark-node.csv
├── scripts/
│   ├── server.js                 # Server statis lokal (port 5173)
│   ├── benchmark-cli.js          # Benchmark tanpa UI
│   └── capture.py                # Pembuat screenshot dan grafik (Playwright)
├── tests/
│   └── sort.test.js              # 9 tes otomatis
└── src/
    ├── index.html
    ├── css/style.css
    ├── data/spotify_tracks.csv   # Dataset (4 kolom yang dipakai)
    └── js/
        ├── app.js                # Logika antarmuka
        ├── dataLoader.js         # Parser CSV
        ├── scenarios.js          # Sampling dan skenario best/average/worst
        ├── benchmark.js          # Pengukuran waktu dan eksponen pertumbuhan
        ├── charts.js             # Grafik canvas
        └── strategies/
            ├── SortStrategy.js   # Kontrak Strategy Pattern
            ├── InsertionSort.js  # Insertion Sort iteratif
            ├── MergeSort.js      # Merge Sort rekursif
            └── index.js          # Registry algoritma
```

---

## Cara Menjalankan Aplikasi

- **Bahasa / Framework:** JavaScript (ES Modules), HTML, dan CSS tanpa framework.
- **Prasyarat:** Node.js v18+. Tidak ada dependensi yang perlu di-install.

1. **Clone repositori:**

   ```bash
   git clone [ISI URL REPOSITORI]
   cd [ISI NAMA FOLDER REPOSITORI]
   ```

2. **Jalankan aplikasi:**

   ```bash
   npm start
   ```

   Buka **`http://localhost:5173`**. Aplikasi harus dibuka lewat server lokal karena browser memblokir `fetch()` CSV dari `file://`. Alternatif tanpa Node: `cd src && python3 -m http.server 5173`.

3. **Jalankan tes dan benchmark:**

   ```bash
   npm test          # 9 tes: parser CSV, kebenaran urutan, stabilitas, jumlah perbandingan, skenario data
   npm run benchmark # Benchmark di Node, hasil di results/benchmark-node.*
   ```

4. **Cara menggunakan fitur:**
   - Di tab **Urutkan chart**, pilih algoritma, isi jumlah lagu, pilih kondisi data, lalu klik **Urutkan**.
   - Di tab **Uji performa**, atur parameter lalu klik **Jalankan benchmark**. Ganti metrik atau skala untuk melihat grafik dari sudut berbeda.

---

## Screenshot Aplikasi

1. **Pengurutan chart dengan Merge Sort (data acak)**
   ![Merge Sort pada 1000 lagu acak](screenshots/01-urutkan-merge-sort.png)
   - Penjelasan: Merge Sort pada 1.000 lagu acak, menampilkan waktu eksekusi, jumlah perbandingan (8.387), kompleksitas teoritis, dan 20 lagu teratas.

2. **Pengurutan chart dengan Insertion Sort (worst case)**
   ![Insertion Sort worst case](screenshots/02-urutkan-insertion-worst.png)
   - Penjelasan: data terurut terbalik membuat Insertion Sort melakukan ratusan ribu perbandingan untuk 1.000 lagu.

3. **Uji performa: grafik**
   ![Tab uji performa](screenshots/03-benchmark-grafik.png)
   - Penjelasan: grafik hasil benchmark kedua algoritma.

4. **Uji performa: tabel eksponen pertumbuhan**
   ![Tabel eksponen pertumbuhan](screenshots/04-benchmark-tabel.png)
   - Penjelasan: eksponen pertumbuhan empiris dari regresi log-log.

> Waktu dari satu kali klik **Urutkan** dipengaruhi pemanasan JIT sehingga bisa jauh lebih besar daripada angka di tabel. Analisis memakai angka dari **Uji performa**.

---

## Metodologi Pengujian

- **Fungsi pengukur waktu:** `performance.now()`.
- **Bagian yang diukur:** hanya pemanggilan `strategy.run(...)`. Penyalinan data, pembuatan skenario, verifikasi hasil, dan render UI berada di luar pengukuran.
- **Warm-up dan pengulangan:** sebelum dicatat, dilakukan 3 eksekusi pemanasan dan 5 eksekusi _pilot_. Eksekusi lalu dikelompokkan dalam _batch_ (maksimal 500, target ±3 ms) dan hasil akhirnya adalah **median** waktu per eksekusi.
- **Jumlah sampel:** **15 sampel** pada pengukuran browser (data utama) dan **9 sampel** pada pengukuran Node.js.
- **Environment pengujian:** data utama diukur dengan Chromium 158 headless di Linux (container). Data pembanding diukur dengan Node.js melalui `npm run benchmark`.
- **Variasi ukuran data:** **`n = [100, 200, 400, 600, 800, 1000]`**.
- **Keadilan pengujian:** kedua algoritma diuji pada data yang sama di setiap sel pengujian.

### Skenario Pengujian

Urutan target adalah popularitas menurun.

- **Best Case (hampir terurut):** data terurut menurun dengan **1%** lagu baru di akhir.
  - _Alasan:_ meniru pembaruan chart secara berkala. Skenario ini **bukan best case murni** Insertion Sort. Best case teoritis (terurut penuh, `n − 1` perbandingan) diverifikasi di `tests/sort.test.js`.
- **Average Case (acak):** sampel acak dari dataset.
  - _Alasan:_ mewakili pembangunan chart dari data yang belum terurut.
- **Worst Case (terurut terbalik):** data terurut menaik.
  - _Alasan:_ setiap elemen pada Insertion Sort harus digeser sampai awal. Skenario ini adalah kondisi terburuk **Insertion Sort**, belum tentu kondisi terburuk Merge Sort.

---

## Kelas Kompleksitas dan Hasil Pengujian

### Rangkuman Kelas Kompleksitas

| Algoritma | Pendekatan | Best Case | Average Case | Worst Case | Memori Tambahan |
|:---|:---|:---:|:---:|:---:|:---:|
| **Insertion Sort** | Iteratif | $\Theta(n)$ | $\Theta(n^2)$ | $\Theta(n^2)$ | $O(1)$ |
| **Merge Sort** | Rekursif | $\Theta(n \log n)$ | $\Theta(n \log n)$ | $\Theta(n \log n)$ | $O(n)$ |

### Pembuktian Teoritis (Aturan S1, S2, R1, R2 dan Relasi Rekurens)

- **S1:** $\sum_{i=l}^{u} 1 = u - l + 1$
- **S2:** $\sum_{i=1}^{n} i = \frac{n(n+1)}{2}$
- **R1:** $\sum_{i=l}^{u} c \cdot a_i = c \sum_{i=l}^{u} a_i$
- **R2:** $\sum_{i=l}^{u} (a_i \pm b_i) = \sum_{i=l}^{u} a_i \pm \sum_{i=l}^{u} b_i$

#### 1. Analisis Insertion Sort (Iteratif)

Operasi dasar: perbandingan `ranksBefore(key, a[j])`. Perulangan luar berjalan dari `i = 1` sampai `n − 1`.

- **Best Case:** data sudah terurut, setiap `i` hanya 1 perbandingan. Dengan **S1**:

```math
C_{best}(n) = \sum_{i=1}^{n-1} 1 = n - 1 \in \Theta(n)
```

- **Worst Case:** data terbalik, elemen ke-`i` dibandingkan `i` kali. Dengan **S2**:

```math
C_{worst}(n) = \sum_{i=1}^{n-1} i = \frac{(n-1)n}{2} \in \Theta(n^2)
```

- **Average Case:** posisi sisip diasumsikan seragam (nilai berbeda), sehingga rata-rata sekitar $i/2$ perbandingan. Dengan **R1** dan **S2**:

```math
C_{avg}(n) \approx \sum_{i=1}^{n-1} \frac{i}{2} = \frac{1}{2} \sum_{i=1}^{n-1} i = \frac{n(n-1)}{4} \in \Theta(n^2)
```

Prediksi pada `n = 1.000`: _worst_ 499.500 (terukur 484.728) dan _average_ ±249.750 (terukur 246.476). Selisihnya disebabkan nilai popularitas yang kembar.

#### 2. Analisis Merge Sort (Rekursif)

Array dibagi menjadi 2 submasalah berukuran $n/2$, lalu digabung dalam waktu linear:

```math
T(n) = 2T\left(\frac{n}{2}\right) + n, \quad T(1) = 0
```

Dengan substitusi mundur untuk $n = 2^k$:

```math
T(2^k) = 2T(2^{k-1}) + 2^k = 4T(2^{k-2}) + 2 \cdot 2^k = \dots = 2^k T(1) + k \cdot 2^k = n \log_2 n
```

Dengan **Master Theorem** ($a = 2, b = 2, d = 1 \Rightarrow a = b^d$) diperoleh $T(n) \in \Theta(n \log n)$.

Pada `n = 1.000`, $n \log_2 n \approx 9.966$ merupakan perkiraan batas atas jumlah perbandingan. Hasil terukur berada di rentang 5.098 sampai 8.387.

---

### Tabel Hasil Pengukuran Empiris

Data utama diambil dari `results/benchmark-browser.json`. Satuan waktu: **milidetik (ms)**.

#### 1. Best Case (hampir terurut)

| Ukuran Data (`n`) | Perbandingan Insertion | Waktu Insertion (ms) | Perbandingan Merge | Waktu Merge (ms) | Lebih Cepat |
|:---:|:---:|:---:|:---:|:---:|:---:|
| 100 | 192 | 0,0006 | 360 | 0,0046 | Insertion 7,67x |
| 200 | 269 | 0,0008 | 816 | 0,0099 | Insertion 12,42x |
| 400 | 1.184 | 0,0026 | 1.841 | 0,0227 | Insertion 8,72x |
| 600 | 2.060 | 0,0044 | 2.945 | 0,0293 | Insertion 6,67x |
| 800 | 5.158 | 0,0096 | 4.098 | 0,0451 | Insertion 4,70x |
| 1.000 | 5.266 | 0,0106 | 5.098 | 0,0480 | Insertion 4,53x |

_Penjelasan:_ Insertion Sort lebih cepat pada semua ukuran yang diuji. Namun, jumlah perbandingannya melampaui Merge Sort mulai `n = 800`, karena jumlah data baru (1%) ikut bertambah bersama `n`. Keunggulan waktunya berasal dari operasi yang lebih ringan (tanpa rekursi dan penyalinan array bantu).

#### 2. Average Case (acak)

| Ukuran Data (`n`) | Perbandingan Insertion | Waktu Insertion (ms) | Perbandingan Merge | Waktu Merge (ms) | Lebih Cepat |
|:---:|:---:|:---:|:---:|:---:|:---:|
| 100 | 2.477 | 0,0042 | 542 | 0,0040 | Merge 1,05x |
| 200 | 9.711 | 0,0233 | 1.229 | 0,0119 | Merge 1,96x |
| 400 | 40.859 | 0,0784 | 2.871 | 0,0245 | Merge 3,20x |
| 600 | 86.400 | 0,1632 | 4.642 | 0,0460 | Merge 3,55x |
| 800 | 151.960 | 0,2727 | 6.471 | 0,0684 | Merge 3,99x |
| 1.000 | 246.476 | 0,4571 | 8.387 | 0,1000 | Merge 4,57x |

_Penjelasan:_ pada `n = 100` keduanya hampir imbang. Setelah itu waktu Insertion Sort tumbuh kuadratik, sedangkan Merge Sort tumbuh mendekati $n \log n$.

#### 3. Worst Case (terurut terbalik)

| Ukuran Data (`n`) | Perbandingan Insertion | Waktu Insertion (ms) | Perbandingan Merge | Waktu Merge (ms) | Lebih Cepat |
|:---:|:---:|:---:|:---:|:---:|:---:|
| 100 | 4.859 | 0,0096 | 348 | 0,0044 | Merge 2,18x |
| 200 | 19.402 | 0,0373 | 846 | 0,0098 | Merge 3,81x |
| 400 | 77.864 | 0,1467 | 2.000 | 0,0219 | Merge 6,71x |
| 600 | 174.782 | 0,2800 | 3.204 | 0,0360 | Merge 7,78x |
| 800 | 309.642 | 0,5500 | 4.548 | 0,0493 | Merge 11,15x |
| 1.000 | 484.728 | 0,7250 | 5.735 | 0,0632 | Merge 11,48x |

_Penjelasan:_ saat `n` naik 10 kali (100 → 1.000), waktu Insertion Sort naik sekitar 75 kali, sedangkan Merge Sort sekitar 14 kali.

#### 4. Ringkasan Validasi Lintas Lingkungan (Browser dan Node.js)

| Kondisi (`n = 1.000`) | Insertion Browser (ms) | Merge Browser (ms) | Rasio Browser | Insertion Node (ms) | Merge Node (ms) | Rasio Node |
|:---|:---:|:---:|:---:|:---:|:---:|:---:|
| Best | 0,0106 | 0,0480 | Insertion 4,53x | 0,0120 | 0,0647 | Insertion 5,39x |
| Average | 0,4571 | 0,1000 | Merge 4,57x | 0,4842 | 0,0942 | Merge 5,14x |
| Worst | 0,7250 | 0,0632 | Merge 11,48x | 0,9375 | 0,0675 | Merge 13,89x |

_Penjelasan:_ jumlah perbandingan di kedua lingkungan identik. Waktu absolutnya berbeda, tetapi pemenang di setiap kondisi pada `n = 1.000` tetap sama.

### Eksponen Pertumbuhan Empiris

Kemiringan regresi log-log terhadap `n` (data browser). Nilai sekitar 1 berarti linear atau $n \log n$, sekitar 2 berarti kuadratik.

| Kondisi | Algoritma | Eksponen Waktu | Eksponen Perbandingan |
|:---|:---|:---:|:---:|
| Best | Insertion Sort | 1,35 | 1,59 |
| Best | Merge Sort | 1,04 | 1,16 |
| Average | Insertion Sort | 1,97 | 1,99 |
| Average | Merge Sort | 1,36 | 1,19 |
| Worst | Insertion Sort | 1,90 | 2,00 |
| Worst | Merge Sort | 1,16 | 1,22 |

---

## Grafik Perbandingan Running Time

Grafik berikut dihasilkan dari aplikasi. Garis merah adalah Insertion Sort dan garis hijau-biru adalah Merge Sort.

1. **Grafik Best Case**
   - ![Grafik Best Case](screenshots/grafik-waktu-best.png)
2. **Grafik Average Case**
   - ![Grafik Average Case](screenshots/grafik-waktu-average.png)
3. **Grafik Worst Case**
   - ![Grafik Worst Case](screenshots/grafik-waktu-worst.png)
4. **Grafik Worst Case (skala logaritmik)**
   - ![Grafik Worst Case Log](screenshots/grafik-waktu-worst-log.png)
5. **Grafik Jumlah Perbandingan (tidak bergantung mesin)**
   - ![Perbandingan Best Case](screenshots/grafik-perbandingan-best.png)
   - ![Perbandingan Average Case](screenshots/grafik-perbandingan-average.png)
   - ![Perbandingan Worst Case](screenshots/grafik-perbandingan-worst.png)

---

## Analisis Perbandingan

1. **Kesesuaian hasil empiris dengan teori:** eksponen perbandingan Insertion Sort sebesar 1,99 (acak) dan 2,00 (terbalik) sesuai dengan $\Theta(n^2)$. Eksponen Merge Sort 1,16 sampai 1,22 sesuai dengan $\Theta(n \log n)$, yang pada rentang `n` ini memang memiliki eksponen lokal sekitar 1,18.
2. **Efisiensi jumlah operasi dasar:** pada `n = 1.000` data acak, Insertion Sort memerlukan 246.476 perbandingan dan Merge Sort 8.387 (hemat **96,60%**). Pada data terbalik, 484.728 berbanding 5.735 (hemat **98,82%**).
3. **Pengaruh overhead rekursi:** Merge Sort menanggung biaya pemanggilan rekursif dan penyalinan ke array bantu. Akibatnya Insertion Sort lebih cepat pada data hampir terurut (4,53x pada `n = 1.000`).
4. **Pengaruh urutan data pada Merge Sort:** perbandingan pada data terbalik (5.735) lebih sedikit daripada data acak (8.387), karena saat penggabungan salah satu sisi habis lebih awal. Kelas kompleksitasnya tetap sama.
5. **Keterbatasan pengujian:** best case memakai 1% data baru acak, sehingga Insertion Sort pada skenario ini secara teoritis mengandung suku kuadratik kecil (±$0{,}005n^2$). Pada `n` yang jauh lebih besar, keunggulannya dapat hilang. Pengujian juga hanya sampai `n = 1.000`.

---

## Mini ADR (Architecture Decision Record)

Rincian lengkap ada di [`docs/ADR-001-pemilihan-algoritma-pengurutan.md`](docs/ADR-001-pemilihan-algoritma-pengurutan.md).

- **Topik:** pemilihan algoritma pengurutan chart lagu berdasarkan `popularity`.
- **Konteks:** chart perlu dibangun dari nol sekaligus diperbarui secara berkala. Kedua algoritma tersedia melalui `SortStrategy`.

### Pertimbangan Keputusan

- **Kapan Insertion Sort dipakai:**
  1. Data hampir terurut (pembaruan inkremental) pada ukuran yang sudah diuji.
  2. Data kecil (`n` sekitar 100 atau kurang).
  3. Memori tambahan ingin ditekan.
- **Kapan Merge Sort lebih unggul:**
  1. Chart besar dibangun ulang dari nol.
  2. Urutan awal data tidak diketahui.
  3. Dibutuhkan jaminan waktu pada kondisi terburuk.

### Titik Silang (Crossover Point)

Merge Sort lebih menguntungkan ketika:

```math
T_{merge}(n) < T_{insertion}(n)
```

- **Average Case:** pada `n = 100` keduanya imbang (0,0042 ms dan 0,0040 ms), sehingga titik silang berada di sekitar `n ≈ 100`.
- **Worst Case:** Merge Sort sudah unggul sejak `n = 100` (2,18x).
- **Best Case (1% data baru):** titik silang belum terjadi sampai `n = 1.000`.

### Keputusan Akhir

**Merge Sort** ditetapkan sebagai pilihan utama untuk membangun chart dari nol dan sebagai _default_ jika kondisi data tidak diketahui, karena pada `n = 1.000` lebih cepat **4,57x** (acak) dan **11,48x** (terbalik). **Insertion Sort** dipakai untuk pembaruan kecil pada chart yang sudah terurut atau untuk data kecil. Keduanya dipertahankan melalui kontrak `SortStrategy`.

---

## Referensi

1. Pandya, M. _Spotify Tracks Dataset_. Kaggle. [https://www.kaggle.com/datasets/maharshipandya/-spotify-tracks-dataset](https://www.kaggle.com/datasets/maharshipandya/-spotify-tracks-dataset)
2. Cormen, T. H., Leiserson, C. E., Rivest, R. L., & Stein, C. _Introduction to Algorithms_. MIT Press.
3. Levitin, A. _Introduction to the Design and Analysis of Algorithms_. Pearson.
4. MDN Web Docs. _Performance: now()_. [https://developer.mozilla.org/en-US/docs/Web/API/Performance/now](https://developer.mozilla.org/en-US/docs/Web/API/Performance/now)
5. Materi Kuliah _Analisis Kompleksitas Algoritma_, Telkom University, 2026.
