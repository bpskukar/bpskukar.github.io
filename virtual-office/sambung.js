/* ============================================================================
   Virtual Office BPS Kukar: sambungan ke berkas di situs PINTU Kukar.
   Dipakai halaman /virtual-office/ dan /virtual-office/masuk/. Permainannya satu
   untuk pegawai dan tamu (repositori pintu-kukar, assets/js/game); versinya
   dibaca dari PINTU, jadi halaman tamu tidak perlu diunggah ulang tiap pembaruan.
   ========================================================================== */
(function () {
  "use strict";
  var PINTU = "https://pintu.datakukar.com/", v = null;
  window.VO = {
    PINTU: PINTU,
    versi: function () { return v || (v = fetch(PINTU, { cache: "no-cache" }).then(function (r) { return r.text(); }).then(function (t) { var m = t.match(/assets\/js\/app\.js\?v=([\w.-]+)/); if (!m) throw new Error("versi"); return m[1]; }).catch(function () { return String(Math.floor(Date.now() / 3600000)); })); },
    muat: function (alamat) { return new Promise(function (ok, gagal) { var s = document.createElement("script"); s.src = alamat; s.onload = ok; s.onerror = function () { s.remove(); gagal(new Error("Sebagian berkas belum bisa diunduh. Periksa internet lalu coba lagi.")); }; document.head.appendChild(s); }); },
    /* memastikan lawan bicara benar pegawai BPS Kukar, lewat server PINTU */
    periksa: function (d) { return fetch(window.PINTU_KONFIG.backend, { method: "POST", body: JSON.stringify({ aksi: "kotaPeriksa", d: d }) }).then(function (r) { return r.json(); }).then(function (r) { if (!r || !r.ok) throw new Error(r && r.pesan || "server"); return r; }); }
  };
})();
