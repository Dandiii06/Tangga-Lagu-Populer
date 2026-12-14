import { tracksFromCSV } from './dataLoader.js';
import { buildScenario, SCENARIOS } from './scenarios.js';
import { createStrategy, allStrategies } from './strategies/index.js';
import { runSuite, summarizeGrowth, resultsToCSV, DEFAULT_SIZES } from './benchmark.js';
import { drawLineChart, canvasToBlob, COLORS, formatNumber } from './charts.js';

const $ = (sel) => document.querySelector(sel);
const fmtMs = (ms) => (ms >= 1 ? `${ms.toFixed(2)} ms` : `${(ms * 1000).toFixed(1)} µs`);
const fmtInt = (n) => n.toLocaleString('id-ID');

const state = { dataset: null, results: null, metric: 'medianMs', yScale: 'linear' };

/* ---------- Dataset ---------- */

function setDataset(tracks, sourceLabel) {
  state.dataset = tracks;
  $('#dataset-status').textContent = `${fmtInt(tracks.length)} lagu dimuat dari ${sourceLabel}`;
  $('#dataset-status').dataset.state = 'ok';
  document.querySelectorAll('[data-needs-data]').forEach((b) => { b.disabled = false; });
}

async function loadDefaultDataset() {
  try {
    const res = await fetch('data/spotify_tracks.csv');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    setDataset(tracksFromCSV(await res.text()), 'data/spotify_tracks.csv');
  } catch (err) {
    $('#dataset-status').textContent =
      'Dataset belum termuat. Jalankan lewat server lokal (npm start) atau pilih berkas CSV di bawah.';
    $('#dataset-status').dataset.state = 'error';
    console.error(err);
  }
}

$('#dataset-file').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    setDataset(tracksFromCSV(await file.text()), file.name);
  } catch (err) {
    $('#dataset-status').textContent = err.message;
    $('#dataset-status').dataset.state = 'error';
  }
});

/* ---------- Tab ---------- */

document.querySelectorAll('[role="tab"]').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('[role="tab"]').forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
    document.querySelectorAll('[role="tabpanel"]').forEach((p) => { p.hidden = p.id !== tab.getAttribute('aria-controls'); });
  });
});

/* ---------- Fitur 1: urutkan chart ---------- */

function renderChart(rows) {
  const body = $('#chart-body');
  body.replaceChildren();
  rows.forEach((t, i) => {
    const li = document.createElement('li');
    li.className = 'chart-row';

    const rank = document.createElement('span');
    rank.className = 'rank';
    rank.textContent = String(i + 1);

    const info = document.createElement('div');
    info.className = 'info';
    const title = document.createElement('strong');
    title.textContent = t.trackName;
    const sub = document.createElement('span');
    sub.textContent = `${t.artists.replaceAll(';', ', ')} • ${t.albumName}`;
    info.append(title, sub);

    const pop = document.createElement('div');
    pop.className = 'pop';
    const bar = document.createElement('i');
    bar.style.width = `${t.popularity}%`;
    const val = document.createElement('b');
    val.textContent = String(t.popularity);
    pop.append(bar, val);

    li.append(rank, info, pop);
    body.append(li);
  });
}

$('#sort-form').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!state.dataset) return;

  const algo = new FormData(e.target).get('algo');
  const scenario = $('#scenario').value;
  const n = Math.max(2, Math.min(20000, Number($('#size').value) || 100));
  const seed = Number($('#seed').value) || 2026;

  const strategy = createStrategy(algo);
  const input = buildScenario(state.dataset, n, scenario, { seed });   // persiapan data: tidak diukur
  const work = input.slice();                                          // salinan kerja: tidak diukur

  const t0 = performance.now();                                        // ---- mulai ukur
  const { sorted, comparisons } = strategy.run(work);
  const t1 = performance.now();                                        // ---- selesai ukur

  $('#stat-time').textContent = fmtMs(t1 - t0);
  $('#stat-cmp').textContent = fmtInt(comparisons);
  $('#stat-n').textContent = fmtInt(n);
  const key = scenario;
  $('#stat-theory').textContent = `${strategy.complexity[key]} (${strategy.paradigm})`;
  $('#result-note').textContent =
    `${strategy.label} • ${SCENARIOS[scenario].label.toLowerCase()} • menampilkan 20 teratas dari ${fmtInt(n)} lagu`;
  renderChart(sorted.slice(0, 20));
  $('#results').hidden = false;
});

/* ---------- Fitur 2: benchmark ---------- */

// pengurutan sederhana tanpa Array.sort (konsisten dengan larangan tugas)
function uniqueAscending(values) {
  const v = [...new Set(values)];
  for (let i = 1; i < v.length; i++) {
    const key = v[i]; let j = i - 1;
    while (j >= 0 && v[j] > key) { v[j + 1] = v[j]; j--; }
    v[j + 1] = key;
  }
  return v;
}

