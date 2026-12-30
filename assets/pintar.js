/* ============================================================================
   PINTAR Kukar — bingkai bersama keempat situs: bilah atas, menu tiap situs,
   bilah bawah HP, kaki halaman, tema terang/gelap, perpindahan halaman, aplikasi.

   SATU-SATUNYA salinan ada di repositori bpskukar.github.io (jalur
   /assets/pintar.js); tampilannya di /assets/pintar.css. Situs lain memuat dua
   berkas ini lewat alamat akar, jadi tidak perlu disalin ke repositori lain.

   Pemasangan di <head> tiap halaman (skrip dulu, baru gaya):
     <script src="/assets/pintar.js?v=…" data-situs="katalog"></script>
     <link rel="stylesheet" href="/assets/pintar.css?v=…">
   Nilai data-situs: pintu | indikator | katalog | glosarium | konsultasi | sahabat |
                     pegawai | descan | kelas
   Kaki halaman: <footer class="kaki"></footer> — kolomnya diisi di sini; catatan khas
   halaman boleh ditulis di dalamnya sebagai <div class="wrap kaki__catatan">.

   Kenapa skrip ini di <head> dan bukan di akhir halaman: tema harus terpasang dan
   bilah harus sudah ada SEBELUM gambar pertama tampil. Dulu bilah menyusul setelah
   isi tampil dan mendorong halaman ke bawah — itulah yang terasa tersendat.

   Tema disimpan di localStorage 'kukar-theme'; keempat situs satu domain
   (pintar.datakukar.com) sehingga pilihannya terbaca bersama.
   ========================================================================== */
