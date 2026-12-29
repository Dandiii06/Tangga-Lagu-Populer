/**
 * Pemuat dataset Spotify Tracks. Tidak bergantung pada DOM,
 * sehingga dipakai bersama oleh browser dan skrip Node (CLI/test).
 */

/** Parser CSV (RFC 4180 sederhana): mendukung tanda kutip, koma dan baris baru di dalam kutip. */
export function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ',') {
      row.push(field); field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.length > 1 || row[0] !== '') rows.push(row);
      row = [];
    } else {
      field += c;
    }
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows;
}

/**
 * Ubah teks CSV menjadi array lagu { trackName, artists, albumName, popularity }.
 * Mendukung CSV asli Kaggle (dengan banyak kolom) maupun CSV ringkas bawaan project.
 * Baris dengan popularity tidak valid dibuang; field teks kosong diganti penanda.
 */
export function tracksFromCSV(text) {
  const rows = parseCSV(text);
  if (rows.length < 2) throw new Error('CSV kosong atau tidak memiliki baris data.');

  const header = rows[0].map((h) => h.trim().toLowerCase());
  const col = (name) => header.indexOf(name);
  const iPop = col('popularity');
  const iTrack = col('track_name');
  const iArtists = col('artists');
  const iAlbum = col('album_name');
  if (iPop < 0 || iTrack < 0) {
    throw new Error('Kolom "popularity" dan "track_name" tidak ditemukan pada CSV.');
  }

  const tracks = [];
  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    const popularity = Number.parseInt(row[iPop], 10);
    if (!Number.isFinite(popularity)) continue;
    tracks.push({
      trackName: row[iTrack] || '(tanpa judul)',
      artists: (iArtists >= 0 && row[iArtists]) || '(tanpa artis)',
      albumName: (iAlbum >= 0 && row[iAlbum]) || '(tanpa album)',
      popularity,
    });
  }
  if (tracks.length === 0) {
    throw new Error('CSV tidak memiliki baris dengan nilai "popularity" yang valid.');
  }
  return tracks;
}