$('#bench-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!state.dataset) return;

  const sizes = uniqueAscending(
    $('#sizes').value.split(/[\s,;]+/).map(Number).filter((v) => Number.isInteger(v) && v >= 2 && v <= 20000),
  );
  if (sizes.length < 2) {
    $('#bench-status').textContent = 'Isi minimal 2 ukuran data (angka 2–20000, dipisah koma).';
    return;
  }
  const repeats = Math.max(3, Math.min(51, Number($('#repeats').value) || 9));
  const bestFraction = Math.max(0.001, Math.min(0.5, (Number($('#best-fraction').value) || 1) / 100));
  const seed = Number($('#bench-seed').value) || 2026;

  const btn = $('#bench-run');
  btn.disabled = true;
  $('#bench-progress').hidden = false;
  try {
    state.results = await runSuite({
      dataset: state.dataset, sizes, repeats, seed, bestFraction,
      onProgress: ({ done, total, scenario, n, algorithm }) => {
        $('#bench-progress').value = done / total;
        $('#bench-status').textContent = `${done}/${total} • ${algorithm} • ${scenario} • n=${n}`;
      },
    });
    $('#bench-status').textContent = `Selesai: ${state.results.length} pengukuran (median dari ${repeats} sampel).`;
    $('#bench-results').hidden = false;
    renderBenchmark();
  } catch (err) {
    $('#bench-status').textContent = `Gagal: ${err.message}`;
  } finally {
    btn.disabled = false;
    $('#bench-progress').hidden = true;
  }
});

const CHARTS = [
  { scenario: 'best', canvas: '#chart-best' },
  { scenario: 'average', canvas: '#chart-average' },
  { scenario: 'worst', canvas: '#chart-worst' },
];

function renderBenchmark() {
  const { results, metric, yScale } = state;
  const isTime = metric === 'medianMs';

  for (const { scenario, canvas } of CHARTS) {
    const series = allStrategies().map((s) => ({
      name: `${s.label} (${s.paradigm})`,
      color: COLORS[s.id],
      points: results.filter((r) => r.algorithm === s.id && r.scenario === scenario)
        .map((r) => ({ x: r.n, y: r[metric] })),
    }));
    drawLineChart($(canvas), {
      title: `${isTime ? 'Running time' : 'Jumlah perbandingan'} — ${SCENARIOS[scenario].label}`,
      xLabel: 'Ukuran data (n)',
      yLabel: isTime ? 'Waktu eksekusi, median (ms)' : 'Jumlah perbandingan',
      yScale,
      series,
    });
  }

  // tabel hasil
  const tbody = $('#result-table tbody');
  tbody.replaceChildren();
  for (const r of results) {
    const tr = document.createElement('tr');
    [SCENARIOS[r.scenario].id, r.label, fmtInt(r.n), r.medianMs.toFixed(4), fmtInt(r.comparisons)].forEach((v, i) => {
      const td = document.createElement('td');
      td.textContent = v;
      if (i >= 2) td.className = 'num';
      tr.append(td);
    });
    tbody.append(tr);
  }

  // eksponen pertumbuhan empiris
  const gTime = summarizeGrowth(results, 'medianMs');
  const gCmp = summarizeGrowth(results, 'comparisons');
  const gBody = $('#growth-table tbody');
  gBody.replaceChildren();
  gTime.forEach((g, i) => {
    const tr = document.createElement('tr');
    [g.scenario, g.label, g.exponent.toFixed(2), gCmp[i].exponent.toFixed(2)].forEach((v, k) => {
      const td = document.createElement('td');
      td.textContent = v;
      if (k >= 2) td.className = 'num';
      tr.append(td);
    });
    gBody.append(tr);
  });
}

document.querySelectorAll('input[name="metric"]').forEach((r) => r.addEventListener('change', (e) => {
  state.metric = e.target.value; if (state.results) renderBenchmark();
}));
document.querySelectorAll('input[name="yscale"]').forEach((r) => r.addEventListener('change', (e) => {
  state.yScale = e.target.value; if (state.results) renderBenchmark();
}));

function download(blob, filename) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

document.querySelectorAll('[data-save-chart]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const id = btn.dataset.saveChart;
    const blob = await canvasToBlob($(`#chart-${id}`));
    download(blob, `grafik-${state.metric === 'medianMs' ? 'waktu' : 'perbandingan'}-${id}.png`);
  });
});
$('#export-csv').addEventListener('click', () => {
  if (state.results) download(new Blob([resultsToCSV(state.results)], { type: 'text/csv' }), 'hasil-benchmark.csv');
});
$('#export-json').addEventListener('click', () => {
  if (state.results) download(new Blob([JSON.stringify(state.results, null, 2)], { type: 'application/json' }), 'hasil-benchmark.json');
});

/* ---------- Init ---------- */

$('#sizes').value = DEFAULT_SIZES.join(', ');
document.querySelectorAll('[data-needs-data]').forEach((b) => { b.disabled = true; });
loadDefaultDataset();

// dipakai skrip tangkapan layar otomatis
window.__app = { state, formatNumber };
