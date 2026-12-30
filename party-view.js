// Party View: a full-screen Music Assistant queue for Home Assistant wall tablets.
//   type: custom:party-view
//   players: [{ entity, name }]   Music Assistant players
//   back, image, language (en, de), config_entry_id, demo: optional, see README
// Everything sits on a 1280 x 800 stage that is scaled as a whole.
const HEIM = 15000;     // back to the current song after this long without a touch
const LINK = [5000, 30000, 60000];  // ask for the QR code: while missing, less often after two minutes, once it is there
const HALTEN = 900;     // how long "End party" has to be held
const HOLEN = 10000;    // the queue is read again at least this often
const DAVOR = 12, MENGE = 75;  // the part of the queue that is read
const FENSTER = 6;      // cards that really exist on each side
const X = 470, BREIT = 780, HOCH = 134, MITTE = 290;
// Layout by distance from the centre: y, size, font size, cover dimming, opacity, glass
const LAGE = { y: [0, 128.6, 233.1, 317.5, 385.8, 440], s: [1, .8, .64, .5, .4, .32], t: [1, .84, .73, .62, .54, .5], u: [0, .12, .3, .5, .72, .9], o: [1, 1, 1, .8, 0, 0], g: [1, .8, .62, .46, .36, .3] };
const lage = (a, p) => { const q = Math.min(Math.abs(p), a.length - 1.001), n = q | 0; return a[n] + (a[n + 1] - a[n]) * (q - n); };
const klemme = (x, a, b) => Math.max(a, Math.min(b, x));
const sicher = (t) => String(t ?? "").replace(/[&<>"]/g, (z) => `&#${z.charCodeAt(0)};`);
const uhr = (s) => `${s / 60 | 0}:${String(s % 60 | 0).padStart(2, "0")}`;
const TEXT = {
  en: { wish: "Request a song", end: "End party", hold: "Press and hold to end", play: "Play now", next: "Play next", remove: "Remove", fav: "Favorite", soon: "soon", min: (n) => `in ${n} min`, hr: (n) => `in ${n} h`, pct: "%", empty: "The queue is empty", off: "Music Assistant is not available right now.<small>Press and hold “End party” to go back.</small>",
    back: "Back", prev: "Previous", pause: "Pause", start: "Play", skip: "Next", vol: "Volume", current: "Go to the current song", info: "Player details", details: "Details",
    ePlay: "Could not play the song", eRemove: "Could not remove the song", eNext: "Could not move the song", eSkip: "Could not skip", ePrev: "Could not go back", ePause: "Could not play or pause", eVol: "Could not change the volume", ePlayer: "Could not switch speakers", eFav: "Could not change the favorite" },
  de: { wish: "Song wünschen", end: "Party beenden", hold: "Zum Beenden gedrückt halten", play: "Jetzt spielen", next: "Als Nächstes", remove: "Entfernen", fav: "Favorit", soon: "gleich", min: (n) => `in ${n} Min`, hr: (n) => `in ${n} Std`, pct: " %", empty: "Die Warteschlange ist leer", off: "Music Assistant ist gerade nicht verfügbar.<small>Zum Verlassen „Party beenden“ gedrückt halten.</small>",
    back: "Zurück", prev: "Zurück", pause: "Pause", start: "Abspielen", skip: "Weiter", vol: "Lautstärke", current: "Zum aktuellen Song", info: "Details zum Player", details: "Details",
    ePlay: "Song nicht gestartet", eRemove: "Song nicht entfernt", eNext: "Song nicht vorgezogen", eSkip: "Nicht weitergeschaltet", ePrev: "Nicht zurückgeschaltet", ePause: "Nicht umgeschaltet", eVol: "Lautstärke nicht geändert", ePlayer: "Lautsprecher nicht gewechselt", eFav: "Favorit nicht geändert" },
};
const SYMBOL = {
  info: "M11 17h2v-6h-2v6Zm1-15a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16ZM11 9h2V7h-2v2Z",
  start: "M8 5.14v14l11-7-11-7Z", pause: "M14 19V5h4v14h-4ZM6 19V5h4v14H6Z", davor: "M6 18V6h2v12H6Zm3.5-6L18 6v12l-8.5-6Z", danach: "M16 18h2V6h-2v12ZM6 18l8.5-6L6 6v12Z",
  ziel: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8m8.94 3A8.99 8.99 0 0 0 13 3.06V1h-2v2.06A8.99 8.99 0 0 0 3.06 11H1v2h2.06A8.99 8.99 0 0 0 11 20.94V23h2v-2.06A8.99 8.99 0 0 0 20.94 13H23v-2h-2.06ZM12 19a7 7 0 1 1 0-14 7 7 0 0 1 0 14Z",
  merkLeer: "M17 3H7c-1.1 0-1.99.9-1.99 2L5 21l7-3 7 3V5c0-1.1-.9-2-2-2zm0 15l-5-2.18L7 18V5h10v13z",
  merkVoll: "M17 3H7c-1.1 0-1.99.9-1.99 2L5 21l7-3 7 3V5c0-1.1-.9-2-2-2z",
  ton: "M14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.84-5 6.7v2.07c4-.91 7-4.49 7-8.77s-3-7.86-7-8.77M16.5 12A4.5 4.5 0 0 0 14 7.97v8.05A4.48 4.48 0 0 0 16.5 12M3 9v6h4l5 5V4L7 9H3Z",
  gast: "M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8m0 10c4.42 0 8 1.79 8 4v2H4v-2c0-2.21 3.58-4 8-4Z", hoch: "M13 20h-2V8l-5.5 5.5-1.42-1.42L12 4.16l7.92 7.92-1.42 1.42L13 8v12Z",
  box: "M12 12a3 3 0 1 0 0 6 3 3 0 0 0 0-6m0 8a5 5 0 1 1 0-10 5 5 0 0 1 0 10m0-16a2 2 0 1 1 0 4 2 2 0 0 1 0-4m5-2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2Z",
  aus: "M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41Z",
  blitz: "M11 15H6l7-14v8h5l-7 14v-8Z",
  note: "M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6Z",
};
const svg = (n, g = 24) => `<svg viewBox="0 0 24 24" style="width:${g}px;height:${g}px"><path d="${SYMBOL[n]}"/></svg>`;
// The word "Boost" drawn as lines, and the jagged sticker for guests
const BOOST = `<svg class="wort" viewBox="-9 -2 78 18"><path d="M-6 14H7L9 12V9L7 7H2.6M0 11V0H7L9 2V5L7 7M14.6 0H21.6V12L19.6 14H12.6V2ZM27.2 0H34.2V12L32.2 14H25.2V2ZM46.8 0H39.8L37.8 2V5L39.8 7H44.8L46.8 9V12L44.8 14H37.8M49.4 0H66M54.9 3V14"/></svg>`;
const ZACKEN = `<svg viewBox="0 0 100 100"><polygon points="99.0,50.0 90.7,58.1 95.3,68.8 84.5,73.1 84.6,84.6 73.1,84.5 68.8,95.3 58.1,90.7 50.0,99.0 41.9,90.7 31.2,95.3 26.9,84.5 15.4,84.6 15.5,73.1 4.7,68.8 9.3,58.1 1.0,50.0 9.3,41.9 4.7,31.2 15.5,26.9 15.4,15.4 26.9,15.5 31.2,4.7 41.9,9.3 50.0,1.0 58.1,9.3 68.8,4.7 73.1,15.5 84.6,15.4 84.5,26.9 95.3,31.2 90.7,41.9"/></svg>`;

/* ---------- Colours from the cover ---------- */
const laden = async (url) => { const b = new Image(); if (!/^data:/.test(url)) b.crossOrigin = "anonymous"; b.src = url; await b.decode(); return b; };
const punkte = (bild, n) => { const c = document.createElement("canvas"); c.width = c.height = n; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(bild, 0, 0, n, n); return g.getImageData(0, 0, n, n).data; };
const gemerkt = (rechne) => { const m = new Map(); return (url) => { if (!m.has(url)) { if (m.size > 60) m.delete(m.keys().next().value); m.set(url, rechne(url).catch(() => { m.delete(url); return null; })); } return m.get(url); }; };
// OKLab matches the eye: an almost black blue also counts as almost colourless, unlike HSL saturation
const linear = (x) => ((x /= 255) <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4);
const lab = (p) => { const [r, g, b] = p.map(linear), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b); return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s]; };
const ausLab = ([L, a, b]) => { const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3; return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]; };
// Light enough for dark text on it and for use on a dark background. Keeps the hue; mind = minimum chroma
const heben = ([L, a, b], mind) => {
  const C = Math.hypot(a, b) || 1e-6, ziel = (l) => Math.max(C, mind, Math.min(C * l / Math.max(L, .12), mind ? .125 : 0));
  for (let l = klemme(L, .5, .84); l < .97; l += .01) {
    let x; for (let k = 1; k > 0; k -= .03) { x = ausLab([l, a / C * ziel(l) * k, b / C * ziel(l) * k]); if (x.every((v) => v >= -.002 && v <= 1.002)) break; }
    const q = x.map((v) => { v = klemme(v, 0, 1); return Math.round(255 * (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055)); }), [r, g, bl] = q.map(linear);
    if ((.2126 * r + .7152 * g + .0722 * bl + .05) / .0616 >= 6.2) return q;
  }
  return [215, 215, 215];
};
// Accent: every pixel votes for its hue, vivid ones far more than dull ones, skin and beige less. So a small vivid spot beats a large dull background.
// Tuned on 128 covers; check any change on many covers, not just one
const akzent = gemerkt(async (url) => {
  const d = punkte(await laden(url), 40), N = 36, F = Array.from({ length: N }, () => [0, 0, 0, 0, 0]), alle = [0, 0, 0]; let n = 0;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 16) continue;
    const q = lab([d[i], d[i + 1], d[i + 2]]), C = Math.hypot(q[1], q[2]), h = (Math.atan2(q[2], q[1]) / Math.PI * 180 + 360) % 360, sicht = klemme((q[0] - .16) / .2, 0, 1); n++; q.forEach((x, k) => { alle[k] += x; });
    if (C < .022 || !sicht) continue;
    const e = F[Math.floor(h / 10) % N], w = (C / .1) ** 2.3 * sicht * (h > 30 && h < 80 && C < .12 ? .4 : 1); e[0] += w; q.forEach((x, k) => { e[k + 1] += x * w; }); e[4] += sicht;
  }
  if (!n) return null;
  const [w] = F.map((_, i) => [-1, 0, 1].reduce((a, v) => a.map((x, k) => x + F[(i + v + N) % N][k]), [0, 0, 0, 0, 0])).filter((e) => e[4] > .008 * n).sort((x, y) => y[0] - x[0]), m = w?.slice(1, 4).map((x) => x / w[0]);
  return m && Math.hypot(m[1], m[2]) >= .028 ? heben(m, .06) : heben([alle[0] / n, alle[1] / n * .6, alle[2] / n * .6], 0);  // no real colour in the cover: grey
});
// Tint of the glass card: average of the cover, vivid pixels count more, all equally dark
const glasfarbe = gemerkt(async (url) => {
  const d = punkte(await laden(url), 8), s = [0, 0, 0]; let z = 0;
  for (let k = 0; k < d.length; k += 4) { const v = .15 + (Math.max(d[k], d[k + 1], d[k + 2]) - Math.min(d[k], d[k + 1], d[k + 2])) / 255; for (const c of [0, 1, 2]) s[c] += d[k + c] * v; z += v; }
  const f = s.map((x) => x / z), L = .3 * f[0] + .59 * f[1] + .11 * f[2], n = L > 1 ? 62 / L : 1;
  return f.map((v) => Math.round(Math.min(118, v * n * .72 + 23.4)));
});

