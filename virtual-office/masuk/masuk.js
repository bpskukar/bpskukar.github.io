/* ============================================================================
   Virtual Office BPS Kukar: pintu masuk tamu.

   Berkas permainannya satu untuk pegawai dan tamu, disimpan di situs PINTU Kukar
   (repositori pintu-kukar, assets/js/game). Halaman ini hanya memuatnya dengan
   peran "tamu": tanpa akun, tanpa nama pegawai, tanpa berkas kantor.
   Versinya dibaca dari PINTU, jadi halaman ini tidak perlu diunggah ulang
   setiap kali permainannya diperbarui.
   ========================================================================== */
(function () {
  "use strict";
  var PINTU = window.VO.PINTU, KATALOG = "/katalog-data-bpskukar/", ket = document.getElementById("ket"), tb = document.getElementById("tb");
  var JALUR = { left: "M15 6l-6 6 6 6", check: "M5 12l5 5 9-10", alert: "M12 8v5M12 16.5v.01M12 3l9.5 17h-19z" };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function ic(n) { return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="' + (JALUR[n] || JALUR.check) + '"/></svg>'; }
  var tKabar = 0; function kabar(teks) { var e = document.querySelector(".kabar") || document.body.appendChild(document.createElement("div")); e.className = "kabar"; e.setAttribute("role", "status"); e.textContent = teks; clearTimeout(tKabar); tKabar = setTimeout(function () { e.remove(); }, 3200); }
  var V = window.VO, muat = V.muat;
  function gaya(alamat) { return new Promise(function (ok) { var l = document.createElement("link"); l.rel = "stylesheet"; l.href = alamat; l.onload = l.onerror = ok; document.head.appendChild(l); }); }
  function tuan(v) {
    return { versi: v, tamu: true, dasar: PINTU, keluar: "/virtual-office/", saya: { id: "tamu", nama: "Tamu", peran: "tamu" }, peranMin: function () { return false; }, esc: esc, ic: ic, toast: kabar, angka: function (n) { return Number(n || 0).toLocaleString("id-ID"); },
      tautan: { tanya: KATALOG + "#tanya", konsultasi: KATALOG + "konsultasi.html" },
      /* memastikan lawan bicara benar pegawai BPS Kukar, lewat server PINTU */
      kotaPeriksa: V.periksa };
  }
  function buka() {
    tb.hidden = true; ket.textContent = "Membuka pintu kantor\u2026";
    V.versi().then(function (v) { return Promise.all([muat(PINTU + "assets/js/config.js?v=" + v), gaya(PINTU + "assets/css/game.css?v=" + v), muat(PINTU + "assets/js/game/inti.js?v=" + v)]).then(function () { window.PINTU_GAME.tampil(document.getElementById("isi"), "kota", tuan(v)); ket.textContent = ""; }); })
      .catch(function (e) { ket.textContent = e.message; tb.hidden = false; });
  }
  document.getElementById("ulang").addEventListener("click", buka); buka();
})();