(function () {
  "use strict";
  var KUNCI = "kukar-theme";
  var root = document.documentElement;
  var skrip = document.currentScript;
  var situs = (skrip && skrip.getAttribute("data-situs")) || "";
  var INDUK = { konsultasi: "katalog", sahabat: "katalog", pegawai: "katalog", glosarium: "katalog", kelas: "descan" };
  var aktif = INDUK[situs] || situs;
  var RUPA = { pintu: "pintu", indikator: "angka", katalog: "layanan", descan: "desa" };
  root.setAttribute("data-rupa", RUPA[aktif] || "layanan");

  /* Izin transisi antarhalaman ditaruh di sini, bukan di pintar.css: peramban memeriksanya pada
     hitungan gaya PERTAMA. Bila berkas gaya belum tiba saat itu, transisinya dibatalkan. */
  var izin = document.createElement("style");
  izin.textContent = "@media (prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}";
  document.head.appendChild(izin);

  var TAUTAN = {
    pintu:      "/",
    indikator:  "/indikator-strategis-bpskukar/",
    katalog:    "/katalog-data-bpskukar/",
    glosarium:  "/katalog-data-bpskukar/glosarium.html",
    konsultasi: "/katalog-data-bpskukar/konsultasi.html",
    sahabat:    "/katalog-data-bpskukar/sahabat.html",
    pegawai:    "/katalog-data-bpskukar/admin.html",
    descan:     "/desa-cantik-bpskukar/",
    kelas:      "/desa-cantik-bpskukar/kelas.html"
  };

  function garis(isi, uk) {
    return '<svg viewBox="0 0 24 24" width="' + (uk || 22) + '" height="' + (uk || 22) + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + isi + "</svg>";
  }
  var IKON = {
    pintu:     '<path d="M5 20V11a7 7 0 0 1 14 0v9"/><path d="M10 20v-6a2 2 0 0 1 4 0v6"/><path d="M3 20h18"/>',
    indikator: '<path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 6-6"/>',
    katalog:   '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    descan:    '<path d="M3 21h18"/><path d="M5 21V9l7-5 7 5v12"/><path d="M10 21v-6h4v6"/>',
    bulan:     '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    surya:     '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    unduh:     '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 21h16"/>'
  };

  /* Lapis 1 — pindah situs: [kunci, nama di bilah atas, nama pendek di bilah bawah HP] */
  var MENU = [
    ["pintu",     "Beranda",                        "Beranda"],
    ["indikator", "Indikator Strategis",            "Indikator"],
    ["katalog",   "Katalog Data &amp; Layanan PST", "Katalog"],
    ["descan",    "Desa Cantik",                    "Desa Cantik"]
  ];
  /* Lapis 2 — menu di dalam situs. "#…" = bagian di halaman utama situs itu;
     selain itu kunci halaman di TAUTAN. */
  var SUB = {
    pintu:     ["Beranda", [["#hariini", "Hari ini"], ["#gerbang", "Isi PINTAR"], ["#sorotan", "Angka sorotan"], ["#layanan", "Layanan cepat"], ["#tentang", "Tentang"]]],
    indikator: ["Indikator Strategis", [["#ringkasan", "Ringkasan"], ["#ekonomi", "Ekonomi"], ["#kependudukan", "Kependudukan"], ["#manusia", "Pembangunan Manusia"],
                ["#kemiskinan", "Kemiskinan"], ["#bandingkan", "Bandingkan"], ["#rekomendasi", "Rekomendasi"], ["#sumber", "Sumber"]]],
    katalog:   ["Layanan PST", [["katalog", "Katalog Data"], ["glosarium", "Glosarium"], ["konsultasi", "Konsultasi Daring"], ["sahabat", "Sahabat Data"], ["pegawai", "Ruang Pegawai"]]],
    descan:    ["Desa Cantik", [["#capaian", "Capaian"], ["#tentang", "Pengenalan"], ["#pembinaan", "Pembinaan"], ["#galeri", "Galeri"], ["kelas", "Kelas Statistik Desa"]]]
  };

  /* ------------------------------------------------------------ tema */
  function tersimpan() { try { return localStorage.getItem(KUNCI); } catch (e) { return null; } }
  function sistem() {
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  function tema() { return root.getAttribute("data-theme") === "dark" ? "dark" : "light"; }
  /* warna bilah alamat peramban (Android/Chrome) mengikuti bilah PINTAR & tema */
  function warnaPeramban(t) {
    var m = document.querySelector('meta[name="theme-color"]');
    if (!m) { m = document.createElement("meta"); m.setAttribute("name", "theme-color"); (document.head || root).appendChild(m); }
    m.setAttribute("content", t === "dark" ? "#0A1C35" : "#0F3B6E");
  }
  function terapkan(t, simpan) {
    t = t === "dark" ? "dark" : "light";
    root.setAttribute("data-theme", t);
    if (simpan) { try { localStorage.setItem(KUNCI, t); } catch (e) { /* abaikan */ } }
    warnaPeramban(t);
    perbaruiTombol();
    try { window.dispatchEvent(new CustomEvent("pintar:tema", { detail: { tema: t } })); } catch (e) { /* peramban lama */ }
  }
  function balik() { terapkan(tema() === "dark" ? "light" : "dark", true); }

  terapkan(tersimpan() || sistem(), false);          /* sedini mungkin: tidak berkedip */
  window.addEventListener("storage", function (e) {
    if (e.key === KUNCI && e.newValue) terapkan(e.newValue, false);
  });
  if (window.matchMedia) {
    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    var ikut = function () { if (!tersimpan()) terapkan(sistem(), false); };
    if (mq.addEventListener) mq.addEventListener("change", ikut); else if (mq.addListener) mq.addListener(ikut);
  }

  /* ------------------------------------------------------------ tanda */
  /* Satu-satunya gambar tanda PINTAR: gerbang di kotak gradasi jingga→biru.
     warna: 'gradasi' | kode warna (ikon tab situs). */
  function tanda(warna) {
    var isi = !warna || warna === "gradasi"
      ? '<defs><linearGradient id="pintarG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F0932B"/><stop offset="1" stop-color="#2E7BD6"/></linearGradient></defs><rect width="100" height="100" rx="24" fill="url(#pintarG)"/>'
      : '<rect width="100" height="100" rx="24" fill="' + warna + '"/>';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-hidden="true">' + isi +
      '<path d="M22 82V46a28 28 0 0 1 56 0v36M40 82V60a10 10 0 0 1 20 0v22M14 82h72" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  /* ------------------------------------------------------------ bilah */
  function perbaruiTombol() {
    var b = document.getElementById("pintarTema");
    if (!b) return;
    var gelap = tema() === "dark";
    b.innerHTML = garis(gelap ? IKON.surya : IKON.bulan, 16) + "<span>" + (gelap ? "Terang" : "Gelap") + "</span>";
    b.setAttribute("aria-label", gelap ? "Aktifkan mode terang" : "Aktifkan mode gelap");
    b.title = b.getAttribute("aria-label");
  }

  function menuSitus(kunci, pendek) {
    var kini = kunci === aktif;
    /* di halaman turunan (mis. Konsultasi) butir situsnya menyala, tapi tautannya tetap berguna */
    return '<a href="' + TAUTAN[kunci] + '" data-s="' + kunci + '"' + (kini ? ' aria-current="' + (situs === aktif ? "page" : "true") + '"' : "") + ">" +
      (pendek ? garis(IKON[kunci], 22) + "<span>" + pendek + "</span>" : "") ;
  }
  function pasangBilah() {
    if (!document.body || document.getElementById("pintarAtas")) return;
    var S = SUB[aktif], atas = document.createElement("header");
    atas.className = "patas"; atas.id = "pintarAtas";
    atas.innerHTML =
      '<div class="pintar" id="pintarBilah"><div class="pintar__in">' +
        '<a class="pintar__merek" href="' + TAUTAN.pintu + '" title="PINTAR Kukar — Pusat Informasi &amp; Layanan Statistik Terpadu">' +
          '<span class="pintar__tanda">' + tanda() + "</span><span><b>PINTAR</b> <span>Kukar</span></span></a>" +
        '<nav class="pintar__menu" id="pintarMenu" aria-label="Situs PINTAR Kukar">' +
          MENU.map(function (m) { return menuSitus(m[0]) + m[1] + (m[0] === aktif ? '<i class="pgaris"></i>' : "") + "</a>"; }).join("") + "</nav>" +
        '<div class="pintar__kanan">' +
          '<button type="button" class="pintar__alat pintar__pasang" id="pintarPasang" title="Pasang PINTAR Kukar sebagai aplikasi di perangkat ini">' + garis(IKON.unduh, 15) + "<span>Pasang</span></button>" +
          '<button type="button" class="pintar__alat" id="pintarTema"></button>' +
          '<div class="pintar__ios" id="pintarIos" role="dialog" aria-label="Cara memasang di iPhone"><b>Pasang di iPhone/iPad</b>' +
            "Ketuk tombol <b>Bagikan</b> (kotak dengan panah ke atas) di Safari, lalu pilih <b>Tambahkan ke Layar Utama</b>. " +
            'PINTAR Kukar akan muncul seperti aplikasi.<br><button type="button" id="pintarIosTutup">Mengerti</button></div>' +
        "</div></div></div>" +
      (S ? '<nav class="psub" id="pintarSub" aria-label="Menu ' + S[0] + '"><div class="psub__in">' +
        '<a class="psub__judul" href="' + TAUTAN[aktif] + '">' + garis(IKON[aktif], 19) + S[0] + "</a>" +
        '<div class="psub__gulir">' + S[1].map(function (x) {
          var bagian = x[0].charAt(0) === "#";
          return '<a href="' + (bagian ? (situs === aktif ? "" : TAUTAN[aktif]) + x[0] : TAUTAN[x[0]]) + '"' + (x[0] === situs ? ' aria-current="page"' : "") + ">" + x[1] + "</a>";
        }).join("") + "</div>" +
        '<div class="psub__kanan" id="pintarPengguna"></div></div></nav>' : "");
    document.body.insertBefore(atas, document.body.firstChild);

    var tab = document.createElement("nav");
    tab.className = "ptab"; tab.id = "pintarTab"; tab.setAttribute("aria-label", "Pindah situs");
    tab.innerHTML = MENU.map(function (m) { return menuSitus(m[0], m[2]) + (m[0] === aktif ? '<i class="pgaris"></i>' : "") + "</a>"; }).join("");
    document.body.insertBefore(tab, atas.nextSibling);

    if (!S) root.style.setProperty("--sub-h", "0px");
    perbaruiTombol(); perbaruiPasang();
    document.getElementById("pintarTema").addEventListener("click", balik);
  }
  /* di HP menu situs digulir ke samping: butir yang aktif selalu terlihat */
  function tampakkanAktif(halus) {
    var g = document.querySelector(".psub__gulir"), a = g && g.querySelector("[aria-current]");
    if (!a || g.scrollWidth <= g.clientWidth) return;
    var x = a.offsetLeft - g.offsetLeft - (g.clientWidth - a.offsetWidth) / 2;
    g.scrollTo({ left: Math.max(0, x), behavior: halus ? "smooth" : "auto" });
  }
  /* nama & tombol keluar bagi yang sedang masuk (dipanggil situs katalog) */
  function pengguna(nama, ket, keluar) {
    var w = document.getElementById("pintarPengguna"); if (!w) return;
    w.textContent = "";
    if (!nama) return;
    var n = document.createElement("span"); n.className = "psub__nama"; n.textContent = nama + (ket ? " · " + ket : "");
    var b = document.createElement("button"); b.type = "button"; b.id = "btnKeluar"; b.textContent = "Keluar"; b.title = "Keluar dari akun " + nama;
    if (keluar) b.addEventListener("click", keluar);
    w.appendChild(n); w.appendChild(b);
  }

  /* butir menu ikut menyala sesuai bagian yang sedang dibaca */
  function pantauBagian() {
    var tautan = Array.prototype.slice.call(document.querySelectorAll('.psub__gulir a[href^="#"]'));
    if (!tautan.length || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var a = tautan.filter(function (x) { return x.getAttribute("href") === "#" + e.target.id; })[0];
        if (!a) return;
        if (e.isIntersecting) { tautan.forEach(function (x) { x.removeAttribute("aria-current"); }); a.setAttribute("aria-current", "true"); tampakkanAktif(true); }
        else a.removeAttribute("aria-current");
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    tautan.forEach(function (a) { var t = document.getElementById(a.getAttribute("href").slice(1)); if (t) io.observe(t); });
  }

  /* ------------------------------------------------------------- kaki */
  function pasangKaki() {
    var k = document.querySelector("footer.kaki"); if (!k || k.querySelector(".kaki__grid")) return;
    var K = window.KONFIG || {}, e = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); };
    var telp = K.TELEPON || "(0541) 661210", surel = K.SUREL || "bps6403@bps.go.id";
    var daftar = function (j, d) { return '<div><p class="kaki__j">' + j + "</p><ul>" + d.map(function (x) { return "<li>" + (x[0] ? '<a href="' + e(x[0]) + '"' + (/^https/.test(x[0]) ? ' target="_blank" rel="noopener"' : "") + ">" + x[1] + "</a>" : x[1]) + "</li>"; }).join("") + "</ul></div>"; };
    k.insertAdjacentHTML("beforeend",
      '<div class="wrap kaki__grid"><div><div class="kaki__merek">' + tanda() + "PINTAR Kukar</div>" +
        "<p>Pusat Informasi &amp; Layanan Statistik Terpadu — BPS Kabupaten Kutai Kartanegara. Data mencerdaskan bangsa.</p>" +
        /* logo resmi muncul sendiri begitu berkasnya diunggah kantor (lihat PANDUAN-PASANG.md di katalog) */
        '<img class="kaki__logo" src="' + TAUTAN.katalog + 'assets/logo-bps.png" alt="Badan Pusat Statistik" loading="lazy" onerror="this.remove()"></div>' +
      daftar("Situs", [[TAUTAN.pintu, "Beranda"], [TAUTAN.indikator, "Indikator Strategis"], [TAUTAN.katalog, "Katalog Data &amp; Layanan PST"], [TAUTAN.descan, "Desa Cantik"]]) +
      daftar("Layanan", [[TAUTAN.konsultasi, "Konsultasi daring"], [TAUTAN.sahabat, "Cek status tiket"], [TAUTAN.glosarium, "Glosarium"], [TAUTAN.kelas, "Kelas Statistik Desa"], [TAUTAN.pegawai, "Ruang pegawai"]]) +
      daftar("Hubungi", [["", e(K.ALAMAT || "Jl. Danau Aji No. 98, Melayu, Tenggarong 75512")], ["tel:+62" + telp.replace(/\D/g, "").replace(/^0/, ""), e(telp)], ["mailto:" + surel, e(surel)], ["", e(K.JAM_LAYANAN || "Hari kerja 09.00 – 15.30 WITA")], ["https://kukarkab.bps.go.id", "kukarkab.bps.go.id"]]) +
      "</div>" +
      '<div class="wrap"><div class="kaki__bawah"><span>&copy; ' + new Date().getFullYear() + " BPS Kabupaten Kutai Kartanegara</span><span>Alat bantu layanan, bukan publikasi resmi. Untuk keperluan resmi gunakan publikasi di kukarkab.bps.go.id.</span></div></div>");
  }

  /* bilah dipasang begitu <body> ada — sebelum gambar pertama */
  if (document.body) pasangBilah();
  else {
    var tunggu = new MutationObserver(function () { if (document.body) { tunggu.disconnect(); pasangBilah(); } });
    tunggu.observe(root, { childList: true });
  }
  function siap() { pasangBilah(); pasangKaki(); pantauBagian(); tampakkanAktif(false); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { tampakkanAktif(false); }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", siap); else siap();

  /* --------------------------------------------- perpindahan halaman */
  /* 1) Arah gerak mengikuti urutan menu; dari beranda, pintu situs tujuan membesar menjadi heronya. */
  var URUT = ["pintu", "indikator", "katalog", "descan"];
  function situsDari(alamat) {
    var p; try { var u = new URL(alamat, location.href); if (u.origin !== location.origin) return ""; p = u.pathname; } catch (e) { return ""; }
    if (p === "/" || p === "/index.html") return "pintu";
    return ["indikator", "katalog", "descan"].filter(function (k) { return p.indexOf(TAUTAN[k]) === 0; })[0] || "";
  }
  function pintuKe(kunci) {
    var a = document.querySelector('.pintu a[data-s="' + kunci + '"]'), h = document.querySelector(".hero"); if (!a || !h) return null;
    var r = a.getBoundingClientRect();
    return r.bottom > 140 && r.top < window.innerHeight - 40 ? [a, h] : null;
  }
  function namai(p, buka) { p[0].style.viewTransitionName = buka ? "pintar-hero" : ""; p[1].style.viewTransitionName = buka ? "none" : ""; }
  function titip(isi) {          /* pesan sekali pakai dari halaman lama ke halaman baru */
    try { if (isi) sessionStorage.setItem("pintar.gerak", isi); else { isi = sessionStorage.getItem("pintar.gerak"); sessionStorage.removeItem("pintar.gerak"); } } catch (e) { /* abaikan */ }
    return isi;
  }
  function siapkanGerak(vt, dari, ke, masuk) {
    if (!vt || !dari || !ke) return;
    var a = URUT.indexOf(dari), b = URUT.indexOf(ke), p = !masuk && dari === "pintu" && ke !== dari ? pintuKe(ke) : null;
    var lewat = masuk ? titip() === "pintu" : !!p; if (p) titip("pintu");
    if (vt.types && vt.types.add) { if (lewat) vt.types.add("pintu"); else if (a !== b) vt.types.add(b > a ? "maju" : "mundur"); }
    if (p) { namai(p, true); var tutup = function () { namai(p, false); }; vt.finished.then(tutup, tutup); }
  }
  window.addEventListener("pageswap", function (e) {
    var a = e.activation; if (e.viewTransition && a && a.entry && a.entry.url) siapkanGerak(e.viewTransition, aktif, situsDari(a.entry.url), false);
  });
  window.addEventListener("pagereveal", function (e) {
    var a = window.navigation && window.navigation.activation;
    if (e.viewTransition && a && a.from && a.from.url) siapkanGerak(e.viewTransition, situsDari(a.from.url), aktif, true);
  });

  /* 2) Halaman tujuan disiapkan saat penunjuk mendekat / jari menyentuh, sebelum klik selesai.
        Chrome & Edge menggambarnya di belakang layar (prerender); peramban lain mengambil
        berkasnya dulu ke simpanan service worker. Tautan berparameter (?q=, ?tanya=) tidak
        disiapkan supaya tidak ada pertanyaan yang terkirim tanpa diklik. */
  var bisaPra = !!(window.HTMLScriptElement && HTMLScriptElement.supports && HTMLScriptElement.supports("speculationrules"));
  var disiapkan = [], hemat = navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || ""));
  function siapkan(a) {
    if (!a || a.target === "_blank" || a.hasAttribute("download") || a.hasAttribute("data-tanya")) return;
    var u; try { u = new URL(a.href, location.href); } catch (e) { return; }
    if (u.origin !== location.origin || u.search || u.pathname === location.pathname || !/(\/|\.html)$/.test(u.pathname)) return;
    if (disiapkan.some(function (d) { return d.u === u.href; })) return;
    var d = { u: u.href };
    if (bisaPra) {
      d.s = document.createElement("script"); d.s.type = "speculationrules";
      d.s.textContent = JSON.stringify({ prerender: [{ urls: [u.href], eagerness: "immediate" }] });
      document.head.appendChild(d.s);
    } else if (window.fetch) fetch(u.pathname, { credentials: "same-origin" }).catch(function () {});
    disiapkan.push(d);
    if (disiapkan.length > 3) { var lama = disiapkan.shift(); if (lama.s) lama.s.remove(); }   /* cukup tiga halaman siaga */
  }
  if (!hemat) {
    var jeda;
    document.addEventListener("pointerover", function (e) {
      if (e.pointerType !== "mouse") return;
      var a = e.target.closest && e.target.closest("a[href]"); clearTimeout(jeda);
      if (a) jeda = setTimeout(function () { siapkan(a); }, 45);
    }, { passive: true });
    document.addEventListener("pointerdown", function (e) { siapkan(e.target.closest && e.target.closest("a[href]")); }, { passive: true });
    document.addEventListener("focusin", function (e) { siapkan(e.target.closest && e.target.closest(".patas a[href], .ptab a[href]")); });
  }

  /* ------------------------------------------------- aplikasi (PWA) */
  /* Manifest, ikon, dan service worker tinggal di repositori beranda (akar domain)
     sehingga satu pemasangan mencakup semua situs. */
  var PWA = { manifest: "/manifest.webmanifest", sw: "/sw.js", ikonApple: "/assets/ikon/apple-touch-icon.png" };
  function tagKepala(tag, atribut) {
    var e = document.createElement(tag);
    Object.keys(atribut).forEach(function (k) { e.setAttribute(k, atribut[k]); });
    document.head.appendChild(e);
  }
  document.addEventListener("DOMContentLoaded", function () {
    if (!document.querySelector('link[rel="manifest"]')) tagKepala("link", { rel: "manifest", href: PWA.manifest });
    if (!document.querySelector('link[rel="apple-touch-icon"]')) tagKepala("link", { rel: "apple-touch-icon", href: PWA.ikonApple });
  });

  var promptPasang = null;
  var terpasang = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;
  var iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) && !window.MSStream;
  function bisaPasang() { return !terpasang && (!!promptPasang || iOS); }
  function perbaruiPasang() {
    var b = document.getElementById("pintarBilah");
    if (b) b.classList.toggle("is-bisa-pasang", bisaPasang());
    try { window.dispatchEvent(new CustomEvent("pintar:pasang", { detail: { bisa: bisaPasang(), ios: iOS && !promptPasang, terpasang: terpasang } })); } catch (e) { /* abaikan */ }
  }
  function pasangAplikasi() {
    if (promptPasang) {
      var p = promptPasang; promptPasang = null; perbaruiPasang();
      p.prompt();
      return p.userChoice.then(function (r) { if (r && r.outcome !== "accepted") { promptPasang = p; perbaruiPasang(); } return r; });
    }
    var ios = document.getElementById("pintarIos");
    if (ios) ios.classList.add("is-buka");
    return Promise.resolve(null);
  }
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); promptPasang = e; perbaruiPasang(); });
  window.addEventListener("appinstalled", function () { terpasang = true; promptPasang = null; perbaruiPasang(); });
  document.addEventListener("click", function (e) {
    var ios = document.getElementById("pintarIos"), t = e.target;
    if (t.closest && t.closest("#pintarPasang")) { pasangAplikasi(); return; }
    if (t.id === "pintarIosTutup") { ios.classList.remove("is-buka"); return; }
    if (ios && ios.classList.contains("is-buka") && !ios.contains(t)) ios.classList.remove("is-buka");
  });

  /* Service worker menampilkan salinan tersimpan dulu, lalu memeriksa pembaruan di belakang.
     Bila ada berkas yang ternyata lebih baru, pengunjung diberi tahu — tidak dimuat ulang diam-diam. */
  function kabarBaru() {
    if (document.getElementById("pintarBaru") || !document.body) return;
    var d = document.createElement("div"); d.className = "pbaru"; d.id = "pintarBaru"; d.setAttribute("role", "status");
    d.innerHTML = '<span>Halaman ini punya versi baru.</span><button type="button">Muat ulang</button>';
    d.querySelector("button").addEventListener("click", function () { location.reload(); });
    document.body.appendChild(d);
  }
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    navigator.serviceWorker.addEventListener("message", function (e) { if (e.data && e.data.jenis === "versi-baru") kabarBaru(); });
    window.addEventListener("load", function () {
      navigator.serviceWorker.register(PWA.sw, { scope: "/" }).catch(function () { /* mis. beranda belum terpasang */ });
    });
  }

  window.PINTAR = {
    NAMA: "PINTAR Kukar",
    KEPANJANGAN: "Pusat Informasi & Layanan Statistik Terpadu",
    TAUTAN: TAUTAN, situs: situs, tanda: tanda, pengguna: pengguna,
    tema: tema, setTema: function (t) { terapkan(t, true); }, balik: balik,
    bisaPasang: bisaPasang, pasang: pasangAplikasi, iOS: iOS, terpasang: function () { return terpasang; }
  };
})();
