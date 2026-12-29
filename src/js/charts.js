/**
 * Grafik garis sederhana di <canvas> (tanpa library). Mendukung skala linear/log
 * dan resolusi tinggi supaya hasil ekspor PNG tetap tajam.
 */

export const COLORS = {
  insertion: '#E0245E',
  merge: '#0F8B8D',
  ink: '#14213D',
  grid: '#D9DCE6',
  muted: '#5B6478',
  paper: '#FFFFFF',
};

const W = 900;
const H = 560;
const SCALE = 2;

export function formatNumber(v) {
  if (v === 0) return '0';
  const a = Math.abs(v);
  if (a >= 1e6) return `${trim(v / 1e6)}M`;
  if (a >= 1e3) return `${trim(v / 1e3)}k`;
  if (a >= 10) return String(Math.round(v));
  if (a >= 1) return trim(v.toFixed(2));
  return trim(v.toPrecision(2));
}
const trim = (s) => String(s).replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1');

function niceTicks(max, count = 5) {
  if (!Number.isFinite(max) || max <= 0) return [0, 1];
  const rough = max / count;
  const mag = 10 ** Math.floor(Math.log10(rough));
  const norm = rough / mag;
  const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10) * mag;
  const ticks = [];
  for (let v = 0; v <= max + step * 0.999; v += step) ticks.push(+v.toFixed(10));
  return ticks;
}

/**
 * @param {HTMLCanvasElement} canvas
 * @param {object} cfg
 * @param {string} cfg.title
 * @param {string} cfg.xLabel
 * @param {string} cfg.yLabel
 * @param {'linear'|'log'} [cfg.yScale]
 * @param {{name:string,color:string,points:{x:number,y:number}[]}[]} cfg.series
 */
export function drawLineChart(canvas, cfg) {
  canvas.width = W * SCALE;
  canvas.height = H * SCALE;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);

  const font = '"Avenir Next","Segoe UI","Helvetica Neue",Arial,sans-serif';
  ctx.fillStyle = COLORS.paper;
  ctx.fillRect(0, 0, W, H);

  const m = { l: 78, r: 28, t: 70, b: 70 };
  const pw = W - m.l - m.r;
  const ph = H - m.t - m.b;

  const xs = cfg.series.flatMap((s) => s.points.map((p) => p.x)).filter(Number.isFinite);
  const allYs = cfg.series.flatMap((s) => s.points.map((p) => p.y)).filter(Number.isFinite);
  const positiveYs = allYs.filter((y) => y > 0);
  const log = cfg.yScale === 'log';

  // judul
  ctx.fillStyle = COLORS.ink;
  ctx.font = `700 20px ${font}`;
  ctx.textAlign = 'left';
  ctx.fillText(cfg.title, m.l, 34);
  ctx.font = `400 13px ${font}`;
  ctx.fillStyle = COLORS.muted;
  ctx.fillText(log ? 'Skala sumbu Y: logaritmik' : 'Skala sumbu Y: linear', m.l, 54);

  if (xs.length === 0 || (log && positiveYs.length === 0) || (!log && allYs.length === 0)) {
    ctx.fillStyle = COLORS.muted;
    ctx.font = `500 14px ${font}`;
    ctx.textAlign = 'center';
    const msg = log && positiveYs.length === 0 && allYs.length > 0
      ? 'Tidak ada nilai > 0 untuk skala logaritmik.'
      : 'Belum ada data untuk ditampilkan.';
    ctx.fillText(msg, W / 2, m.t + ph / 2);
    return;
  }

  const xMin = Math.min(...xs);
  const xMax = Math.max(...xs);

  let yTicks;
  let yToPx;
  if (log) {
    const lo = Math.floor(Math.log10(Math.min(...positiveYs)));
    const hi = Math.ceil(Math.log10(Math.max(...positiveYs)));
    yTicks = [];
    for (let e = lo; e <= hi; e++) yTicks.push(10 ** e);
    yToPx = (y) => m.t + ph - ((Math.log10(y) - lo) / (hi - lo || 1)) * ph;
  } else {
    yTicks = niceTicks(Math.max(...allYs, 0));
    const top = yTicks[yTicks.length - 1] || 1;
    yToPx = (y) => m.t + ph - (y / top) * ph;
  }
  const xToPx = (x) => m.l + ((x - xMin) / (xMax - xMin || 1)) * pw;

  // grid + label Y
  ctx.font = `400 12px ${font}`;
  ctx.textAlign = 'right';
  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 1;
  for (const t of yTicks) {
    const y = Math.round(yToPx(t)) + 0.5;
    ctx.beginPath(); ctx.moveTo(m.l, y); ctx.lineTo(W - m.r, y); ctx.stroke();
    ctx.fillStyle = COLORS.muted;
    ctx.fillText(formatNumber(t), m.l - 10, y + 4);
  }

  // tick X (pada nilai n yang diuji)
  ctx.textAlign = 'center';
  const xTicks = [...new Set(xs)];
  for (const t of xTicks) {
    const x = Math.round(xToPx(t)) + 0.5;
    ctx.strokeStyle = COLORS.grid;
    ctx.beginPath(); ctx.moveTo(x, m.t + ph); ctx.lineTo(x, m.t + ph + 5); ctx.stroke();
    ctx.fillStyle = COLORS.muted;
    ctx.fillText(String(t), x, m.t + ph + 20);
  }

  // sumbu
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(m.l, m.t); ctx.lineTo(m.l, m.t + ph); ctx.lineTo(W - m.r, m.t + ph); ctx.stroke();

  // label sumbu
  ctx.fillStyle = COLORS.ink;
  ctx.font = `600 13px ${font}`;
  ctx.textAlign = 'center';
  ctx.fillText(cfg.xLabel, m.l + pw / 2, H - 18);
  ctx.save();
  ctx.translate(20, m.t + ph / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText(cfg.yLabel, 0, 0);
  ctx.restore();

  // garis
  for (const s of cfg.series) {
    const validPoints = s.points.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y) && (!log || p.y > 0));
    if (validPoints.length === 0) continue;
    ctx.strokeStyle = s.color;
    ctx.fillStyle = s.color;
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    validPoints.forEach((p, i) => {
      const x = xToPx(p.x); const y = yToPx(p.y);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
    for (const p of validPoints) {
      ctx.beginPath(); ctx.arc(xToPx(p.x), yToPx(p.y), 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = COLORS.paper; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.strokeStyle = s.color;
    }
  }

  // legenda (kanan atas)
  ctx.font = `600 13px ${font}`;
  ctx.textAlign = 'left';
  let lx = W - m.r - cfg.series.reduce((w, s) => w + ctx.measureText(s.name).width + 42, 0);
  for (const s of cfg.series) {
    ctx.fillStyle = s.color;
    ctx.fillRect(lx, 48, 18, 4);
    ctx.fillStyle = COLORS.ink;
    ctx.fillText(s.name, lx + 24, 54);
    lx += ctx.measureText(s.name).width + 42;
  }
}

export function canvasToBlob(canvas) {
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}