/* ---------- QR code (byte mode, error correction M, up to version 10 = 213 characters) ---------- */
const QR = [null, [10, [1, 16]], [16, [1, 28]], [26, [1, 44]], [18, [2, 32]], [24, [2, 43]], [16, [4, 27]], [18, [4, 31]], [22, [2, 38], [2, 39]], [22, [3, 36], [2, 37]], [26, [4, 43], [1, 44]]];
const QR_ORT = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
export const qrMatrix = (text) => {
  const bytes = [...new TextEncoder().encode(text)], platz = (v) => QR[v].slice(1).reduce((a, [n, k]) => a + n * k, 0), kopf = (v) => (v > 9 ? 20 : 12);
  let v = 1; while (v <= 10 && platz(v) * 8 < bytes.length * 8 + kopf(v)) v++;
  if (v > 10) return null;
  const bits = [], dazu = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push(x >> i & 1); }, soll = platz(v) * 8;
  dazu(4, 4); dazu(bytes.length, v > 9 ? 16 : 8); bytes.forEach((b) => dazu(b, 8)); dazu(0, Math.min(4, soll - bits.length)); while (bits.length % 8) bits.push(0);
  const daten = []; for (let i = 0; i < bits.length; i += 8) daten.push(parseInt(bits.slice(i, i + 8).join(""), 2)); for (let i = 0; daten.length < soll / 8; i++) daten.push(i % 2 ? 17 : 236);
  const EXP = [], LOG = []; for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x > 255) x ^= 285; } const mal = (a, b) => (a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0);
  const ec = QR[v][0]; let gen = [1]; for (let i = 0; i < ec; i++) { const g = [...gen, 0]; gen.forEach((c, k) => { g[k + 1] ^= mal(c, EXP[i]); }); gen = g; }
  const bloecke = [], pruef = []; let ab = 0;
  for (const [n, k] of QR[v].slice(1)) for (let i = 0; i < n; i++) { const b = daten.slice(ab, ab += k), r = [...b, ...Array(ec).fill(0)]; for (let j = 0; j < k; j++) { const f = r[j]; if (f) gen.forEach((c, m) => { r[j + m] ^= mal(c, f); }); } bloecke.push(b); pruef.push(r.slice(k)); }
  const folge = []; for (let i = 0; i < Math.max(...bloecke.map((b) => b.length)); i++) for (const b of bloecke) if (i < b.length) folge.push(b[i]); for (let i = 0; i < ec; i++) for (const p of pruef) folge.push(p[i]);
  const N = 17 + 4 * v, M = Array.from({ length: N }, () => Array(N).fill(0)), F = M.map((z) => z.map(() => false)), setz = (x, y, w) => { if (x >= 0 && y >= 0 && x < N && y < N) { M[y][x] = w ? 1 : 0; F[y][x] = true; } };
  for (const [a, b] of [[3, 3], [N - 4, 3], [3, N - 4]]) for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = Math.max(Math.abs(x), Math.abs(y)); setz(a + x, b + y, d !== 2 && d !== 4); }
  const o = QR_ORT[v]; for (const a of o) for (const b of o) if (!F[b][a]) for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) setz(a + x, b + y, Math.max(Math.abs(x), Math.abs(y)) !== 1);
  for (let i = 8; i < N - 8; i++) { if (!F[6][i]) setz(i, 6, i % 2 === 0); if (!F[i][6]) setz(6, i, i % 2 === 0); }
  const format = (m) => { let r = m; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >> 9) * 1335; const w = (m << 10 | r) ^ 21522, b = (i) => w >> i & 1; for (let i = 0; i < 6; i++) setz(8, i, b(i)); setz(8, 7, b(6)); setz(8, 8, b(7)); setz(7, 8, b(8)); for (let i = 9; i < 15; i++) setz(14 - i, 8, b(i)); for (let i = 0; i < 8; i++) setz(N - 1 - i, 8, b(i)); for (let i = 8; i < 15; i++) setz(8, N - 15 + i, b(i)); setz(8, N - 8, 1); };
  format(0);
  if (v > 6) { let r = v; for (let i = 0; i < 12; i++) r = r << 1 ^ (r >> 11) * 7973; const w = v << 12 | r; for (let i = 0; i < 18; i++) { const a = N - 11 + i % 3, b = i / 3 | 0; setz(a, b, w >> i & 1); setz(b, a, w >> i & 1); } }
  let i = 0; for (let r = N - 1; r > 0; r -= 2) { if (r === 6) r = 5; for (let k = 0; k < N; k++) for (const x of [r, r - 1]) { const y = (r + 1 & 2) ? k : N - 1 - k; if (F[y][x]) continue; M[y][x] = i < folge.length * 8 ? folge[i >> 3] >> 7 - (i & 7) & 1 : 0; i++; } }
  const REGEL = [(x, y) => (x + y) % 2, (x, y) => y % 2, (x) => x % 3, (x, y) => (x + y) % 3, (x, y) => ((x / 3 | 0) + (y / 2 | 0)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
  const umlegen = (m) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!F[y][x] && REGEL[m](x, y) === 0) M[y][x] ^= 1; };
  const strafe = () => { let s = 0, dunkel = 0; for (let y = 0; y < N; y++) for (const q of [(x) => M[y][x], (x) => M[x][y]]) { let n = 1; for (let x = 1; x <= N; x++) if (x < N && q(x) === q(x - 1)) n++; else { if (n > 4) s += n - 2; n = 1; } } for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { dunkel += M[y][x]; if (x && y && M[y][x] === M[y - 1][x] && M[y][x] === M[y][x - 1] && M[y][x] === M[y - 1][x - 1]) s += 3; } return s + 10 * Math.floor(Math.abs(dunkel / N / N - .5) * 20); };
  let best = [Infinity, 0]; for (let m = 0; m < 8; m++) { umlegen(m); format(m); const s = strafe(); if (s < best[0]) best = [s, m]; umlegen(m); }
  umlegen(best[1]); format(best[1]); return M;
};
// Rounded dots, the three corners as soft frames
const qrBild = (text, g) => {
  const M = qrMatrix(text); if (!M) return "";
  const n = M.length, ecken = [[0, 0], [n - 7, 0], [0, n - 7]], inEcke = (x, y) => ecken.some(([a, b]) => x >= a && x < a + 7 && y >= b && y < b + 7); let p = "";
  M.forEach((z, y) => z.forEach((w, x) => { if (w && !inEcke(x, y)) p += `M${x + .34} ${y + .04}h.32a.3.3 0 0 1 .3.3v.32a.3.3 0 0 1-.3.3h-.32a.3.3 0 0 1-.3-.3v-.32a.3.3 0 0 1 .3-.3Z`; }));
  for (const [x, y] of ecken) p += `M${x + 1.6} ${y}h3.8a1.6 1.6 0 0 1 1.6 1.6v3.8a1.6 1.6 0 0 1-1.6 1.6h-3.8a1.6 1.6 0 0 1-1.6-1.6v-3.8a1.6 1.6 0 0 1 1.6-1.6ZM${x + 1.6} ${y + 1}a.6.6 0 0 0-.6.6v3.8a.6.6 0 0 0 .6.6h3.8a.6.6 0 0 0 .6-.6v-3.8a.6.6 0 0 0-.6-.6ZM${x + 2.7} ${y + 2}h1.6a.7.7 0 0 1 .7.7v1.6a.7.7 0 0 1-.7.7h-1.6a.7.7 0 0 1-.7-.7v-1.6a.7.7 0 0 1 .7-.7Z`;
  return `<svg viewBox="0 0 ${n} ${n}" style="width:${g}px;height:${g}px"><path fill-rule="evenodd" d="${p}"/></svg>`;
};

/* ---------- Coloured light in the background ---------- */
// Hue in degrees and colourfulness from 0 to 1
const ton = ([r, g, b]) => { const M = Math.max(r, g, b), d = M - Math.min(r, g, b); return [d ? 60 * (M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) : 0, d / 255]; };
// Second colour of the cover, at least 50 degrees from the first; null if there is none
const zweite = (q, f) => {
  const F = Array.from({ length: 12 }, () => [0, 0, 0, 0]), [h0] = ton(f);
  for (let k = 0; k < q.length; k += 4) { const p = [q[k], q[k + 1], q[k + 2]], [h, d] = ton(p); if (d < .1) continue; const e = F[Math.floor(h / 30) % 12]; e[0] += d * d; p.forEach((x, n) => { e[n + 1] += d * d * x; }); }
  const viel = Math.max(...F.map((e) => e[0])), [e] = F.filter((e, n) => { const d = Math.abs(n * 30 + 15 - h0); return Math.min(d, 360 - d) >= 50 && e[0] > Math.max(.8, viel * .08); }).sort((a, b) => b[0] - a[0]);
  return e ? e.slice(1).map((x) => x / e[0]) : null;
};
// More saturated and equally bright for all hues, otherwise yellow glares and blue disappears
const lichtfarbe = (c) => { const M = Math.max(...c), m = Math.min(...c) * .45, x = c.map((y) => (y - m) / Math.max(1, M - m)); return x.map((y) => Math.round(y * Math.min(170, 62 / Math.max(.05, .3 * x[0] + .59 * x[1] + .11 * x[2])))); };

