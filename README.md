# PINTAR Kukar — beranda pintu

**Pusat Informasi & Layanan Statistik Terpadu** BPS Kabupaten Kutai Kartanegara.
Repositori ini berisi beranda `https://pintar.datakukar.com/` — pintu masuk tunggal ke dua
gerbang yang sudah ada:

| Gerbang | Situs | Repositori |
|---|---|---|
| **Angka** — Indikator Strategis Kukar | `/indikator-strategis-bpskukar/` | `indikator-strategis-bpskukar` |
| **Layanan** — Katalog Data & PST (tiket, konsultasi Zoom, asisten, ruang pegawai) | `/katalog-data-bpskukar/` | `katalog-data-bpskukar` |

Karena repositori ini bernama persis `bpskukar.github.io`, GitHub Pages menayangkannya di
akar domain, sehingga kedua situs itu secara alami "berada di bawahnya".

Sejak Desember 2026 domain kustomnya `pintar.datakukar.com` (berkas `CNAME`). Repositori
proyek lain milik akun `bpskukar` yang tidak punya domain sendiri ikut tayang di bawahnya,
misalnya `pintar.datakukar.com/katalog-data-bpskukar/`. Alamat lama `bpskukar.github.io`
otomatis dialihkan oleh GitHub.

## Isi beranda

- **Pencarian terpadu** — satu kotak untuk angka dan ragam data: hasil kiri dari indikator
  strategis (nilai + tautan ke grafiknya), hasil kanan dari katalog (status ketersediaan +
  tautan ke katalog dengan pencarian terisi), plus tautan *Tanya asisten PST* yang membuka
  asisten di beranda ini juga (mesinnya dimuat dari repositori katalog lewat `assets/asisten.js`).
- **Hari ini** — *Angka hari ini* (satu fakta berganti tiap hari dari isi indikator terbit; kirim ke
  WhatsApp, unduh kartu gambar) dan *Terbit baru dari BPS Kukar* + agenda rilis mendatang (dari
  tabel `terbitan` Supabase; cadangan `terbitan-awal.js` katalog).
- **Dua gerbang** — kartu Indikator Strategis (oranye) dan Katalog Data & Layanan (biru).
- **Angka sorotan** — empat angka kunci dari isi terbit yang dikelola pegawai.
- **Layanan cepat** — konsultasi daring, cek tiket, asisten, glosarium, bandingkan kab/kota, ruang pegawai.
- **Pasang di HP** — spanduk pemasangan aplikasi (PWA).
- **Alur "dari angka ke layanan"** — lihat → minta → konsultasi.
- **Tentang & kontak** — alamat, jam layanan, telepon, surel (dibaca dari `config.js` katalog).

## Berkas

```
index.html            beranda
manifest.webmanifest  manifes aplikasi (PWA) — berlaku untuk keempat situs (scope /)
sw.js                 service worker: pindah halaman cepat, tetap terbaca luring (aturannya di kepala berkas)
luring.html           halaman saat tidak ada sambungan
assets/pintar.css     TEMA BERSAMA keempat situs: warna, huruf, bilah, kepala halaman, papan angka, tombol, kaki halaman, gerak
assets/pintar.js      BINGKAI BERSAMA: bilah atas, menu tiap situs, bilah bawah HP, kaki halaman, tema gelap, perpindahan halaman
assets/gambar.js      peta Kukar/Kaltim dan grafik mini bersama (batas wilayah: cahyadsn/wilayah_boundaries, MIT)
assets/peta-garis.svg garis peta samar di kepala halaman turunan
assets/beranda.css    gaya khas beranda saja
assets/huruf/         huruf (Plus Jakarta Sans, Inter, Literata, JetBrains Mono; lisensi OFL)
assets/ikon/          ikon aplikasi (192, 512, maskable, apple-touch-icon)
assets/og-pintar.png  gambar pratinjau WhatsApp
virtual-office/       menu Virtual Office: keterangan dan status loket; masuk/ = pintu masuk tamu (permainannya dari repositori pintu-kukar, assets/js/game)
kukar2126/            permainan 3D Kukar 2126 (Three.js 0.180.0 dari jsDelivr). Soal, kartu data, dan angka papan: `js/isi.js`
README.md
```

Beranda membaca empat berkas dari situs saudara (satu domain, tanpa salinan):
`/katalog-data-bpskukar/assets/config.js`, `…/katalog.js`, `…/cari.js`, dan
`/indikator-strategis-bpskukar/assets/data.js` + `…/muat.js`. Bila salah satu belum
terpasang, beranda tetap tampil; hanya pencarian atau angka sorotannya yang kosong.

## Mengubah menu dan tampilan bersama

Sejak 31 Desember 2026 `pintar.js` dan `pintar.css` hanya ada **di repositori ini**; situs
lain memuatnya lewat alamat akar (`/assets/pintar.js`, `/assets/pintar.css`). Ubah di sini,
keempat situs ikut — tidak ada lagi yang perlu disalin.

- Menu antarsitus: `MENU` di `pintar.js`. Menu di dalam tiap situs: `SUB`. Alamat: `TAUTAN`.
- Bilah atas, menu halaman, dan kepala halaman satu blok biru tua (`--bingkai`) di keempat
  situs. Warna situs (`--rupa-*`: `angka` oranye, `layanan` biru, `desa` hijau) hanya untuk
  garis menu aktif, tombol, tautan, dan ikon; jangan dipakai sebagai latar yang lebar.
- Papan angka di batas kepala halaman: `.tumpu > .papan > .papan__i` (`__l` nama, `__n`
  angka, `__k` keterangan). Warna grafik: `--seri-1..3` dan `--urut-1..5`.
- Sesudah mengubah berkas, naikkan `V` di `sw.js` dan `?v=…` di halaman HTML dengan angka
  yang sama supaya pengunjung langsung mendapat yang baru. Kalau lupa, berkas baru tetap
  sampai dengan sendirinya: pengunjung melihat ajakan "Halaman ini punya versi baru".
- Bila perubahan menyentuh beberapa repositori: terbitkan tema di repositori ini **lebih dulu**,
  lalu situs lain, dan `sw.js` **paling akhir** setelah semuanya tayang. Kalau `sw.js` terbit
  duluan, ia menyimpan berkas lama dari situs yang belum diperbarui.

## Lisensi

Kode sumber: MIT. Data statistik milik dan bersumber dari Badan Pusat Statistik.
