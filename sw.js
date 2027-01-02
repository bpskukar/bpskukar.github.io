/* ============================================================================
   PINTAR Kukar — service worker (repositori bpskukar.github.io, jalur /sw.js)
   Melayani keempat situs karena satu domain: beranda, indikator, katalog,
   dan Desa Cantik (termasuk Kelas Statistik Desa yang bisa dibaca luring).

   Tujuannya dua: pindah halaman terasa langsung, dan isi tidak basi.
   • Halaman (.html)       : jaringan dulu, tetapi hanya ditunggu 0,7 detik; lewat itu
                             salinan tersimpan yang tampil dan pembaruan menyusul.
   • Berkas isi/angka      : jaringan dulu (maks. 1,5 detik) — data.js, fakta.js, dst.,
                             supaya angka yang tampil selalu yang terbaru.
     Salinan dipakai langsung bila masih segar: halaman 10 menit (sama dengan batas
     bawaan GitHub Pages), isi/angka 1 menit; kecuali pengunjung menekan muat ulang.
   • Berkas kode, gaya, huruf, gambar : salinan dulu, lalu diperiksa di belakang layar
                             (paling sering tiap 10 menit). Bila ada yang lebih baru,
                             halaman diberi tahu lewat pintar.js.
   • Supabase / Web API    : tidak pernah disimpan (data langsung, ada sesi).

   Setiap terbit: ganti V di bawah DAN ?v=… di <head>/akhir tiap halaman HTML
   dengan angka yang sama. Kalau lupa, pengunjung tetap mendapat berkas baru, hanya
   terlambat satu kali buka.

   Berkas ini diunggah PALING AKHIR, setelah keempat situs tayang. Saat dipasang ia
   menyimpan berkas semua situs; kalau situs lain masih versi lama, yang tersimpan
   justru berkas lama. Bila terlanjur, naikkan ULANG: semua simpanan diambil baru.
   ========================================================================== */