/* ---------- Where the songs come from ---------- */
// Both sources offer the same interface. A song: { id, uri, titel (title), wer (artists), dauer (duration), gast (guest request), hoch (boosted), fest (already sent to the speaker, cannot be moved or removed) }
// liste is a part of the queue, ab = index of its first song, lauf = id of the current song
// "Play next" is a boost: after the songs already boosted, before all others. Returns the index; ab = first free one
const boostEnde = (liste, ab) => { while (liste[ab]?.hoch) ab++; return ab; };
// Drawn covers for the demo, so no image files are needed
const cover = (n, a, b, c) => "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300"><rect width="300" height="300" fill="${a}"/>${[
  `<path d="M0 300 150 40l150 260Z" fill="${b}"/><path d="M75 300 150 170l75 130Z" fill="${c}"/>`,
  `<path d="M60 240Q60 60 240 60 240 240 60 240Z" fill="${b}"/><path d="M60 240 240 60" stroke="${c}" stroke-width="8"/>`,
  `<circle cx="150" cy="150" r="90" fill="${c}"/><path d="M0 170h300v130H0Z" fill="${b}"/><path d="M130 300 146 170h8l16 130Z" fill="${a}"/>`,
  [130, 100, 70, 40].map((r, i) => `<circle cx="150" cy="150" r="${r}" fill="none" stroke="${i % 2 ? c : b}" stroke-width="14"/>`).join(""),
  `<path d="M50 60h200v180H50Z" fill="${b}"/><circle cx="200" cy="110" r="28" fill="${c}"/><path d="M50 240 130 140l80 100Z" fill="${a}"/>`,
  `<circle cx="150" cy="150" r="105" fill="${b}"/><circle cx="150" cy="150" r="72" fill="${c}"/><circle cx="150" cy="150" r="58" fill="${a}"/>`,
  `<circle cx="150" cy="150" r="95" fill="none" stroke="${b}" stroke-width="34"/><path d="M0 134h300v32H0Z" fill="${c}"/>`,
  `<path d="M70 50h160L150 150Z" fill="${b}"/><path d="M70 250h160L150 150Z" fill="${c}"/>`][n]}</svg>`);
class Demo {
  constructor(karte) {
    this.karte = karte; this.liste = []; this.ab = 0; this.zahl = 0; this.zug = 0; this.spielt = true; this.wert = .34; this.wahl = karte._config.players[0].entity; this.link = "https://music-assistant.io";
    this.vorrat = [["cold", "Cold Light", "Nordlys", 214, "#0d2b45", "#5cc8ff", "#e8f6ff"], ["leaves", "Metal Leaves", "Hallmark Road", 187, "#26302b", "#8fae9b", "#d8c9a3"], ["golden", "Golden Hour Drive", "The Amber Coast", 221, "#3a0d12", "#ff5a36", "#ffc24b"], ["tunnel", "Tunnel Vision", "Mira Voss", 243, "#04140c", "#19d67a", "#d4204f"], ["room", "Blue Bedroom", "Late Checkout", 198, "#1a1f4b", "#6d7dff", "#f2b8ff"], ["coffee", "Coffee Cup", "Paper Lanterns", 176, "#3b1f2b", "#ff7fa8", "#ffe3d3"], ["loop", "Around the Loop", "Third Rail", 232, "#0b1d3a", "#ffb000", "#2f6bff"], ["glass", "Hourglass", "Small Hours", 205, "#f1e6d2", "#d98b3a", "#7a4a21"]]
      .map(([uri, titel, wer, dauer, a, b, c], n) => ({ uri, bild: cover(n, a, b, c), titel, wer, dauer, herz: ["golden", "tunnel", "glass"].includes(uri) }));
    for (let i = 0; i < 20; i++) this.liste.push(this._neu(i, { 3: { gast: true, hoch: true }, 4: { hoch: true }, 5: { gast: true }, 7: { gast: true } }[i]));
    // ?position=170 starts every song there (seconds), beginning with the boosted one
    this.ab0 = +new URLSearchParams(location.search).get("position") || 0; this.lauf = this.liste[this.ab0 ? 3 : 2].id; this._ab(this.ab0 || 84);
  }
  _neu(i, mehr) { return { ...this.vorrat[i % this.vorrat.length], id: "p" + this.zahl++, ...mehr }; }
  _ab(s) { this.seit = Date.now() - s * 1000; this.stand = s; }
  _i(id = this.lauf) { return this.liste.findIndex((s) => s.id === id); }
  get da() { return true; }
  get dauer() { return this.liste[this._i()]?.dauer ?? 0; }
  get stelle() { const s = this.spielt ? (Date.now() - this.seit) / 1000 : this.stand; if (this.dauer && s >= this.dauer) { this.weiter(); return 0; } return s; }
  get laut() { return this.wert; }
  get favorit() { return !!this.liste[this._i()]?.herz; }
  hass() {} stopp() {} sichtbar() {}
  bild(s) { return Promise.resolve(s.bild); }
  _zu(i) { const s = this.liste[i]; if (!s) return; this.lauf = s.id; this._ab(Math.min(this.ab0, s.dauer - 30)); this.karte._neueListe(); }
  spielen(id) { this._zu(this._i(id)); }
  weiter() { this._zu(this._i() + 1); }
  davor() { if (this.stelle > 5 || !this._i()) { this._ab(0); this.karte._takt(); } else this._zu(this._i() - 1); }
  pause() { this.stand = this.stelle; this.spielt = !this.spielt; this._ab(this.stand); this.karte._neueListe(); }
  lauter(w) { this.wert = w; }
  weg(id) { this.liste = this.liste.filter((s) => s.id !== id); this.karte._neueListe(); }
  naechstes(id) {
    const i = this._i(id); let s = this.liste[i]; if (!s) return;
    if (i > this._i()) this.liste.splice(i, 1); else s = { ...s, id: "p" + this.zahl++, gast: false };
    this.liste.splice(boostEnde(this.liste, this._i() + 1), 0, { ...s, hoch: true }); this.karte._neueListe();
  }
  merken() { const s = this.liste[this._i()]; if (s) s.herz = !s.herz; }
  spieler(e) { this.wahl = e; this.karte._neueListe(); }
  gast() {
    const n = this._i() + 1, zug = this.zug++ % 3;
    if (zug === 0) this.liste.splice(n + 2, 0, this._neu(this.zahl, { gast: true }));
    else if (zug === 1) { const s = this.liste[Math.min(this.liste.length - 1, n + 4)]; if (s) return this.naechstes(s.id); }
    else { const r = this.liste.splice(n); for (let k = r.length - 1; k > 0; k--) { const j = Math.random() * (k + 1) | 0; [r[k], r[j]] = [r[j], r[k]]; } this.liste.push(...r); }
    this.karte._neueListe();
  }
}
class MusicAssistant {
  constructor(karte) { this.karte = karte; this.liste = []; this.ab = 0; this.lauf = null; this.bilder = new Map(); this.nr = 0; this.link = null; try { this.eigen = JSON.parse(localStorage.getItem("party-view-boost")) ?? {}; } catch { this.eigen = {}; } }
  // Songs boosted on this device, id -> was a guest request. Music Assistant turns every boost into a guest request and knows none while paused, so the device remembers both.
  _merke(id, gast) { this.eigen = Object.fromEntries([...Object.entries(this.eigen).filter(([k]) => k !== id), ...(gast == null ? [] : [[id, gast]])].slice(-50)); try { localStorage.setItem("party-view-boost", JSON.stringify(this.eigen)); } catch { /* without storage it lasts until the next reload */ } }
  get wahl() {
    const S = this.h?.states ?? {}, P = this.karte._config.players.map((p) => p.entity), da = (e) => S[e] && !["unavailable", "unknown"].includes(S[e].state);
    if (da(this.fest)) return this.fest;
    return P.find((e) => S[e]?.state === "playing") ?? P.find((e) => da(e) && S[e].state === "paused") ?? P.find(da) ?? P[0];
  }
  get _s() { return this.h?.states[this.wahl]; }
  get da() { return !!this._s && !["unavailable", "unknown"].includes(this._s.state); }
  get spielt() { return ["playing", "buffering"].includes(this._s?.state); }
  get dauer() { return this._s?.attributes.media_duration || 0; }
  get stelle() { const a = this._s?.attributes ?? {}, seit = this._s?.state === "playing" ? (Date.now() - new Date(a.media_position_updated_at ?? Date.now())) / 1000 : 0; return klemme((a.media_position ?? 0) + seit, 0, this.dauer); }
  get laut() { return this._s?.attributes.volume_level ?? 0; }
  get favorit() { return this.herz?.uri === this._lied() ? this.herz.an : null; }
  _lied() { const id = String(this._s?.attributes.media_content_id ?? ""); return /^[^:/]+:\/\/track\/./.test(id) ? id : null; }
  async _ruf(command, data = {}) { return (await this.h.callService("mass_queue", "send_command", { ...(this.karte._config.config_entry_id && { config_entry_id: this.karte._config.config_entry_id }), command, data }, undefined, false, true))?.response?.result; }
  hass(h) {
    const war = this.merkmal; this.h = h; const a = this._s?.attributes ?? {};
    this.merkmal = [this.wahl, this._s?.state, a.media_content_id, a.media_title, a.active_queue].join("|");
    if (war !== this.merkmal) { this.karte._bedienung(); if (this.da) { this.holen(); this._herzFragen(); if (!this.link) this._linkFragen(); } else { this.nr++; this.liste = []; this.lauf = null; this.link = null; this.linkNr++; this.auf = Date.now(); this.karte._link(); this.karte._neueListe(); } }
  }
  sichtbar(an) {
    clearInterval(this.takt); clearInterval(this.linkTakt); this.ab_?.then((f) => f?.()).catch(() => {}); this.ab_ = null; if (!an) return;
    this.link = null; this.karte._link(); this.auf = Date.now(); if (this.h && this.da) this._linkFragen();  // never show an old code when the page opens
    this.linkTakt = setInterval(() => { if (this.da && !document.hidden && Date.now() - this.linkZeit >= LINK[this.link ? 2 : Date.now() - this.auf > 120000 ? 1 : 0] - 50) this._linkFragen(); }, LINK[0]);
    this.takt = setInterval(() => { if (this.da && !document.hidden) this.holen(); }, HOLEN);
    if (this.h) { this.ab_ = this.h.connection?.subscribeEvents(() => this.holen(), "mass_queue"); this.ab_?.catch(() => {}); if (this.da) this.holen(); }  // users without admin rights get no events, then the interval has to do
  }
  stopp() { this.sichtbar(false); clearTimeout(this.spaeter); this.nr++; }
  // At most once per second; answers requested before one of our own commands no longer count
  holen() { if (this.spaeter) return; this.spaeter = setTimeout(() => { this.spaeter = null; this._holen(); }, Math.max(0, 1000 - (Date.now() - (this.zuletzt ?? 0)))); }
  async _holen() {
    const player_id = this._s?.attributes.active_queue; this.zuletzt = Date.now(); const nr = ++this.nr;
    try {
      const Q = player_id ? await this._ruf("player_queues/get_active_queue", { player_id }) : null; let liste = [], ab = 0;
      if (Q) { ab = Math.max(0, (Q.current_index ?? 0) - DAVOR); liste = await this._ruf("player_queues/items", { queue_id: Q.queue_id, limit: MENGE, offset: ab }) ?? []; }
      if (nr !== this.nr) return;
      this.queue = Q?.queue_id; this.ab = ab; this.lauf = Q?.current_item?.queue_item_id ?? liste[(Q?.current_index ?? 0) - ab]?.queue_item_id ?? null;
      this.liste = liste.map((q, i) => { const m = q.media_item ?? {}, x = q.extra_attributes ?? {}; return { id: q.queue_item_id, uri: m.uri ?? "", titel: m.name || q.name, wer: (m.artists ?? []).map((a) => a.name).join(", "), dauer: q.duration || m.duration || 0, herz: !!m.favorite, gast: this.eigen[q.queue_item_id] ?? !!x.party_guest, hoch: this._hoch(q), fest: ab + i <= (Q.last_locked_index ?? Q.current_index ?? 0) }; });
      this.karte._neueListe();
    } catch { if (nr === this.nr) this.holen(); }
  }
  // Show first, then send; afterwards, also after an error, Music Assistant decides
  async _tun(aendern, senden, fehler) {
    this.nr++; aendern?.(); if (aendern) this.karte._neueListe();
    try { await senden(); } catch { this.karte._hinweis(fehler); }
    this.nr++; this.holen();
  }
  _dienst(d, s, daten = {}) { return this.h.callService(d, s, { entity_id: this.wahl, ...daten }); }
  // Covers come through Home Assistant, so the tablet needs no internet access
  bild(s) {
    if (!s.uri) return Promise.resolve(null);
    if (!this.bilder.has(s.uri)) { if (this.bilder.size > 60) this.bilder.delete(this.bilder.keys().next().value); this.bilder.set(s.uri, this.h.callWS({ type: "mass_queue/get_image", entity_id: this.wahl, media_uri: s.uri, force_download: true }).then((r) => (r.status && r.image) || null).catch(() => { this.bilder.delete(s.uri); return null; })); }
    return this.bilder.get(s.uri);
  }
  spielen(id) { return this._tun(() => { this.lauf = id; }, () => this._ruf("player_queues/play_index", { queue_id: this.queue, index: id }), this.karte._t.ePlay); }
  weg(id) { return this._tun(() => { this.liste = this.liste.filter((s) => s.id !== id); }, () => this._ruf("player_queues/delete_item", { queue_id: this.queue, item_id_or_index: id }), this.karte._t.eRemove); }
  naechstes(id) {
    const i = this.liste.findIndex((s) => s.id === id), l = this.liste.findIndex((s) => s.id === this.lauf), s = this.liste[i]; if (!s) return;
    if (i <= l) return this._tun(null, async () => {  // already played: append it and boost it from there; with "next" it would be locked right behind the current song, ahead of the boosted ones
      await this._ruf("player_queues/play_media", { queue_id: this.queue, media: s.uri, option: "add" });
      const alle = await this._kommende(500), neu = alle.filter((q) => q.media_item?.uri === s.uri && !this._hoch(q)).pop(); if (neu) await this._boosten(neu.queue_item_id, false, alle);
    }, this.karte._t.eNext);
    return this._tun(() => { this.liste.splice(i, 1); let n = l + 1; while (this.liste[n]?.fest) n++; this.liste.splice(boostEnde(this.liste, n), 0, { ...s, hoch: true }); }, () => this._boosten(id, s.gast), this.karte._t.eNext);
  }
  _hoch(q) { return !!q.extra_attributes?.party_boosted || q.queue_item_id in this.eigen; }
  // What can still be moved
  async _kommende(limit = MENGE) { const Q = await this._ruf("player_queues/get_active_queue", { player_id: this.queue }); return await this._ruf("player_queues/items", { queue_id: this.queue, limit, offset: (Q?.last_locked_index ?? Q?.current_index ?? -1) + 1 }) ?? []; }
  async _boosten(id, gast, alle) {
    alle ??= await this._kommende(); const i = alle.findIndex((q) => q.queue_item_id === id), rest = alle.filter((q) => q.queue_item_id !== id); if (i < 0) throw new Error("already sent to the speaker");
    const n = boostEnde(rest.map((q) => ({ hoch: this._hoch(q) })), 0);
    // Boosting in Music Assistant also shows it to the guests. While paused it would start the music, and it would skip boosts only this device knows: then just move the song, also if boosting is disabled there.
    let ging = false; if (this.spielt && rest.slice(0, n).every((q) => q.extra_attributes?.party_boosted)) try { await this._ruf("party/boost_queue_item", { queue_item_id: id }); ging = true; } catch { /* then move it */ }
    if (!ging && n !== i) await this._ruf("player_queues/move_item", { queue_id: this.queue, queue_item_id: id, pos_shift: n - i });
    this._merke(id, !!gast);
  }
  weiter() { return this._tun(null, () => this._dienst("media_player", "media_next_track"), this.karte._t.eSkip); }
  davor() { return this._tun(null, () => this._dienst("media_player", "media_previous_track"), this.karte._t.ePrev); }
  pause() { return this._tun(null, () => this._dienst("media_player", "media_play_pause"), this.karte._t.ePause); }
  lauter(w) { Promise.resolve(this._dienst("media_player", "volume_set", { volume_level: Math.round(w * 100) / 100 })).catch(() => this.karte._hinweis(this.karte._t.eVol)); }
  // The queue moves along, including the position
  spieler(e) {
    const von = this.wahl; if (e === von) return;
    return this._tun(null, async () => { if (this.liste.length) await this.h.callService("music_assistant", "transfer_queue", { entity_id: e, source_player: von, auto_play: this.spielt }); this.fest = e; this.hass(this.h); }, this.karte._t.ePlayer);
  }
  async _herzFragen() {
    const uri = this._lied(); if (!uri || this.herz?.uri === uri) return;
    const h = this.herz = { uri, an: null };
    try { h.an = !!(await this._ruf("music/item_by_uri", { uri })).favorite; } catch { if (this.herz === h) this.herz = null; }
    this.karte._bedienung();
  }
  async merken() {
    const h = this.herz; if (h?.an == null || h.uri !== this._lied()) return; h.an = !h.an;
    try {
      if (h.an) await this._ruf("music/favorites/add_item", { item: h.uri });
      else { const e = await this._ruf("music/item_by_uri", { uri: h.uri }); if (e?.provider !== "library") throw 0; await this._ruf("music/favorites/remove_item", { media_type: "track", library_item_id: e.item_id }); }  // removing only works with the library id
    } catch { h.an = !h.an; this.karte._hinweis(this.karte._t.eFav); }
    this.karte._bedienung();
  }
  // Without party mode there is no answer. Only the latest answer counts; only a new code is drawn.
  linkNr = 0; linkZeit = 0;
  async _linkFragen() { const nr = ++this.linkNr; this.linkZeit = Date.now(); let l = null; try { l = await this._ruf("party/url") || null; } catch {} if (nr !== this.linkNr) return; this.link = l; this.karte._link(); }
}

/* ---------- The card ---------- */
// Bookmark for favourites; the soft shadow is stacked, a filter would cost more on slow tablets
const BAND = `<svg viewBox="0 0 20 46">${[[-1, 1, .22], [-2, 2.2, .18], [-3.2, 3.6, .13], [-4.4, 5, .08], [0, 0]].map(([x, y, a]) => `<path d="M0 3a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v43l-10-9-10 9Z" transform="translate(${x} ${y})" style="fill:${a ? `rgba(0,0,0,${a})` : "var(--g)"}"/>`).join("")}</svg>`;
// Sound bars: one bar with 16 steps (110 bpm). Each bar is an instrument, [step, height]. They are off while the current song is centred, so the groove always starts on the first beat
const GROOVE = [[[0, 1], [6, .6], [8, .92], [14, .45]], [[0, .5], [3, .75], [7, .6], [10, .85], [13, .55]], [[0, .4], [4, 1], [7, .35], [12, .95], [15, .45]], [[0, .55], [2, .8], [4, .5], [6, .8], [8, .55], [10, .8], [12, .5], [14, .9]]];
const TAKT = GROOVE.map((spiel, n) => {
  const bild = (wo, h) => `${(wo * 6.25).toFixed(2)}% { transform: scaleY(${h.toFixed(2)}); }`, tief = (i) => { const [a, h] = spiel[i], b = spiel[i + 1]?.[0] ?? 16 + spiel[0][0]; return Math.max(.2, h - (b - a) * .17); };
  const rand = spiel[0][0] ? tief(spiel.length - 1) : spiel[0][1];
  return `@keyframes takt${n} { 0%, ${bild(16, rand)} ${spiel.map(([s, h], i) => (s ? bild(s - .55, tief((i || spiel.length) - 1)) : "") + bild(s, h)).join(" ")} ${spiel[0][0] ? "" : bild(15.45, tief(spiel.length - 1))} } .eq u:nth-child(${n + 1}) i { animation-name: takt${n}; }`;
}).join("\n  ");
const STIL = `
  :host { display: block; position: relative; isolation: isolate; height: 100vh; height: 100dvh; overflow: hidden; background: #0b0b12; color: #e6e3de; font-family: Roboto, sans-serif; line-height: normal; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; }
  * { box-sizing: border-box; }
  .buehne { position: absolute; left: 0; top: 0; width: 1280px; height: 800px; transform-origin: 0 0; }
  .grund { position: absolute; inset: 0; } .grund canvas { position: absolute; inset: 0; width: 100%; height: 100%; will-change: transform; }
  .abs { position: absolute; } svg { display: block; fill: currentColor; flex: none; }
  button { display: flex; align-items: center; justify-content: center; margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; touch-action: manipulation; }
  button:disabled, .ruht { opacity: .32; pointer-events: none; }
  /* nearly invisible fill: otherwise the graphics chip of the Fire HD 10 squashes the layers */
  .abs:not(.feld), .karte, .tx, .gr, .re, .ze, .tat { will-change: transform, opacity; background-color: rgba(128,128,128,.004); }
  .kn { width: 58px; height: 58px; border-radius: 50%; background: rgba(230,227,222,.12); }
  .kn.pl { width: 84px; height: 64px; border-radius: 24px; background: var(--a); color: var(--b); }
  .pille { gap: 8px; height: 44px; padding: 0 16px; border-radius: 22px; background: rgba(230,227,222,.1); font-size: 15px; font-weight: 500; white-space: nowrap; }
  .pille.an { background: var(--a); color: var(--b); }
  .pille:active, .kn:active { filter: brightness(1.25); }
  .leiste { position: relative; flex: 1; height: 6px; border-radius: 6px; background: rgba(230,227,222,.2); overflow: hidden; } .leiste i { position: absolute; inset: 0; border-radius: inherit; background: var(--a); transform: translateX(calc(var(--p, 0) * 100% - 100%)); }
  /* The current song: scrolled away it shows a target and the progress, a tap jumps back; otherwise it opens the player details */
  .ende { position: relative; overflow: hidden; touch-action: none; } .ende > * { position: relative; } .ende u { position: absolute; inset: 0; background: var(--a); opacity: .38; transform-origin: 0 50%; transform: scaleX(0); transition: transform .2s; } .ende.haelt u { transform: none; transition: transform ${HALTEN}ms linear; }
  .ziel { position: relative; flex: 1; min-width: 0; overflow: hidden; padding: 0 12px 0 6px; } .ziel > * { position: relative; } .ziel u { position: absolute; inset: 0; background: var(--a); opacity: .38; transform-origin: 0 50%; transform: scaleX(0); transition: transform .5s cubic-bezier(.3,.7,.3,1), background-color .6s; } .ziel.weg u { transform: scaleX(var(--p, 0)); }
  .ziel .bild { flex: none; width: 32px; height: 32px; border-radius: 50%; overflow: hidden; display: grid; place-items: center; background: rgba(230,227,222,.08); } .ziel img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; } .ziel img:not([src]) { display: none; }
  .ziel .name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; text-align: left; } .ziel .tausch { flex: none; display: grid; } .tausch svg { grid-area: 1/1; opacity: .75; transition: transform .35s, opacity .35s; } .ziel.weg .tausch svg:first-child { opacity: 0; transform: rotate(90deg) scale(.4); } .ziel:not(.weg) .tausch svg:last-child { opacity: 0; transform: rotate(-90deg) scale(.4); }
  .laut { touch-action: none; cursor: pointer; } .laut .leiste { height: 12px; }
  .herz[aria-pressed=true] svg { color: var(--a); }
  .pl, .an, .laut i, .lauf .leiste i { transition: background-color .6s, color .6s; }
  .feld { touch-action: none; cursor: grab; }
  .karte { position: absolute; left: 30px; top: ${MITTE - HOCH / 2}px; width: ${BREIT}px; height: ${HOCH}px; border-radius: 32px; }
  .gl, .fe { position: absolute; inset: 0; border-radius: 32px; will-change: opacity; }
  .gl { background: linear-gradient(168deg, rgba(255,255,255,.13), rgba(255,255,255,.03) 42%, rgba(255,255,255,0) 70%, rgba(255,255,255,.045)), rgba(var(--f, 58,60,66), .5); box-shadow: 0 2px 5px rgba(0,0,0,.22); }
  .fe { opacity: 0; background: linear-gradient(168deg, rgba(255,255,255,.1), rgba(255,255,255,0) 60%), rgb(var(--d, 49,50,54)); }
  .co { position: absolute; left: 11px; top: 11px; width: 112px; height: 112px; border-radius: 20px; overflow: hidden; display: grid; place-items: center; background: rgba(230,227,222,.08); color: rgba(230,227,222,.5); }
  .co img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; } .co img:not([src]) { display: none; }
  .du { position: absolute; inset: 0; background: #0b0b12; opacity: 0; will-change: opacity; }
  .tx { position: absolute; left: 146px; top: 0; width: 600px; height: 100%; display: flex; flex-direction: column; justify-content: center; transform-origin: 0 50%; white-space: nowrap; }
  .gr { transition: transform .2s; } .karte.faehrt .gr { transition: none; }
  .t { width: 380px; overflow: hidden; text-overflow: ellipsis; } .t.a { font-size: 27px; font-weight: 700; } .t.b { margin-top: 3px; font-size: 19px; color: rgba(230,227,222,.75); } .karte.lauf .t { width: 590px; }
  .ze { position: absolute; top: 94px; height: 18px; width: 590px; display: flex; align-items: center; gap: 12px; opacity: 0; font-size: 15px; pointer-events: none; } .ze span { min-width: 32px; color: rgba(230,227,222,.75); }
  .re { position: absolute; right: 26px; top: 0; height: 100%; display: flex; align-items: center; gap: 20px; transform-origin: 100% 50%; font-size: 19px; white-space: nowrap; } .re b { min-width: 70px; text-align: right; font-weight: 400; color: rgba(230,227,222,.75); }  /* colour instead of opacity: otherwise the Fire HD 10 shows a box behind the text of faded cards */
  /* Sound bars: scrolled away they replace the time of the current song. They grow with the distance (_mal), only move while the list rests (.steht) and lie flat while paused */
  .eq { display: none; align-items: flex-end; gap: 5px; height: 32px; transform-origin: 50% 100%; transition: transform .4s; } .lauf .eq.da { display: flex; } .lauf .re b { display: none; } .pause .eq { transform: scaleY(.2); }
  .eq u, .eq i { display: block; width: 6px; height: 100%; transform-origin: 50% 100%; } .eq u { transform: scaleY(0); } .eq i { border-radius: 3px; background: var(--a); animation: takt0 2.18s ease-out infinite paused; } .steht:not(.pause) .eq i { animation-play-state: running; }
  ${TAKT}
  /* A boost lights the card from the right (.licht). While the song plays, the light retreats with the tip of the progress bar (.strom, --x = position of the tip). The current song without a boost gets the same light while scrolled away (.fern). Guest requests carry a sticker, favourites a bookmark (.merk) */
  .lade, .oben, .gast, .merk { position: absolute; display: none; will-change: opacity; background-color: rgba(128,128,128,.004); } .boost .lade, .boost .oben, .vongast .gast, .fav .merk { display: block; animation: auf .5s; } @keyframes auf { from { opacity: 0; } }
  .lade, .oben { inset: 0; border-radius: 32px; overflow: hidden; pointer-events: none; } .licht, .strom { position: absolute; inset: 0; transition: opacity .8s; } .licht, .strom { opacity: 0; } .boost:not(.lauf) .licht, .lauf.fern:not(.boost) .licht, .boost.lauf .strom { opacity: 1; } .lauf .lade, .fern .lade { display: block; }
  .licht { background: linear-gradient(100deg, rgba(var(--r),0) 46%, rgba(var(--r),.42)); } .strom { background: linear-gradient(90deg, rgba(var(--r),0) calc(var(--x, 190px) - 60px), rgba(var(--r),.17) calc(var(--x, 190px) + 60px), rgba(var(--r),.24)); }
  .oben svg { position: absolute; right: 118px; top: -30px; color: var(--g); transform: rotate(12deg); transition: opacity .2s; } .offen .oben svg { opacity: 0; } .oben .wort { right: 175px; top: 57px; width: 87px; height: 26px; overflow: visible; color: var(--w); transform: skewX(-14deg); } .wort path { fill: none; stroke: currentColor; stroke-width: 2.4; }
  /* The bolt sits inside the progress bar: grey below, the fill above. That is why this row exists a second time (.vor) for a boosted current song */
  .vor { display: none; pointer-events: none; } .boost.lauf .vor { display: flex; } .vor span { visibility: hidden; } .vor .leiste { background: none; } .boost.lauf .tx:not(.vor) .leiste i { opacity: 0; }
  .karte.boost .t { width: 300px; }
  .merk { left: 92px; top: 4px; width: 20px; height: 48px; pointer-events: none; } .merk svg { width: 20px; height: 46px; overflow: visible; }
  .gast { left: -14px; top: -9px; width: 60px; height: 60px; color: var(--gs); transform: rotate(-10deg); } .gast svg { position: absolute; } .gast svg:nth-child(1) { left: 0; top: 2px; width: 60px; height: 60px; fill: rgba(0,0,0,.3); } .gast svg:nth-child(2) { inset: 0; width: 60px; height: 60px; fill: var(--g); } .gast svg:nth-child(3) { left: 16px; top: 16px; }
  .tat { position: absolute; left: 0; top: 77px; display: flex; gap: 10px; opacity: 0; pointer-events: none; transition: opacity .2s; } .tat .pille { height: 46px; border-radius: 23px; background: rgba(230,227,222,.16); } .offen .tat { opacity: 1; } .offen .tat button:not(:disabled) { pointer-events: auto; } .offen .tat button:disabled { opacity: .32; }
  .meldung { z-index: 95; left: 470px; top: 590px; width: 780px; display: flex; justify-content: center; pointer-events: none; opacity: 0; transition: opacity .25s; } .meldung.da { opacity: 1; } .meldung span { padding: 11px 20px; border-radius: 22px; background: rgba(40,42,48,.96); font-size: 15px; }
  .leer { left: 470px; top: 210px; width: 780px; text-align: center; font-size: 22px; font-weight: 500; display: none; } .leer small { display: block; margin-top: 8px; font-size: 16px; font-weight: 400; opacity: .7; }
  .ohne .leer { display: block; } .ohne .feld { visibility: hidden; }
  .plan img { width: 100%; height: 100%; object-fit: contain; border-radius: 16px; } .solo .plan { display: none; } .solo .qr { top: 238px !important; } .solo .wunsch { top: 492px !important; }`;
class Party extends HTMLElement {
  setConfig(c) {
    if (!c.players?.length) throw new Error("party-view: players is missing");
    this._config = c; this._t = TEXT[c.language] ?? TEXT.en; this._quelle?.stopp(); if (!this.shadowRoot) this._bauen();
    this._karten.forEach((z) => z.d.remove()); this._karten.clear(); this._liste = []; this._pos = this._ziel = 0; this._bildFuer = null;
    this._quelle = c.demo ? new Demo(this) : new MusicAssistant(this);
    this.$(".boxen").innerHTML = c.players.map((p) => `<button class="pille" data-tun="spieler" data-wert="${sicher(p.entity)}">${svg("box", 20)}${sicher(p.name ?? p.entity)}</button>`).join("");
    const i = this.$(".plan img"); if (c.image) i.src = c.image; else i.removeAttribute("src"); this.$(".buehne").classList.toggle("solo", !c.image);
    if (this._hass) this._quelle.hass(this._hass);
    if (this.isConnected) this._quelle.sichtbar(true);
    this._link(); this._neueListe(true);
  }
  set hass(h) { this._hass = h; this._quelle?.hass(h); if (!this._zieht) this._bedienung(); }
  getCardSize() { return 12; }
  static getStubConfig() { return { demo: true, players: [{ entity: "media_player.kitchen", name: "Kitchen" }, { entity: "media_player.living_room", name: "Living room" }] }; }
  $(s) { return this.shadowRoot.querySelector(s); }
  connectedCallback() {
    this._auge ??= new ResizeObserver(() => this._passen()); this._auge.observe(this); this._quelle?.sichtbar(true);
    this._uhr = setInterval(() => { if (!document.hidden) this._takt(); }, 1000); this._los();
  }
  disconnectedCallback() { this._auge?.disconnect(); this._quelle?.sichtbar(false); clearInterval(this._uhr); clearTimeout(this._heimUhr); cancelAnimationFrame(this._bild); this._bild = 0; }
  _passen() { const b = this.clientWidth, h = this.clientHeight; if (!b || !h) return; const f = this._mass = Math.min(b / 1280, h / 800); this.$(".buehne").style.transform = `translate(${(b - 1280 * f) / 2}px,${(h - 800 * f) / 2}px) scale(${f})`; }
  _bauen() {
    this._karten = new Map(); this._frei = []; this._mass = 1;
    this.attachShadow({ mode: "open" }).innerHTML = `<style>${STIL}</style><div class="grund"></div><div class="buehne">
      <button class="abs qr" data-tun="qr" aria-label="QR code" style="left:117px;top:92px;width:236px;height:236px"></button>
      <div class="abs wunsch" style="left:75px;top:346px;width:320px;text-align:center;font-size:18px;font-weight:500;opacity:.8"></div>
      <button class="abs plan" data-tun="heimweg" aria-label="${this._t.back}" style="left:82px;top:440px;width:300px;height:250px"><img alt=""></button>
      <div class="abs feld" style="left:${X - 30}px;top:0;width:${BREIT + 60}px;height:650px"></div><div class="abs leer"></div><div class="abs meldung" role="status"></div>
      <div class="abs" style="left:${X}px;top:656px;height:64px;display:flex;align-items:center;gap:14px"><button class="kn" data-tun="davor" aria-label="${this._t.prev}">${svg("davor", 28)}</button><button class="kn pl" data-tun="pause" aria-label="${this._t.pause}"></button><button class="kn" data-tun="weiter" aria-label="${this._t.skip}">${svg("danach", 28)}</button></div>
      <div class="abs laut" role="slider" aria-label="${this._t.vol}" style="left:${X + 262}px;top:656px;width:${BREIT - 262}px;height:64px;display:flex;align-items:center;gap:16px">${svg("ton", 26)}<div class="leiste"><i></i></div><span style="min-width:44px;text-align:right;font-size:16px;opacity:.75"></span></div>
      <div class="abs" style="left:${X}px;top:738px;width:${BREIT}px;display:flex;gap:10px"><div class="boxen" style="display:flex;gap:10px"></div><button class="pille ziel" data-tun="info"><u></u><span class="bild">${svg("note", 18)}<img alt=""></span><span class="name"></span><span class="tausch">${svg("info", 20)}${svg("ziel", 20)}</span></button><button class="pille herz" data-tun="herz"></button><button class="pille ende"><u></u>${svg("aus", 20)}<span>${this._t.end}</span></button></div></div>`;
    this.shadowRoot.addEventListener("click", (e) => { const k = e.target.closest?.("[data-tun]"); if (k && !k.disabled) this._tun(k.dataset.tun, k.dataset.wert); });
    this._beenden(this.$(".ende")); this._wischen(this.$(".feld")); this._regler(this.$(".laut"));
  }
  // Ending needs a long press that fills the button; a tap explains it
  _beenden(k) {
    let uhr = 0; const los = () => { clearTimeout(uhr); uhr = 0; k.classList.remove("haelt"); };
    k.addEventListener("contextmenu", (e) => e.preventDefault());
    k.addEventListener("pointerdown", () => { los(); k.classList.add("haelt"); uhr = setTimeout(() => { los(); this._tun("ende"); }, HALTEN); });
    k.addEventListener("pointerup", () => { if (uhr) this._hinweis(this._t.hold); los(); });
    for (const t of ["pointercancel", "pointerleave"]) k.addEventListener(t, los);
  }
  _tun(was, wert) {
    const q = this._quelle;
    if (was === "qr") return q.gast?.();
    if (was === "heimweg" || was === "ende") { if (!this._config.back) return history.back(); history.pushState(null, "", this._config.back); return void window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } })); }
    if (was === "info" && (this._weg || (this._ort(this._lauf) >= 0 && Math.abs(this._pos - this._ort(this._lauf)) > .5))) return this._heim();
    if (was === "info") return void this.dispatchEvent(new CustomEvent("hass-more-info", { bubbles: true, composed: true, detail: { entityId: q.wahl } }));
    if (was === "herz") { q.merken(); return this._bedienung(); }
    if (was === "spieler") return void q.spieler(wert);
    if (was !== "pause") this._folgen = true; q[was](); this._bedienung();  // previous, pause, next
  }
  /* --- Everything outside the carousel --- */
  _link() {
    const l = this._quelle.link; if (l === this._linkFuer) return; this._linkFuer = l;
    this.$(".qr").innerHTML = l ? qrBild(l, 236) : ""; this.$(".wunsch").textContent = l ? this._t.wish : "";
  }
  _bedienung() {
    const q = this._quelle, da = q.da, setz = (e, h) => { if (e._h !== h) { e._h = h; e.innerHTML = h; } };
    setz(this.$(".pl"), svg(q.spielt ? "pause" : "start", 34)); this.$(".pl").setAttribute("aria-label", q.spielt ? this._t.pause : this._t.start);
    for (const b of this.shadowRoot.querySelectorAll(".kn")) b.disabled = !da || !this._liste.length;
    for (const b of this.shadowRoot.querySelectorAll(".boxen .pille")) { const s = this._hass?.states[b.dataset.wert]?.state; b.classList.toggle("an", da && b.dataset.wert === q.wahl); b.disabled = !this._config.demo && (!s || ["unavailable", "unknown"].includes(s)); }
    const f = q.favorit; setz(this.$(".herz"), svg(f ? "merkVoll" : "merkLeer", 20) + this._t.fav); this.$(".herz").disabled = !da || f == null; this.$(".herz").setAttribute("aria-pressed", !!f);
    const jetzt = f != null && this._liste.find((x) => x.id === this._lauf);  // button and bookmark show the same, also for the same song further down
    if (jetzt) for (const x of this._liste) if (x.uri === jetzt.uri && !!x.herz !== f) { x.herz = f; this._karten.get(x.id)?.d.classList.toggle("fav", f); }
    this.$(".laut").classList.toggle("ruht", !da); if (!this._zieht) this._lautZeigen(q.laut);
    this.$(".feld").classList.toggle("pause", !q.spielt);
    const leer = !da ? this._t.off : !this._liste.length ? this._t.empty : "";
    this.$(".buehne").classList.toggle("ohne", !!leer); setz(this.$(".leer"), leer);
  }
  _lautZeigen(w) { this.$(".laut i").style.setProperty("--p", w); this.$(".laut span").textContent = Math.round(w * 100) + this._t.pct; }
  _hinweis(t) { const m = this.$(".meldung"); m.innerHTML = `<span>${sicher(t)}</span>`; m.classList.add("da"); clearTimeout(this._meldUhr); this._meldUhr = setTimeout(() => m.classList.remove("da"), 4000); }
  _regler(e) {
    let zuletzt = 0, wert = 0;
    const zu = (ev, ende) => { const r = e.querySelector(".leiste").getBoundingClientRect(); wert = klemme((ev.clientX - r.left) / r.width, 0, 1); this._lautZeigen(wert); if (ende || Date.now() - zuletzt > 200) { zuletzt = Date.now(); this._quelle.lauter(wert); } };
    e.addEventListener("pointerdown", (ev) => { e.setPointerCapture(ev.pointerId); this._zieht = true; clearTimeout(this._lautUhr); zu(ev); });
    e.addEventListener("pointermove", (ev) => { if (this._zieht && e.hasPointerCapture(ev.pointerId)) zu(ev); });
    const ende = (ev) => { if (!this._zieht) return; if (ev.type === "pointerup") zu(ev, true); clearTimeout(this._lautUhr); this._lautUhr = setTimeout(() => { this._zieht = false; this._bedienung(); }, 1500); };  // the player reports the new value a little later
    e.addEventListener("pointerup", ende); e.addEventListener("pointercancel", ende);
  }
  // Colours and background follow the current song
  async _faerben() {
    const n = this._liste.findIndex((x) => x.id === this._lauf), s = this._liste[n], fuer = s ? s.uri : ""; if (fuer === this._bildFuer) return; this._bildFuer = fuer; clearTimeout(this._vorUhr);
    const { f, c } = await this._farben(s); if (this._bildFuer !== fuer) return;
    const misch = (n, zu) => `rgb(${f.map((x, k) => Math.round(x * n + zu[k] * (1 - n)))})`;  // r, a: accent; b: text on it; w: word in the bolt; g, gs: sticker and its icon
    for (const [k, v] of Object.entries({ r: f, a: `rgb(${f})`, b: misch(.14, [0, 0, 0]), w: misch(.26, [13, 13, 20]), g: misch(.58, [27, 27, 34]), gs: misch(.3, [255, 255, 255]) })) this.style.setProperty("--" + k, v);
    const G = this.$(".grund"), alt = [...G.children].filter((x) => x !== c); G.append(c);
    if (alt.length) c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: "ease" }).finished.catch(() => {}).then(() => alt.forEach((x) => { if (x !== G.lastChild) x.remove(); }));
    this._vorUhr = setTimeout(() => { const x = this._liste[this._liste.findIndex((x) => x.id === this._lauf) + 1]; if (x && this.isConnected) this._farben(x); }, 1200);  // prepare the next song in advance, not in the middle of the change
  }
  // Accent and background of a song, the last two are kept
  _farben(s) {
    const uri = s?.uri ?? "", V = (this._vorrat ??= new Map()); let p = V.get(uri); if (p) return p;
    p = this._rechnen(s).then((x) => { if (!x.gut) V.delete(uri); return x; }); V.set(uri, p); if (V.size > 2) V.delete(V.keys().next().value); return p;
  }
  async _rechnen(s) {
    const c = document.createElement("canvas"); c.width = 64; c.height = 40; const url = s && await this._quelle.bild(s), f = url && await akzent(url); let gut = !!f;
    if (url) try {
      const im = await laden(url), g = c.getContext("2d", { willReadFrequently: true }), hell = (q, k) => .3 * q[k] + .59 * q[k + 1] + .11 * q[k + 2]; let mittel = 0, spitze = 1;
      g.drawImage(im, 0, 0, 64, 40); let q = g.getImageData(0, 0, 64, 40).data; for (let k = 0; k < q.length; k += 4) mittel += hell(q, k) / 2560;
      const zwei = zweite(q, f || [0, 0, 0]);  // needs the whole cover, so before the blur
      const mal = (filter) => { g.clearRect(0, 0, 64, 40); g.filter = filter; g.drawImage(im, -6, -18, 76, 76); g.filter = "none"; };
      mal("blur(2.5px)"); q = g.getImageData(0, 0, 64, 40).data; for (let k = 0; k < q.length; k += 4) spitze = Math.max(spitze, hell(q, k));
      const n = .85 * (.25 + Math.min(.46, 24 / Math.max(1, mittel), 78 / spitze) / 2); mal(`blur(2.5px) brightness(${n}) saturate(1.1)`);  // between very dark and half brightness
      // Coloured light from the cover: accent at the top right, second colour at the bottom left. Bright covers need less, grey light would only look milky
      const st = .7 * klemme(1.3 - mittel * n / 30, .25, 1) * (f ? klemme(ton(f)[1] * 6, .2, 1) : 0); g.globalCompositeOperation = "screen";
      for (const [x, y, r, c, a] of f ? [[56, 6, 46, f, st], [6, 36, 42, zwei || f, st * .9]] : []) { const v = g.createRadialGradient(x, y, 0, x, y, r); for (let k = 0; k <= 6; k++) v.addColorStop(k / 6, `rgba(${lichtfarbe(c)},${(a * (1 - k / 6) ** 1.6).toFixed(3)})`); g.fillStyle = v; g.fillRect(0, 0, 64, 40); }
      g.globalCompositeOperation = "source-over";
    } catch { gut = false; /* without an image it stays dark */ }
    return { f: f || [207, 208, 207], c, gut };
  }
  // Every second: position in the song and "in 6 min"
  _takt() {
    const q = this._quelle, z = this._karten.get(this._lauf), s = q.stelle, d = q.dauer; if (!q.da) return;
    if (z) { z.zeit.textContent = uhr(s); z.ganz.textContent = uhr(d); const p = d ? klemme(s / d, 0, 1) : 0; for (const e of [z.balken, this.$(".ziel u")]) e.style.setProperty("--p", p.toFixed(4)); if (z.d.classList.contains("boost")) { const [a, i, b] = z.vorZe.children; a.textContent = z.zeit.textContent; b.textContent = z.ganz.textContent; i.firstChild.style.setProperty("--p", p.toFixed(4)); } z.strom.style.setProperty("--x", (190 + 502 * p).toFixed(1) + "px"); }  // the progress bar spans 190 to 692 on the card
    this._warten();
  }
  _warten() {
    const q = this._quelle, l = this._liste.findIndex((x) => x.id === this._lauf); let bis = Math.max(0, q.dauer - q.stelle), sicherBis = true; const zeit = new Map();
    this._liste.forEach((x, i) => { if (i <= l) return; zeit.set(x.id, sicherBis ? bis : null); if (!x.dauer) sicherBis = false; bis += x.dauer; });
    for (const [id, z] of this._karten) { const b = zeit.get(id), t = b == null ? "" : b < 60 ? this._t.soon : b < 5400 ? this._t.min(Math.round(b / 60)) : this._t.hr(Math.round(b / 3600)); if (z.wann._t !== t) z.wann.textContent = z.wann._t = t; }
  }
  /* --- Carousel --- */
  _ort(id) { const i = this._liste.findIndex((x) => x.id === id); return i < 0 ? -1 : this._ab + i; }
  get _ende() { return this._ab + this._liste.length - 1; }
  _halten(x) { return klemme(x, this._ab, Math.max(this._ab, this._ende)); }
  // New data from the source. The song being looked at stays in place; while swiping it waits.
  _neueListe(sofort) {
    if (this._finger) { this._wartet = true; return; } this._wartet = false;
    const q = this._quelle, alteListe = this._liste, altAb = this._ab ?? 0, warLauf = this._lauf, gesehen = alteListe[Math.round(this._ziel) - altAb]?.id, beiLauf = gesehen == null || gesehen === warLauf || this._folgen, bleiben = this._bleiben != null && this._bleiben === gesehen && !this._folgen,
      anker = this._folgen ? warLauf : bleiben ? null : gesehen;  // after "Play next" the song flies ahead and the view stays, so another one can be boosted
    const alt = new Map(alteListe.map((x, i) => [x.id, altAb + i])); this._folgen = false; this._bleiben = null;
    this._liste = [...q.liste]; this._ab = q.ab; this._lauf = q.lauf;
    if (this._offen && this._ort(this._offen) < 0) this._auf(null);
    const ruck = anker != null && this._ort(anker) >= 0 ? this._ort(anker) - alt.get(anker) : 0;
    const wege = this._liste.flatMap((x, i) => (alt.has(x.id) ? [this._ab + i - alt.get(x.id)] : [])).sort((a, b) => a - b), ueblich = wege[wege.length >> 1];
    const gesprungen = this._liste.filter((x, i) => alt.has(x.id) && Math.abs(this._ab + i - alt.get(x.id) - ueblich) > 1.5);  // exactly one: moved ahead, it flies over the others; several: shuffled
    for (const [id, z] of this._karten) { z.o += ruck; const o = this._ort(id); z.weg = o < 0; if (gesprungen.length === 1 && gesprungen[0].id === id && Math.abs(z.o - o) > .5) z.flug = 1; }
    this._pos += ruck; const ziel = beiLauf && this._ort(this._lauf) >= 0 ? this._ort(this._lauf) : this._ort(anker) >= 0 ? this._ort(anker) : this._ziel;
    this._ziel = this._halten(ziel); if (sofort || !alteListe.length || Math.abs(this._pos - this._ziel) > 40) this._pos = this._ziel;
    for (const x of this._liste) { const z = this._karten.get(x.id); if (z) this._fuellen(z, x); }
    this._neuDa = new Set(alteListe.length ? this._liste.filter((x) => !alt.has(x.id)).map((x) => x.id) : []);
    if (!beiLauf) this._heimBald();
    this._bedienung(); this._knopf(); this._faerben(); this._mal(); this._takt(); this._los();
  }
  _neueKarte(x) {
    let z = this._frei.pop();
    if (!z) {
      const d = document.createElement("div"); d.className = "karte";
      d.innerHTML = `<div class="gl"></div><div class="fe"></div><div class="lade"><div class="licht"></div><div class="strom"></div></div><div class="co">${svg("note", 44)}<img alt="" draggable="false"><div class="du"></div></div><div class="merk">${BAND}</div><div class="tx"><div class="gr"><div class="t a"></div><div class="t b"></div></div><div class="tat"><button class="pille" data-tat="spielen">${svg("start", 20)}${this._t.play}</button><button class="pille" data-tat="naechstes">${svg("hoch", 20)}${this._t.next}</button><button class="pille" data-tat="weg">${svg("aus", 20)}${this._t.remove}</button></div><div class="ze"><span></span><div class="leiste"><i></i></div><span></span></div></div><div class="re"><b></b><div class="eq">${"<u><i></i></u>".repeat(4)}</div></div><div class="oben">${svg("blitz", 200)}${BOOST}</div><div class="tx vor"><div class="ze"><span></span><div class="leiste"><i></i></div><span></span></div></div><div class="gast">${ZACKEN}${ZACKEN}${svg("gast", 28)}</div>`;
      const f = (s) => d.querySelector(s), [zeit, ganz] = d.querySelectorAll(".ze span");
      z = { d, zeit, ganz, gl: f(".gl"), fe: f(".fe"), img: f("img"), du: f(".du"), tx: f(".tx"), gr: f(".gr"), titel: f(".t.a"), wer: f(".t.b"), ze: f(".ze"), balken: f(".ze i"), strom: f(".strom"), vor: f(".vor"), vorZe: f(".vor .ze"), re: f(".re"), eq: [...d.querySelectorAll(".eq u")], wann: f(".re b") }; this.$(".feld").append(d);
    }
    Object.assign(z, { id: x.id, uri: null, o: this._ort(x.id), a: x.id === this._lauf ? 1 : 0, da: this._neuDa?.delete(x.id) ? 0 : 1, flug: 0, weg: false }); z.wann._t = null; z.wann.textContent = "";
    this._karten.set(x.id, z); this._fuellen(z, x); return z;
  }
  _fuellen(z, x) {
    const l = this._ort(this._lauf); z.weg = false;
    if (z.titel._t !== x.titel) z.titel.textContent = z.titel._t = x.titel; if (z.wer._t !== x.wer) z.wer.textContent = z.wer._t = x.wer;
    z.d.classList.toggle("boost", !!x.hoch && this._ort(x.id) >= l); z.d.classList.toggle("vongast", !!x.gast); z.d.classList.toggle("fav", !!x.herz);
    z.d.classList.toggle("lauf", x.id === this._lauf);
    z.d.querySelector("[data-tat=weg]").disabled = !!x.fest; z.d.querySelector("[data-tat=naechstes]").disabled = (!!x.fest || !!x.hoch) && this._ort(x.id) > l;
    if (z.uri === x.uri) return; z.uri = x.uri; z.img.removeAttribute("src"); z.d.style.removeProperty("--f"); z.d.style.removeProperty("--d");
    this._cover(z, x, 0);
  }
  // If a cover does not load, the note stays and two more attempts follow
  async _cover(z, x, mal) {
    const url = await this._quelle.bild(x), f = url && z.uri === x.uri && await glasfarbe(url); if (z.uri !== x.uri) return;
    if (!f) { if (mal < 2) setTimeout(() => { if (z.uri === x.uri && this.isConnected) this._cover(z, x, mal + 1); }, 2000 * (mal + 1)); return; }
    z.img.src = url; z.d.style.setProperty("--f", f.join()); z.d.style.setProperty("--d", f.map((v) => Math.round(v * .6 + 14)).join());
  }
  // Only cards around the centre really exist, hidden ones are reused
  _bestand() {
    const m = Math.round(this._pos); let neu = false;
    for (let i = Math.max(this._ab, m - FENSTER); i <= Math.min(this._ende, m + FENSTER); i++) { const x = this._liste[i - this._ab]; if (!this._karten.has(x.id)) { this._neueKarte(x); neu = true; } }
    for (const [id, z] of this._karten) if ((z.weg && z.da < .01) || (Math.abs(z.o - this._pos) > FENSTER + 1.5 && (z.weg || Math.abs(this._ort(id) - this._pos) > FENSTER + 1.5))) { this._karten.delete(id); z.d.style.visibility = "hidden"; z.d.classList.remove("offen", "lauf", "fern"); z.klang = false; z.eq[0].parentNode.classList.remove("da"); this._frei.push(z); }
    if (neu) this._warten();
  }
  _mal() {
    this._bestand();
    for (const z of this._karten.values()) {
      const p = z.o - this._pos, q = Math.abs(p), k = z.d.style; if (q > 4.8 || z.da < .01) { k.visibility = "hidden"; continue; }
      const s = lage(LAGE.s, p), t = lage(LAGE.t, p) / s, v = Math.max(0, 1 - q * 1.6) * z.a, offen = z.id === this._offen;
      k.visibility = ""; k.transform = `translate3d(0,${Math.sign(p) * lage(LAGE.y, p)}px,0) scale(${s * (.85 + .15 * z.da) * (1 + .05 * z.flug)})`; k.opacity = Math.max(lage(LAGE.o, p), Math.min(1, z.flug * 5)) * z.da; k.zIndex = (z.flug > .02 ? 90 : 50) - Math.round(q * 4);
      z.tx.style.transform = z.vor.style.transform = z.re.style.transform = `scale(${t})`; z.ze.style.opacity = z.vorZe.style.opacity = offen ? 0 : v; z.re.style.opacity = offen ? 0 : 1 - z.a * (1 - klemme(q * 2 - 1, 0, 1)); if (z.id !== this._lauf) { if (z.klang) { z.klang = false; z.eq[0].parentNode.classList.remove("da"); z.d.classList.remove("fern"); } } else { const g = !z.klang && !this._finger && this._ziel === this._ort(z.id) ? 0 : klemme(q * 2 - 1, 0, 1) * 1.6;  // if it is still moving to the centre after a song change, it does not count as scrolled away
        if (z.klang !== g > 0) { z.eq[0].parentNode.classList.toggle("da", z.klang = g > 0); z.d.classList.toggle("fern", z.klang); } z.eq.forEach((e, i) => { e.style.transform = `scaleY(${klemme(g - i * .2, 0, 1)})`; }); } z.gr.style.transform = `translate3d(0,${offen ? -31 : -15 * v}px,0)`;
      z.gl.style.opacity = lage(LAGE.g, p); z.fe.style.opacity = Math.min(1, z.flug * 5); z.du.style.opacity = (1 - z.flug) * lage(LAGE.u, p) * .36;
    }
  }
  // Only runs while something moves
  _los() { this._ruht(false); if (!this._bild && this.isConnected) this._bild = requestAnimationFrame(() => this._schritt()); }
  _ruht(ja) { ja = ja && this._pos !== this._ort(this._lauf); if (this._steht !== ja) this.$(".feld").classList.toggle("steht", this._steht = ja); }
  _schritt() {
    this._bild = 0; let neu = false; const hin = (z, k, soll, wie, nah) => { if (z[k] === soll) return; z[k] += (soll - z[k]) * wie; if (Math.abs(soll - z[k]) < nah) z[k] = soll; neu = true; };
    for (const [id, z] of this._karten) {
      const o = z.weg ? z.o : this._ort(id); hin(z, "da", z.weg ? 0 : 1, .16, .004); hin(z, "o", o, .16, .0006); hin(z, "a", id === this._lauf ? 1 : 0, .14, .004);
      if (z.flug) { z.flug = Math.min(1, Math.abs(o - z.o) * 1.2); if (z.flug < .01) z.flug = 0; neu = true; }
    }
    if (!this._finger && this._pos !== this._ziel) { this._pos += (this._ziel - this._pos) * .16; if (Math.abs(this._ziel - this._pos) < .0005) this._pos = this._ziel; neu = true; }
    if (neu) { this._mal(); this._los(); } else this._ruht(!this._finger);
  }
  _knopf() {
    const b = this.$(".ziel"), o = this._ort(this._lauf), x = this._liste[o - this._ab], w = this._wo ??= { d: b, img: b.querySelector("img") };
    this._weg = o >= 0 && (this._ziel !== o || !!this._offen); b.classList.toggle("weg", this._weg); b.setAttribute("aria-label", this._weg ? this._t.current : this._t.info);
    const name = x?.titel ?? this._t.details; if (w.name !== name) b.querySelector(".name").textContent = w.name = name;
    if (w.uri !== x?.uri) { w.uri = x?.uri; w.img.removeAttribute("src"); if (x) this._cover(w, x, 0); }
  }
  _auf(id) { if (this._offen === id) return; this._offen = id; for (const [n, z] of this._karten) z.d.classList.toggle("offen", n === id); this._mal(); this._knopf(); }
  _heim() { clearTimeout(this._heimUhr); this._auf(null); const o = this._ort(this._lauf); if (o >= 0) this._ziel = o; this._knopf(); this._los(); }
  _heimBald() { clearTimeout(this._heimUhr); this._heimUhr = setTimeout(() => { if (this._finger) this._heimBald(); else this._heim(); }, HEIM); }
  // From 10 px on it is a swipe, otherwise a tap on the card or its buttons
  _wischen(f) {
    let y0 = 0, p0 = 0, ly = 0, lt = 0, tempo = 0, zug = false, trifft = null;
    f.addEventListener("pointerdown", (e) => { if (this._finger || !this._liste.length) return; this._finger = e.pointerId; f.setPointerCapture(e.pointerId); trifft = e.composedPath()[0]; zug = false; y0 = ly = e.clientY; p0 = this._pos; lt = e.timeStamp; tempo = 0; });
    f.addEventListener("pointermove", (e) => {
      if (this._finger !== e.pointerId) return;
      if (!zug) { if (Math.abs(e.clientY - y0) < 10) return; zug = true; y0 = e.clientY; this._auf(null); for (const z of this._karten.values()) z.d.classList.add("faehrt"); }
      this._pos = klemme(p0 - (e.clientY - y0) / 105 / this._mass, this._ab - .4, this._ende + .4); const dt = e.timeStamp - lt; if (dt > 0) tempo = tempo * .6 - .4 * (e.clientY - ly) / dt; ly = e.clientY; lt = e.timeStamp; this._mal(); this._los();
    });
    const los = (e) => {
      if (this._finger !== e.pointerId) return; this._finger = null; for (const z of this._karten.values()) z.d.classList.remove("faehrt");
      if (e.type === "pointercancel") this._ziel = this._halten(Math.round(this._pos));
      else if (zug) this._ziel = this._halten(Math.round(this._pos + tempo * 1.6));
      else this._tipp(trifft);
      this._heimBald(); this._knopf(); this._los(); if (this._wartet) this._neueListe();
    };
    f.addEventListener("pointerup", los); f.addEventListener("pointercancel", los);
    f.addEventListener("wheel", (e) => { e.preventDefault(); this._ziel = this._halten(this._ziel + Math.sign(e.deltaY) * .34); clearTimeout(this._rad); this._rad = setTimeout(() => { this._ziel = Math.round(this._ziel); this._los(); }, 160); this._heimBald(); this._knopf(); this._los(); }, { passive: false });
  }
  _tipp(wo) {
    const k = wo?.closest?.(".karte"), z = k && [...this._karten.values()].find((x) => x.d === k), tat = wo?.closest?.("[data-tat]");
    if (!z || z.weg) return this._auf(null);
    if (tat && z.id === this._offen) { if (tat.disabled) return; const id = z.id; this._auf(null); this._folgen = tat.dataset.tat === "spielen"; this._bleiben = tat.dataset.tat === "naechstes" ? id : null; this._heimBald(); return void this._quelle[tat.dataset.tat](id); }
    if (z.id === this._offen) return this._auf(null);
    this._ziel = this._ort(z.id); this._auf(z.id === this._lauf ? null : z.id);
  }
}
if (!customElements.get("party-view")) customElements.define("party-view", Party);
window.customCards = window.customCards || [];
window.customCards.push({ type: "party-view", name: "Party View", description: "Full-screen Music Assistant queue with a QR code for guests" });
