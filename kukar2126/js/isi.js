/* Isi permainan: angka di sini angka resmi BPS (sumber ditulis di tiap kartu).
   Yang fiksi hanya ceritanya. */
export const WARNA = { rotan: 0xff6b57, gasing: 0x4fe0a0, logo: 0xffcb4a, sumpit: 0x5ccbff };
export const CSSW = { rotan: "#ff6b57", gasing: "#4fe0a0", logo: "#ffcb4a", sumpit: "#5ccbff" };

export const SENJATA = [
  { id: "rotan",  nama: "Rotan Plasma",  asal: "Behempas rotan", lawan: "hoaks",    jeda: .42, ajar: "Tangkis dulu, cek sumbernya" },
  { id: "gasing", nama: "Gasing Saring", asal: "Begasing",       lawan: "kembar",   jeda: .50, ajar: "Buang data ganda" },
  { id: "logo",   nama: "Logo Konversi", asal: "Belogo",         lawan: "satuan",   jeda: .46, ajar: "Samakan satuannya" },
  { id: "sumpit", nama: "Sumpit Median", asal: "Menyumpit",      lawan: "pencilan", jeda: .30, ajar: "Bidik nilai tengah" }
];
export const BOT = {
  hoaks:    { nama: "Bot Hoaks",    lemah: "rotan",  hp: 3, info: "Menyebar angka tanpa sumber. Lawan dengan Rotan Plasma." },
  kembar:   { nama: "Bot Kembar",   lemah: "gasing", hp: 3, info: "Menggandakan data yang sama. Lawan dengan Gasing Saring." },
  satuan:   { nama: "Bot Satuan",   lemah: "logo",   hp: 4, info: "Menukar persen dan poin persen. Lawan dengan Logo Konversi." },
  pencilan: { nama: "Bot Pencilan", lemah: "sumpit", hp: 5, info: "Angka ekstrem yang mengacaukan rata-rata. Lawan dengan Sumpit Median." }
};
export const TOKOH = [
  { id: "juragan",  nama: "Juragan Ces",   sifat: "Paling cepat di sungai", kuasa: "Gas Penuh", ket: "Melesat dan kebal 2,5 detik", jeda: 12, warna: 0xff8a3d, laju: 1.18, hp: 0 },
  { id: "penyumpit",nama: "Penyumpit Muda",sifat: "Bidikannya paling jitu", kuasa: "Bidik Tepat", ket: "Waktu melambat dan semua senjata cocok", jeda: 15, warna: 0x5ccbff, laju: 1, hp: 0 },
  { id: "pembuat",  nama: "Pembuat Gubang",sifat: "Bisa memperbaiki kendaraan", kuasa: "Perbaiki", ket: "Perisai pulih 35", jeda: 17, warna: 0x4fe0a0, laju: 1, hp: 15 }
];
export const KENDARAAN = [
  { id: "ces",        nama: "Ces Hover",       ket: "Lincah, perisainya tipis",       laju: 1.25, hp: 90 },
  { id: "gubang",     nama: "Gubang Panjang",  ket: "Tenang, perisainya tebal",       laju: .92,  hp: 140 },
  { id: "lembuswana", nama: "Lembuswana",      ket: "Penjaga Mahakam, kuat dan cepat", laju: 1.2,  hp: 150, kunci: true }
];

export const TAHAP = [
  { id: "Tenggarong", judul: "Tenggarong", sub: "Tepian Mahakam, senja", lebar: 17,
    langit: { atas: 0x07162f, tengah: 0x2b4a6f, ufuk: 0xe08a55, surya: 0xffcf92, arah: [-.30, .10, -1], air: 0x0b2a3f, hutan: 0x1c4a3a, kabut: .0052 },
    kartu: { angka: "120.287 jiwa", ket: "Penduduk Kecamatan Tenggarong tahun 2025, terbanyak di Kutai Kartanegara.",
      isi: "Tenggarong adalah ibu kota kabupaten. Museum Mulawarman di tepi Mahakam dulunya istana Kesultanan Kutai Kartanegara, dibangun pada tahun 1930-an.", sumber: "BPS Kabupaten Kutai Kartanegara; ANTARA Kaltim" } },
  { id: "Muara Kaman", judul: "Muara Kaman", sub: "Hutan hulu, malam", lebar: 15,
    langit: { atas: 0x030b1c, tengah: 0x0a2c44, ufuk: 0x23727a, surya: 0xbdf5e4, arah: [.34, .26, -1], air: 0x06222c, hutan: 0x0f3a35, kabut: .0082 },
    kartu: { angka: "57.131 jiwa", ket: "Penduduk Kecamatan Muara Kaman tahun 2025.",
      isi: "Di sini ditemukan tujuh prasasti Yupa, bukti tertulis Kerajaan Kutai dari sekitar abad ke-4 sampai ke-5.", sumber: "BPS Kabupaten Kutai Kartanegara; Tirto; ANTARA Kaltim" } },
  { id: "Kota Bangun", judul: "Desa Pela", sub: "Danau Semayang, dini hari", lebar: 30,
    langit: { atas: 0x050d24, tengah: 0x1c3a66, ufuk: 0x7fa6c9, surya: 0xf4f1df, arah: [-.12, .30, -1], air: 0x08243c, hutan: 0x17404a, kabut: .0054 },
    kartu: { angka: "27.178 jiwa", ket: "Penduduk Kecamatan Kota Bangun tahun 2025, tempat Desa Pela berada.",
      isi: "Desa Pela di tepi Danau Semayang dikenal sebagai tempat warga menjaga pesut Mahakam. Pela juga desa binaan Desa Cantik BPS tahun 2022.", sumber: "BPS Kabupaten Kutai Kartanegara; ANTARA Kaltim" } }
];

