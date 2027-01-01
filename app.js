'use strict';
const REPO = 'Roichan-cloud/stikercuy';
const $$ = (s) => document.querySelectorAll(s);

/* Ringkasan per versi, dipakai jika catatan rilis di GitHub kosong. Tambahkan versi baru di paling atas. */
const NOTES = {
  '0.5.0': ['Pembaruan langsung dari dalam aplikasi'],
  '0.4.1': ['Perbaikan tombol Back', 'Perbaikan kedipan hijau saat aplikasi dibuka'],
  '0.4.0': ['Tutorial saat pertama kali dibuka', 'Kode pairing bisa disalin', 'Kirim ke nomor sendiri'],
  '0.3.0': ['Pengiriman di latar belakang', 'Potong audio dan pratinjau suara', 'Efek kecepatan, putar balik, dan boomerang'],
};

/* ---- rilis GitHub ---- */
const esc = (t) => document.createTextNode(t);
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.append(esc(text)); if (cls) e.className = cls; return e; };
const versionOf = (r) => (/(\d+\.\d+\.\d+)/.exec(r.name || '') || [])[1] || '';
const apkOf = (r) => (r.assets || []).find((a) => /\.apk$/i.test(a.name));
const cleanBody = (b) => String(b || '').replace(/\[(opsional|optional)\]/gi, '').replace(/\*\*Full Changelog\*\*:.*$/gim, '').replace(/<!--[\s\S]*?-->/g, '').replace(/^#+\s*/gm, '').replace(/\*\*/g, '').trim();

function notesList(items) { const ul = el('ul'); items.forEach((n) => ul.append(el('li', n))); return ul; }

function renderHistory(releases) {
  const box = document.getElementById('releases');
  box.textContent = '';
  if (!releases.length) {
    Object.entries(NOTES).forEach(([v, n]) => { const d = el('div', '', 'rel'); d.append(el('h3', 'Versi ' + v), notesList(n)); box.append(d); });
    return;
  }
  const seen = new Set();
  releases.slice(0, 6).forEach((r) => {
    const v = versionOf(r), d = el('div', '', 'rel');
    d.append(el('h3', r.name || r.tag_name));
    d.append(el('time', new Date(r.published_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })));
    const body = cleanBody(r.body);
    if (body) d.append(el('p', body.slice(0, 600)));
    else if (NOTES[v] && !seen.has(v)) d.append(notesList(NOTES[v]));
    else d.append(el('p', 'Perbaikan dan penyempurnaan.'));
    seen.add(v);
    box.append(d);
  });
}

function setLatest(r) {
  const apk = r && apkOf(r);
  if (!apk) return;
  $$('[data-dl]').forEach((a) => { a.href = apk.browser_download_url; });
  const parts = [versionOf(r) && 'Versi ' + versionOf(r), apk.size && (apk.size / 1048576).toFixed(1).replace('.', ',') + ' MB', 'Android 8.0 ke atas (arm64)'];
  $$('[data-meta]').forEach((m) => { m.textContent = parts.filter(Boolean).join(', '); });
}

async function loadReleases() {
  try {
    const res = await fetch('https://api.github.com/repos/' + REPO + '/releases?per_page=10', { headers: { Accept: 'application/vnd.github+json' } });
    if (!res.ok) throw new Error(res.status);
    const list = (await res.json()).filter((r) => !r.draft && !r.prerelease);
    setLatest(list.find(apkOf));
    renderHistory(list);
  } catch {
    // Gagal memuat (offline / batas GitHub): tombol tetap mengarah ke halaman rilis terbaru.
    renderHistory([]);
  }
}
loadReleases();

/* ---- pengunjung bukan Android ---- */
const ua = navigator.userAgent;
if (!/Android/i.test(ua)) {
  const msg = /iPhone|iPad|iPod/i.test(ua) ? 'StikerCuy belum tersedia untuk iPhone. APK ini hanya bisa dipasang di Android.' : 'APK ini untuk Android. Buka website ini dari HP Android-mu, atau pindahkan file-nya setelah diunduh.';
  $$('[data-notice]').forEach((n) => { n.textContent = msg; n.hidden = false; });
}

/* ---- stiker bersuara (bunyi dibuat langsung di browser) ---- */
let ac;
function tone(type, from, to, at, len) {
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + 0.05);
}
const SOUNDS = {
  laugh: () => [0, 1, 2, 3, 4].forEach((i) => tone('triangle', 620 - i * 45, 420 - i * 30, i * 0.12, 0.1)),
  boing: () => { tone('sine', 160, 720, 0, 0.22); tone('sine', 720, 240, 0.22, 0.3); },
  chime: () => [523, 659, 784, 1047].forEach((f, i) => tone('sine', f, f, i * 0.09, 0.3)),
};
$$('.stk').forEach((b) => b.addEventListener('click', () => {
  const C = window.AudioContext || window.webkitAudioContext;
  if (C) { ac = ac || new C(); ac.resume(); SOUNDS[b.dataset.sound](); }
  b.classList.remove('play'); void b.offsetWidth; b.classList.add('play');
  clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('play'), 700);
}));

/* ---- tombol unduh mengambang di HP, muncul setelah tombol utama lewat ---- */
const main = document.querySelector('.hero-text .btn-dl'), dock = document.querySelector('[data-dock]');
if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => dock.classList.toggle('show', !e.isIntersecting && e.boundingClientRect.top < 0)).observe(main);
