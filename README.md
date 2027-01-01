# Website StikerCuy

Halaman statis (tanpa build). Tombol unduh mengambil APK dari rilis terbaru `Roichan-cloud/stikercuy`.

## Pasang di GitHub Pages
Pakai **repo terpisah** (mis. `stikercuy-web`). Jangan taruh di repo aplikasi: setiap push ke `main` di sana menjalankan build APK dan menerbitkan pembaruan wajib.

1. Buat repo publik baru di GitHub.
2. Unggah isi folder ini (`index.html` harus ada di akar repo, sertakan `.nojekyll`).
3. Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)` → Save.

## Domain: stikercuy.ianlighting.my.id
1. Settings → Pages → Custom domain: `stikercuy.ianlighting.my.id` → Save (file `CNAME` sudah disertakan).
2. Di pengelola DNS `ianlighting.my.id`, tambah record: Type `CNAME`, Name `stikercuy`, Target `roichan-cloud.github.io` (tanpa https:// dan tanpa nama repo). Jangan ubah record domain utama.
3. Tunggu DNS aktif (bisa sampai 24 jam), lalu centang **Enforce HTTPS**.

## Mengubah isi
- Catatan versi: isi catatan rilis di GitHub, atau ubah `NOTES` di `app.js`.
- Teks dan tautan: `index.html`. Warna: bagian `:root` di `style.css`.

Gambar layar aplikasi dibuat dari kode UI proyek dengan data contoh.