/* benar = pilihan pertama; letak kiri/kanannya diacak saat main */
export const SOAL = [
  [
    { t: "Pengangguran Kukar naik dari 4,40% (2025) ke 4,61% (2026). Naiknya berapa?", j: ["0,21 poin persen", "0,21 persen"], k: "Selisih dua persentase disebut poin persen." },
    { t: "Kecamatan mana yang penduduknya lebih banyak tahun 2025?", j: ["Tenggarong", "Loa Janan"], k: "Tenggarong 120.287 jiwa, Loa Janan 79.369 jiwa." },
    { t: "Penduduk Kukar tahun 2025 terbanyak keberapa di Kaltim?", j: ["Kedua", "Kelima"], k: "845.621 jiwa, terbanyak kedua setelah Samarinda." }
  ],
  [
    { t: "Data: 4, 5, 5, 6, 90. Mana yang lebih mewakili?", j: ["Median, 5", "Rata-rata, 22"], k: "Angka 90 menarik rata-rata ke atas. Median tetap di tengah." },
    { t: "Satu keluarga tercatat dua kali di daftar. Sebaiknya?", j: ["Hapus gandanya", "Hitung dua-duanya"], k: "Data ganda membuat jumlahnya terlalu besar." },
    { t: "Jumlah penduduk dibagi luas wilayah disebut?", j: ["Kepadatan", "Pertumbuhan"], k: "Kepadatan penduduk memakai satuan jiwa per kilometer persegi." }
  ],
  [
    { t: "Ada angka viral tanpa sumber. Langkah pertama?", j: ["Cek sumbernya", "Langsung bagikan"], k: "Angka tanpa sumber belum bisa dipakai." },
    { t: "IPM Kukar tahun 2026 adalah 78,13. Termasuk kategori?", j: ["Tinggi", "Sangat tinggi"], k: "Kategori tinggi 70 sampai di bawah 80. Sangat tinggi mulai 80." },
    { t: "Rata-rata lama sekolah Kukar 9,51 tahun (2026). Setara?", j: ["Tamat SMP", "Tamat SMA"], k: "Tamat SMP butuh 9 tahun, tamat SMA 12 tahun." }
  ]
];

/* papan hologram di tepian */
export const PAPAN = [
  ["845.621 jiwa", "Penduduk Kukar, 2025"], ["IPM 78,13", "Kukar, 2026"], ["20 kecamatan", "Kutai Kartanegara"],
  ["74,87 tahun", "Umur harapan hidup, 2026"], ["13,98 tahun", "Harapan lama sekolah, 2026"]
];

/* alur tiap tahap: [jarak, kejadian, data] */
export const ALUR = [
  [ [40,"arsip",{x:-6,n:6}], [110,"bot",{j:"hoaks",n:2}], [250,"batang",{n:3}], [300,"arsip",{x:7,n:6}], [360,"bot",{j:"hoaks",n:3}], [500,"gerbang",0],
    [690,"bot",{j:"kembar",n:2}], [830,"arsip",{x:0,n:8}], [880,"batang",{n:4}], [930,"bot",{j:"kembar",n:2}], [950,"bot",{j:"hoaks",n:2}], [1100,"gerbang",1], [1290,"pulih",{}], [1310,"bot",{j:"hoaks",n:3}], [1330,"bot",{j:"kembar",n:2}], [1500,"selesai"] ],
  [ [40,"arsip",{x:5,n:6}], [110,"bot",{j:"satuan",n:2}], [260,"batang",{n:4}], [330,"bot",{j:"satuan",n:2}], [350,"bot",{j:"hoaks",n:2}], [520,"gerbang",0],
    [700,"bot",{j:"pencilan",n:1}], [830,"arsip",{x:-5,n:8}], [880,"bot",{j:"pencilan",n:2}], [900,"bot",{j:"kembar",n:2}], [1090,"gerbang",1], [1270,"pulih",{}], [1290,"bot",{j:"satuan",n:2}], [1310,"bot",{j:"pencilan",n:2}], [1500,"selesai"] ],
  [ [30,"arsip",{x:0,n:8}], [90,"pesut",{n:2}], [130,"bot",{j:"kembar",n:2}], [150,"bot",{j:"satuan",n:2}], [320,"pesut",{n:3}], [380,"gerbang",0],
    [560,"bot",{j:"pencilan",n:2}], [580,"bot",{j:"hoaks",n:3}], [730,"arsip",{x:6,n:8}], [760,"pesut",{n:2}], [820,"gerbang",1], [1000,"pulih",{}], [1030,"arsip",{x:-6,n:6}], [1120,"bos"] ]
];