var V = "20261231e", ULANG = 2;
var VERSI = "pintar-" + V + "-" + ULANG;
var LURING = "/luring.html";
var HALAMAN = [
  "/", LURING, "/virtual-office/",
  "/indikator-strategis-bpskukar/",
  "/katalog-data-bpskukar/", "/katalog-data-bpskukar/konsultasi.html", "/katalog-data-bpskukar/sahabat.html", "/katalog-data-bpskukar/glosarium.html",
  "/desa-cantik-bpskukar/", "/desa-cantik-bpskukar/kelas.html"
];
var BERKAS = [
  "/assets/pintar.css", "/assets/pintar.js", "/assets/gambar.js", "/assets/peta-garis.svg", "/assets/beranda.css", "/assets/fakta.js",
  "/indikator-strategis-bpskukar/assets/style.css", "/indikator-strategis-bpskukar/assets/data.js", "/indikator-strategis-bpskukar/assets/muat.js",
  "/indikator-strategis-bpskukar/assets/kartu.js", "/indikator-strategis-bpskukar/assets/app.js",
  "/katalog-data-bpskukar/assets/theme.css", "/katalog-data-bpskukar/assets/asisten.css", "/katalog-data-bpskukar/assets/asisten.js", "/katalog-data-bpskukar/assets/config.js",
  "/katalog-data-bpskukar/assets/katalog.js", "/katalog-data-bpskukar/assets/cari.js", "/katalog-data-bpskukar/assets/pengetahuan.js", "/katalog-data-bpskukar/assets/descan-tahu.js",
  "/katalog-data-bpskukar/assets/glosarium.js", "/katalog-data-bpskukar/assets/terbitan-awal.js", "/katalog-data-bpskukar/assets/paham.js", "/katalog-data-bpskukar/assets/app.js",
  "/katalog-data-bpskukar/assets/chat.js", "/katalog-data-bpskukar/assets/konsultasi.js", "/katalog-data-bpskukar/assets/sahabat.js",
  "/desa-cantik-bpskukar/assets/dc.css", "/desa-cantik-bpskukar/assets/kelas.css", "/desa-cantik-bpskukar/assets/capaian.js", "/desa-cantik-bpskukar/assets/galeri.js",
  "/desa-cantik-bpskukar/assets/kelas.js", "/desa-cantik-bpskukar/assets/modul-baca.js", "/desa-cantik-bpskukar/assets/modul-desa.js"
];
/* tanpa ?v=: dipanggil dengan alamat polos */
var POLOS = [
  "/manifest.webmanifest", "/assets/ikon/ikon-192.png", "/assets/ikon/ikon-512.png",
  "/assets/huruf/plus-jakarta-sans.woff2", "/assets/huruf/inter.woff2", "/assets/huruf/literata.woff2", "/assets/huruf/jetbrains-mono.woff2"
];
var ISI = /\/assets\/(data|fakta|capaian|galeri|terbitan-awal|katalog|config)\.js$/;
var CDN = /^https:\/\/(cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com)\//;
var TETAP = /@\d+\.\d+\.\d+\//;                                    /* CDN bernomor versi lengkap: isinya tidak pernah berubah */
var JANGAN = /supabase\.co|webapi\.bps\.go\.id|wa\.me|api\.whatsapp\.com/;
var BATAS_HALAMAN = 700, BATAS_ISI = 1500, SEGAR = 60000, SEGAR_HALAMAN = 600000, PERIKSA = 600000;   /* milidetik */

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSI).then(function (c) {
    /* satu per satu supaya berkas yang belum ada (situs belum terpasang) tidak menggagalkan pemasangan */
    var semua = HALAMAN.concat(POLOS, BERKAS.map(function (b) { return b + "?v=" + V; }));
    return Promise.all(semua.map(function (u) { return c.add(new Request(u, { cache: "reload" })).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== VERSI; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function batas(janji, ms) {
  return new Promise(function (res, rej) {
    var t = setTimeout(function () { rej(new Error("lambat")); }, ms);
    janji.then(function (r) { clearTimeout(t); res(r); }, function (er) { clearTimeout(t); rej(er); });
  });
}
function cap(r) { return r ? (r.headers.get("etag") || r.headers.get("last-modified") || "").replace(/^W\//, "") : ""; }
/* umur salinan sejak terakhir dicocokkan dengan server */
function umur(r) { var t = r && Date.parse(r.headers.get("date") || ""); return t ? Date.now() - t : Infinity; }
function dimuatUlang(req) { return req.cache === "reload" || req.cache === "no-cache"; }
function kabari(id) {
  if (!id) return;
  self.clients.get(id).then(function (k) { if (k) k.postMessage({ jenis: "versi-baru" }); });
}
/* ambil dari jaringan (selalu menanyakan versi ke server), simpan salinannya */
function ambil(req, kunci) {
  return fetch(req, { cache: "no-cache" }).then(function (r) {
    if (!r || !r.ok) return { r: r, beda: false };
    var salin = r.clone();
    return caches.open(VERSI).then(function (c) {
      return c.match(kunci).then(function (lama) {
        var beda = !!lama && !!cap(lama) && cap(lama) !== cap(r);
        return c.put(kunci, salin).then(function () { return { r: r, beda: beda }; });
      });
    }).catch(function () { return { r: r, beda: false }; });
  });
}

function halaman(e) {
  var u = new URL(e.request.url); u.search = ""; u.hash = "";
  if (/\/index\.html$/.test(u.pathname)) u.pathname = u.pathname.replace(/index\.html$/, "");
  var kunci = u.href;
  return caches.match(kunci).then(function (ada) {
    if (ada && umur(ada) < SEGAR_HALAMAN && !dimuatUlang(e.request)) return ada;
    var terlambat = false;
    var net = ambil(e.request, kunci).then(function (h) {
      if (terlambat && h.beda) kabari(e.resultingClientId);
      return h.r;
    });
    e.waitUntil(net.catch(function () {}));
    return batas(net, BATAS_HALAMAN).catch(function () { terlambat = true; return ada || net; });
  }).catch(function () { return caches.match(LURING); });
}
function isiDulu(e) {
  return caches.match(e.request, { ignoreSearch: true }).then(function (ada) {
    if (ada && umur(ada) < SEGAR && !dimuatUlang(e.request)) return ada;
    var net = ambil(e.request, e.request).then(function (h) { return h.r; });
    e.waitUntil(net.catch(function () {}));
    return batas(net, BATAS_ISI).catch(function () { return ada || net; });
  });
}
function salinanDulu(e) {
  return caches.match(e.request).then(function (ada) {
    if (ada && umur(ada) < PERIKSA && !dimuatUlang(e.request)) return ada;
    var net = ambil(e.request, e.request).then(function (h) { if (ada && h.beda) kabari(e.clientId); return h.r; });
    if (!ada) return net.catch(function () { return caches.match(e.request, { ignoreSearch: true }).then(function (c) { return c || Response.error(); }); });
    e.waitUntil(net.catch(function () {}));
    return ada;
  });
}
/* Pustaka CDN dipanggil dengan dua cara: <script crossorigin> di katalog dan <script> biasa
   dari asisten.js. Salinan dari panggilan biasa ("opaque") DITOLAK peramban untuk panggilan
   crossorigin, sehingga halaman katalog tidak tersambung ke Supabase. Karena itu selalu
   diambil dengan mode cors: salinannya berlaku untuk keduanya. */
function pustaka(e) {
  var u = e.request.url;
  return caches.open(VERSI).then(function (c) {
    return c.match(u).then(function (ada) {
      if (ada && ada.type === "opaque") ada = null;
      if (ada && TETAP.test(u)) return ada;
      var baru = fetch(u, { mode: "cors", credentials: "omit" }).then(function (r) {
        if (r && r.ok) c.put(u, r.clone());
        return r;
      }).catch(function () { return fetch(e.request); });
      if (!ada) return baru;
      e.waitUntil(baru.catch(function () {}));
      return ada;
    });
  });
}

self.addEventListener("fetch", function (e) {
  var req = e.request, url = req.url;
  if (req.method !== "GET" || JANGAN.test(url)) return;            /* data langsung: biarkan */
  if (url.indexOf(self.location.origin + "/") === 0) {
    var jalur = new URL(url).pathname;
    /* halaman: dibuka langsung, atau diambil lebih dulu oleh pintar.js */
    if (req.mode === "navigate" || /(\/|\.html)$/.test(jalur)) e.respondWith(halaman(e));
    else if (ISI.test(jalur)) e.respondWith(isiDulu(e));
    else e.respondWith(salinanDulu(e));
    return;
  }
  if (CDN.test(url)) e.respondWith(pustaka(e));
});

self.addEventListener("message", function (e) {
  if (e.data === "lewati") self.skipWaiting();
});
