/* ============================================================================
   PINTAR Kukar — gambar bersama: peta kecil dan grafik mini (SVG, tanpa pustaka).
   Dipakai beranda, Indikator Strategis, dan Desa Cantik. Warnanya dari pintar.css.

   Batas wilayah: disederhanakan dari github.com/cahyadsn/wilayah_boundaries
   (Copyright (c) 2024 Cahya DSN, lisensi MIT). Hanya untuk ilustrasi, bukan acuan
   batas resmi. Titik desa = perkiraan tengah wilayah desa/kelurahan.

   MIT License: Permission is hereby granted, free of charge, to any person obtaining
   a copy of this software and associated documentation files, to deal in the Software
   without restriction, including without limitation the rights to use, copy, modify,
   merge, publish, distribute, sublicense, and/or sell copies of the Software, subject
   to including the above copyright notice and this permission notice in all copies or
   substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT
   WARRANTY OF ANY KIND, EXPRESS OR IMPLIED.
   ========================================================================== */
window.GAMBAR = (function () {
  "use strict";
  /* [nama kecamatan, garis batas, x tengah, y tengah] */
  var KUKAR = { w: 1000, h: 1114, d: [
    ["Muara Muntai","M548 872l-28-18l-3-33l-7-23l-24-29l-19 5l-29-13l10 15l-2 8l9 17l-8-2l-6 6l-22 1l0 10l12 10l-6 15l2 5l13 11l14 4l23 35l0 6l14 12l17 22l2 9l13 0l4 7l10-2l13-6l4-15l11-6l7-15l-10-3l-11-10l-2-6l5-10z",494,858],
    ["Loa Kulu","M537 950l-5 8l-7 20l4 19l7-6l-1-7l7-1l4-5l10 0l3 7l-1 13l9 1l4 8l10-2l7-7l4-15l16-12l9 4l10 0l0 8l16-10l0 10l8-1l8-7l20 12l4-7l13-8l1-10l-3-4l14-34l8-1l21-34l17-5l1-7l7-6l4-10l-5-8l4-15l-3-7l3-7l-4 0l-19 6l-7 2l0 9l-22 12l-5-2l-8 14l-13-14l0-11l-7-5l-16 2l-1 11l-12 1l6-13l-4-5l-4-3l-22 18l-10 22l-11 14l-12 3l-11-30l-2-2l-33 19l6 7l-5 10l2 6l11 10l10 3l-7 15l-11 6l-4 15z",642,912],
    ["Loa Janan","M679 987l4 0l11 13l-3 11l7 1l8-6l9 0l0 11l-5 5l5 7l4-6l13-6l7-17l7-1l-1-10l18-11l3-5l10 14l8-15l-2-5l10-7l5-16l6-5l-4-20l-9-3l8-18l-12-10l-18-2l-6-15l-7 6l-1 7l-17 5l-21 34l-8 1l-14 34l3 4l-1 10l-13 8z",744,948],
    ["Anggana","M922 964l-15-11l3 13zM935 950l-1 7l7 3l9 14l12 4l7-9l-17-6l-6-12zM939 961l-6-4l-3-7l-9 0l12 16zM899 947l-4 6l7 10l10 24l10-8l-3-12l-10 0zM931 932l-9 2l5 7l-3 6l21 4l11 11l31 4l7-7l1-8l-5-9l-4 4l-18-4l-15 4l-12-10zM928 966l1-4l-9-10l-2-12l-19-11l-2 10zM927 923l-7-8l-4 9l-16 4l15 7l16-4zM950 917l-9-3l-6 11l14 3l9-1l-1-12zM875 903l0 11l14 10l3-7zM890 908l5 11l8 6l5-4l8 2l2-10l-15-11l-6 1l-3-1l-1 3l-1 6zM943 900l-14 2l8 14zM866 896l-3 5l8 24l5 17l1 13l8 7l4 12l7 7l9 15l6 6l8-2l0-9l-9-2l-9-26l-8-11l7-6l-6-8l2-10l-21-11l-4-8l2-7zM947 895l0 10l6 0l5 7l14-2l2-12l-23-6zM919 884l-7 4l0 7l6 3l3 4l4-7l-7-5zM866 880l-9 2l17 19l9 3l0-4l8 7l2-5l1 0l3 1l6-2l24 15l10 1l-8-14l-15-1l-5-6l-6 3l-11-9l1-6l-12 1zM936 871l-13 4l-15 0l-15 10l8 2l10-1l3-3l5 1l-1 6l7 3l1 4l-1 4l9-2l3-15l7 2l6-8l-12-4zM948 859l-8-1l-20 8l2 6l14-5l2 6l9-3l3-6zM970 851l-10 9l-8 4l-5 6l-5 3l9 3l1 14l17-2l10-8l4-26zM960 858l4-9l-17 8zM996 812l-9-3l-33 23l-8 3l-8 10l-26 16l0 12l8 1l0-9l5-4l62-25l10-5l3-10zM859 808l-9 7l-3 6l4 14l-6 22l-1 11l-7 3l-1 8l17 0l15-4l15 3l9-2l9-9l9-3l7-11l-12-2l-23-9l2-19l-14-2l0-4z",871,851],
    ["Muara Badak","M917 853l3-13l8-13l-5-6l-8-1l0-3l6-3l-3-2l-1-8l7-7l8-3l-5-7l-3-13l3-9l-11-11l-4-13l1-14l8-2l6-21l-15 0l-5 1l-2 17l-5 3l-7-2l-12-14l-7 5l-10 24l-11-9l-10-1l-16 44l11 7l-3 9l12 3l5-3l8 3l2 7l-3 10l11 9l0 4l14 2l-2 19l23 9zM960 807l-13 0l2 5l-1 9l-2 2l-5 0l-9 17l7-1l6-10l8-9zM957 785l-4 0l-7 13l-12 15l-5 19l2 6l10-15l6-2l0-15l8-1l8-9zM942 776l-7 1l-5 6l3 12l-9 3l-6 6l0 7l3 2l0 2l-2 3l8 4l17-39z",886,775],
    ["Tenggarong","M742 830l-8-35l8-9l7-1l3 8l8 4l3-17l7-7l-10-5l-10 4l-7-3l-17 6l-9-3l-10 12l-10 2l-8 14l-11-2l-14 21l2 3l-13 9l4 5l-6 13l12-1l1-11l16-2l7 5l0 11l13 14l8-14l5 2l22-12l0-9z",710,814],
    ["Sebulu","M653 831l13-9l-2-3l14-21l11 2l8-14l10-2l10-12l9 3l17-6l7 3l7-10l-1-7l9-11l1-11l24-37l3-11l-9-24l-9 5l-4 22l-21 21l-9-7l-11-3l1-9l-14 4l-5-6l-1 22l2 8l-4 9l-15 16l-5 16l-12 7l-19-2l-19 9l0 26l-6 4l8 20l8 5z",714,750],
    ["Kota Bangun","M583 719l-36-28l-21 7l-6 8l11 24l-17 11l3 8l25 12l3 30l15-4l4-7l10 2l1 4l-16 15l15 0l0-4l14-8l3-6l14 2l2-6l8 5l-3-11l9-9l7-20l-12-12l-25 5zM593 763l8-2l7 6l0 8l-24 8l4-16z",568,746],
    ["Kenohan","M547 691l-18-14l1-42l-31-10l-14-10l-6-17l-8-1l-6-7l-33-20l-6 9l-14-10l-15 0l-12-2l-12 3l-8 8l-22-4l-21 15l-23 2l4 5l7-2l3 9l-2 5l7 4l-4 20l1 5l26 5l21-9l46 16l24 1l35 60l24 25l23 6l17-11l-11-24l6-8z",437,638],
    ["Kembang Janggut","M530 635l1 0l-4-51l-7-22l-4 0l-4-22l0-25l5-6l-29-19l-17-24l-10-8l-5-11l-15-3l-4-16l3-3l-10-7l1-10l-3-3l-43 3l9 19l13 7l1 12l4 2l-8 13l-15 15l-4 16l-21 5l-4 4l-1 9l-11 3l-7-10l-16 1l-4-5l-12 1l-4-7l-11 1l-20-3l-11-8l-67 23l9 5l11 0l13 9l-6 11l-1 11l12 0l5 9l9-4l5 14l5 0l5 7l5 1l12 19l19 3l23-2l21-15l22 4l8-8l12-3l12 2l15 0l14 10l6-9l33 20l6 7l8 1l6 17l14 10z",391,528],
    ["Muara Kaman","M784 661l8-12l-3-17l12-11l6-41l3-4l4-23l-2-29l9-12l-1-3l8-16l-14 0l-16-9l-16-28l-11-5l-2-7l-11-10l-10-23l-10-9l-4-7l-11 11l0 7l-10 0l3 8l-4 36l-14 19l-13 0l1 10l-12 27l2 13l-11 14l-9 4l-11 0l-52 18l-73 0l7 22l4 51l-1 0l-1 42l18 14l36 28l8 18l25-5l12 12l-7 20l-9 9l3 11l17 13l1 6l6-4l0-26l19-9l19 2l12-7l5-16l15-16l4-9l-2-8l1-22l5 6l14-4l-1 9l11 3l9 7l21-21l4-22z",681,606],
    ["Tabang","M428 405l7-10l-14-20l-7-33l-10-4l-8 0l-4-5l-12 4l-2-6l-16-19l-6-2l-4-9l-7 1l-11 13l-16-2l-1-10l-10-7l2-6l8 3l10-3l7-7l-2-7l5-8l12-6l-9-7l-2-14l-5-8l7-8l-3-7l11-1l3-6l-10-15l2-4l-9-25l2-4l-3-12l8-5l13-13l6-16l7-3l0-6l15-10l5-28l6-8l-14-14l6-15l-1-16l-9 5l-16-10l-11 0l-10-7l-28-5l-5 4l-2 12l-18 6l-25 18l1 13l-9 10l-2 9l-10 13l-14 8l1 13l-5 7l-26-2l-7-8l-11-3l-5 3l-27 1l-61 21l-4 3l-2 13l-7 4l7 18l-5 0l-4 12l-9 4l-3 13l-19 7l-11-3l-10 12l-8 2l-3 12l3 3l-10 11l12 8l3 12l16 8l-6 9l-1 7l-5 8l3 13l14-8l11 6l4-2l12 4l-3 6l5 4l7 0l38 9l21 18l8 8l12 27l6 1l16 12l11 10l-4 6l-10 1l3 10l22-2l5 12l10-1l3 11l5 3l-3 18l9 14l-23 10l-18 17l13 11l67-23l11 8l20 3l11-1l4 7l12-1l4 5l16-1l7 10l11-3l1-9l4-4l21-5l4-16l15-15l8-13l-4-2l-1-12l-13-7l-9-19z",240,264],
    ["Samboja","M830 1010l-18-13l-17 0l-9 7l-4 7l-9 5l-1 6l-22 25l-4 20l6 6l-1 9l11 0l7 13l19-32l10-10l11-17l33-19l0-5z",787,1038],
    ["Muara Jawa","M746 999l1 5l21 13l14-6l4-7l9-7l17 0l18 13l12 2l1-35l12-8l6-44l-3-1l-24 5l-7 20l-12-1l-9-7l-9 3l-5 16l-10 7l2 5l-8 15l-10-14l-3 5l-18 11zM893 1012l9-7l-7-13l-6 11zM859 974l-1 9l-5 12l4 9l7-12l-2-16zM879 965l-3 6l6 9l1 7l-15 9l3 13l7 10l9-6l0-9l7-15l-1-5l-9-16zM864 929l-4 13l2 18l-2 12l3 3l4 14l12-1l1-4l-11-13l-1-30zM871 930l0 27l4 1z",810,975],
    ["Sanga-Sanga","M797 944l9-3l9 7l12 1l7-20l24-5l3 1l3-1l-1-18l-7-17l-5-1l-4 8l-13 8l1 8l-17 11l-3 13l-12 3z",838,920],
    ["Tenggarong Seberang","M765 824l4-7l22-8l2-19l7-4l-4-5l1-9l10-1l20 1l16-44l10-43l-18-2l-23 8l-3-4l-11 2l-5-4l-3 11l-24 37l-1 11l-9 11l1 7l-7 10l10-4l10 5l-7 7l-3 17l-8-4l-3-8l-7 1l-8 9l8 35l19-6z",795,749],
    ["Marang Kayu","M927 704l10-33l17-19l-5-15l5-8l-61 0l-13-5l-2-7l-12 8l-14-2l-11-8l-1-6l-14-5l-1-14l-15-14l-3 4l-6 41l-12 11l3 17l-8 12l9 24l5 4l11-2l3 4l23-8l18 2l-10 43l10 1l11 9l10-24l7-5l12 14l7 2l5-3l2-17l5-1z",865,660],
    ["Muara Wis","M548 872l33-19l-19-16l2-10l-5-7l-14 1l-7-6l7-24l-3-30l-25-12l-3-8l-23-6l-24-25l-35-60l-24-1l-46-16l-21 9l-26-5l-1-5l-15 13l0 6l12 19l-3 4l15 7l12 18l13 10l40 4l1 15l49 33l29 13l19-5l24 29l7 23l3 33z",438,727],
    ["Kota Bangun Darat","M649 828l-8-5l-8-20l-1-6l-17-13l-8-5l-2 6l-14-2l-3 6l-14 8l0 4l-15 0l16-15l-1-4l-10-2l-4 7l-15 4l-7 24l7 6l14-1l5 7l-2 10l19 16l2 2l11 30l12-3l11-14l10-22zM593 763l-5 4l-4 16l24-8l0-8l-7-6z",595,824],
    ["Samboja Barat","M715 1029l-18 18l-12 5l0 8l-13 5l-1 11l9 4l17 2l12 20l6 7l23-1l10 6l21-19l-7-13l-11 0l1-9l-6-6l4-20l22-25l1-6l9-5l-14 6l-21-13l-1-5l-7 1l-7 17l-13 6z",727,1062]
  ] };
  /* [kode BPS, garis batas, x tengah, y tengah] */
  var KALTIM = { w: 800, h: 773, d: [
    ["6401","M415 728l-7 2l-11-1l-1 9l3 3l18-7zM404 549l-7 1l-12 9l-3 3l-6 1l-2 4l-5 3l-21-4l-9 2l-6-1l-1 5l-8 6l-5-8l-7 1l0 10l-3 1l-8 8l-2 7l1 3l-5 11l-2 1l-6 12l-8 2l-3 6l3 7l0 9l5 4l2 4l-2 8l6 4l-2 3l6 17l-2 10l-4 8l4 3l-4 7l5 3l9-1l5 2l-3 6l-2 17l4 3l0 6l4 3l0 15l8-2l1-6l8-1l14-4l2 4l10 1l8-5l11 0l5 5l10 0l21 8l13 3l2-1l6-31l-7-5l-6-1l-18 8l-3-5l2-16l10-4l0-22l-3-6l-3-1l5-8l0-7l-12-1l-17 7l-3-5l14-12l8-3l9-5l7-1l11-7l-1-6l-11 1l-1 5l-11-3l-6-3l2-9l-3-4l-1-13l-3-9l1-14l5-7l0-10l12-14z",350,668],
    ["6403","M544 520l1 8l-6 4l4 8l6-11zM564 515l6 9l5 1l2-3l-6-2l-3-5zM551 514l1 5l4 10l3-4l-4-4zM563 508l-3 6l8 1l4 4l12 2l3-6l-10-3l-6 1zM538 507l-2 4l3 18l5-2l-4-5l0-11zM562 520l-4-9l-7-4l-1 3zM548 499l4 6l5-1l1-3l-6-4zM539 494l-1 3l3 8l2 11l4 8l8 5l-3-9l-3-4l1-9l-8-5zM569 494l4 6l5 0l1-5zM539 488l3 9l6 2l5-3l9 6l0-5l-10-1l-4-4zM565 485l-11 2l10 9zM578 478l-11 8l4 1l0 5l6 0l4-4l1-9zM587 463l-3-1l-19 13l-4 7l23-10l3-2zM567 450l-4 3l1 4l-6 4l3 6l7-14zM346 166l-8-4l-6-1l-3 6l-7 2l-9 7l1 5l-8 12l-6 2l-1 8l-10-1l-2-3l-16 1l-5 2l-10 2l-9 5l-2 11l-2 6l-4 2l-1 5l-7 2l-4-1l-7 5l0 6l-4 4l5 3l1 5l6 3l-4 8l0 4l6-2l13 7l14 3l12 11l4 9l2 0l10 8l-5 3l1 4l8-1l6 4l3 5l-1 7l3 6l-9 3l-6 6l2 2l6 4l4 0l5 4l-3 8l10 2l2 5l5 3l5 7l7 1l7 8l-1 6l-6 7l3 10l6 3l4 6l5 4l15 1l0 6l18 12l4 6l0 9l-2 2l-9 0l0 4l5 4l-2 5l5 6l5 2l9 12l12 15l5 4l3 5l-2 6l2 8l2-5l7-2l1 7l5 4l4-1l4-8l5-4l19 1l9 4l5 5l1 5l7-3l-3 12l-4 5l-4 0l-4 5l-2 5l10 2l7 10l8-1l4 3l6-5l9-14l8-10l12-7l0-15l5-3l1-11l2-7l-2-11l-2-2l-7 7l0 3l-6 4l-5 5l-2-7l-3-1l3-7l-12-6l-2-5l0-14l3-5l8-3l2-14l10 1l4 5l7 1l3 6l-5 6l1 5l-2 12l3 5l6-2l5 1l10-6l7-13l-4-9l4-6l0-8l-5-5l-1-8l4-3l5-19l7-8l-1-8l-20 0l-8-2l-4 1l-8-2l-8-12l-5-5l1-8l0-11l6-10l-12-5l-5-10l-5-2l-3-4l-5-11l-5-6l-5 4l-2 6l-2 13l-9 11l-4 10l0 5l-4 5l-8 1l-19 7l-28 0l-2-16l2-3l-11-8l-12-15l-5-2l-6-15l3-3l-5-8l-2-12l-14-4l-9-11l-7 5l-6-1l-1-3l7-8l2-10l-3-8l7-8l-6-17l-1-6l8-6l5-10l6-4l1-10l3-3l-5-5l2-6l-4-4l-6-3z",404,377],
    ["6405","M719 171l1 10l6-2zM627 96l-7 0l1 6l5 0zM623 75l-7 4l9 3l7-3zM612 75l-6 0l0 5l4 4zM617 71l-5 2l1 7l6-3zM631 76l0-8l-6-3l-5 5l5 4zM616 62l-14 1l2 3l1 8l11-5zM628 64l-8-6l-4 1l1 10l3 1l6-5l5 3l1 4l6-5zM794 236l1-1l-13-2l-5 2l-2-7l-8-6l-1-8l-9-10l-16-11l-7-7l-2 2l-11-5l-8 1l0-7l-3-9l-5 0l-3-3l-9-6l-8-3l-18-11l-12-15l2-5l-3-3l-12-1l-8-4l-3-4l-2-5l-5-2l-4-4l-1-9l0-7l-8 0l-4-3l-7-1l4-7l0-8l-6-7l9-2l7 0l4-1l12 0l6 3l13-3l12-12l-4-13l-7-5l-4-5l-6 1l-6 4l-3-2l-6 2l-6 5l-2 5l-14-3l-2-8l-15-19l-6 3l-5-3l-10 0l-10 3l-3-9l-4 3l-9 1l-3 6l-9 3l-6-3l0-4l5-4l-2-3l-6 1l-6 4l-13-2l-6 8l2 6l-4 3l-5-1l-1-5l-5-4l-5 0l-8-3l-6 4l-2-2l-6 4l0 7l-4 2l-3 7l-4-3l-16-4l-2-4l-12 1l2 10l-1 7l-5 1l2 6l-4 2l-8-3l-10 1l-7 8l2 5l7 4l-5 10l-10 1l-5 2l-1 6l3 4l-1 3l-5 4l1 6l-4 7l0 7l5 3l5-4l8 0l6 7l9 5l4-5l7 4l5 1l-5 10l7 2l4-2l2 4l10 1l8 7l16-8l9 3l3-2l7 3l3 10l13 13l-1 8l5 9l4-1l7 1l4 3l12 3l4-5l5 4l6-10l8-1l0-6l6-3l3-13l16 13l5-4l3-10l5-2l6 4l4 0l3-13l10-4l7 6l3 7l5 2l2 13l-1 5l3 2l-1 8l1 7l9 5l0 3l5 7l6 4l3 8l6 6l8 1l10-2l6 0l5-3l14 2l6-17l5 4l5-4l12 0l3 1l1 6l3 6l7 3l1 9l2 2l15-2l8 2l1 6l5 8l0 4l7 0l11-2z",542,102],
    ["6402","M404 549l6-3l-4-10l8-4l-2-8l2-6l-3-5l-5-4l-12-15l-9-12l-5-2l-5-6l2-5l-5-4l0-4l9 0l2-2l0-9l-4-6l-18-12l0-6l-15-1l-5-4l-4-6l-6-3l-3-10l6-7l1-6l-7-8l-7-1l-5-7l-5-3l-2-5l-10-2l3-8l-5-4l-4 0l-6-4l0 8l4 2l0 8l-5 9l-11 3l-4-1l-4 8l-8 5l-18 1l-15 16l0 5l4 3l-10 10l0 3l7 4l-8 6l1 9l-5 1l2 8l4 6l2 8l4 1l-3 14l9-1l7 5l-4 6l2 6l-5 4l1 7l-7 3l-2 9l5 3l6 9l4-4l5 3l12 1l8-4l7 13l6 6l-1 7l9-2l3 4l2 7l6 4l2 5l9-7l4 3l7-1l5 8l8-6l1-5l6 1l9-2l21 4l5-3l2-4l6-1l3-3l12-9z",309,477],
    ["6404","M551 395l2-9l5-4l6-14l4-1l5-3l-2-7l3-3l5-16l7-6l-1-9l4-3l5-9l1-7l6-3l1-11l6-9l10-6l15-6l2 4l7 5l9-1l-2-13l-6-10l-1-7l-6-9l-2-5l-4 0l0-9l5 3l4 4l5 2l4 12l0 5l7 3l1 5l23 6l17 3l4 5l4 1l7-2l4-4l16 6l7 0l5-6l8-1l14 7l5 0l9-11l6 1l2-5l9-6l4-7l0-6l-5-4l-1 1l-7 6l-11 2l-7 0l0-4l-5-8l-1-6l-8-2l-15 2l-2-2l-1-9l-7-3l-3-6l-1-6l-3-1l-12 0l-5 4l-5-4l-6 17l-14-2l-5 3l-6 0l-10 2l-8-1l-6-6l-3-8l-6-4l-5-7l0-3l-9-5l-1-7l1-8l-3-2l1-5l-2-13l-5-2l-3-7l-7-6l-10 4l-3 13l-4 0l-6-4l-5 2l-3 10l-5 4l-16-13l-3 13l-6 3l0 6l-8 1l-6 10l-5-4l-4 5l-12-3l-4-3l-7-1l-4 1l-5-9l1-8l-13-13l-3-10l-7-3l-3 2l-9-3l-16 8l-8-7l-10-1l-2-4l-4 2l-7-2l5-10l-5-1l-7-4l-4 5l-9-5l-6-7l-8 0l-5 4l-4 0l-3 15l-5 12l-4 0l-6 3l-5 6l2 4l-5 9l8 4l4 0l6 3l4 4l-2 6l5 5l-3 3l-1 10l-6 4l-5 10l-8 6l1 6l6 17l-7 8l3 8l-2 10l-7 8l1 3l6 1l7-5l9 11l14 4l2 12l5 8l-3 3l6 15l5 2l12 15l11 8l-2 3l2 16l28 0l19-7l8-1l4-5l0-5l4-10l9-11l2-13l2-6l5-4l5 6l5 11l3 4l5 2l5 10l12 5l-6 10l0 11l-1 8l5 5l8 12l8 2l4-1z",511,245],
    ["6409","M422 641l-4-8l4-9l9-5l23-9l0-11l3-7l-6-4l4-5l-3-5l-7-5l4-7l2 0l6-5l11-4l4-5l4 0l4-5l3-12l-7 3l-1-5l-5-5l-9-4l-19-1l-5 4l-4 8l-4 1l-5-4l-1-7l-7 2l-2 5l-8 4l4 10l-6 3l2 12l-12 14l0 10l-5 7l-1 14l3 9l1 13l3 4l-2 9l6 3l11 3l1-5z",428,578],
    ["6411","M245 220l-7 6l-14-4l-1-4l-4-3l-6 1l-4-3l-11 2l-3-5l1-6l-3-2l-6 0l-4-13l-10-4l-8-7l-9 3l-6 3l-7 9l-6 2l-3-6l-13-2l-1-4l-6 0l-2-7l-13-6l-10-8l-5 5l-7 1l-6 4l-9 2l-2 5l-11 6l1 14l-4 10l2 3l-4 8l-6 0l-5 4l-2-3l-8 1l-4 4l-2 8l-7 0l-2 6l4 3l0 5l-7 8l0 5l9 7l-8 9l3 4l0 5l-4 4l-5 1l2 6l11 2l8-3l5 3l13-9l11 3l3 7l4 15l6 2l7-2l12 1l1-4l9 2l9-4l5 1l4-3l-1-6l9-2l8-6l2-5l8 1l7-5l11-4l6 3l7-5l5 0l6 6l5 21l12 18l-3 2l10 7l-2 8l-10 7l-2 4l-4-5l-13 0l-6 2l-6 7l-5 9l0 4l-11 7l2 4l-7 6l-1 4l12 7l6 9l6-5l4 3l3 10l-1 6l2 4l-1 11l5 2l3 4l4 0l6-5l-3-4l6-6l-1-2l16-4l2-8l10-2l5-4l5 0l15-16l18-1l8-5l4-8l4 1l11-3l5-9l0-8l-4-2l0-8l-2-2l6-6l9-3l-3-6l1-7l-3-5l-6-4l-8 1l-1-4l5-3l-10-8l-2 0l-4-9l-12-11l-14-3l-13-7l-6 2l0-4l4-8l-6-3l-1-5l-5-3l4-4l0-6l7-5l4 1l7-2l1-5l4-2z",155,285],
    ["6471","M468 557l-11 4l-6 5l0 5l6 6l0 10l4 2l1 9l11-1l8-4l10-8l4-9l-4-3l-8 1l-7-10l-10-2z",471,578],
    ["6472","M534 491l0-2l-3-5l2-12l-1-5l5-6l-3-6l-7-1l-4-5l-10-1l-2 14l-8 3l-3 5l0 14l2 5l12 6l-3 7l3 1l2 7l5-5l6-4l0-3z",518,476],
    ["6474","M571 395l-4-1l-2-9l7-6l-6-8l2-4l-4 1l-6 14l-5 4l-2 9z",562,384]
  ] };
  /* letak desa binaan pada peta KUKAR */
  var DESA = {"Kelurahan Jawa":[824,933],"Kelurahan Loa Janan Ulu":[777,888],"Kelurahan Maluhu":[719,812],"Sungai Payang":[677,926],"Pela":[532,738],"Loa Duri Ilir":[740,947],"Batuah":[757,959],"Sumber Sari":[733,850],"Loa Kulu Kota":[755,857],"Ponoragan":[742,848]};

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]; }); }
  function bulat(n) { return Math.round(n * 10) / 10; }

  /* garis tren: angka dari lama ke baru, titik di angka terakhir */
  function tren(nilai, ket) {
    var v = (nilai || []).map(Number); if (v.length < 2 || v.some(isNaN)) return "";
    var W = 92, H = 38, p = 5, a = Math.min.apply(null, v), b = Math.max.apply(null, v), r = b - a || 1;
    var t = v.map(function (n, i) { return [bulat(p + i * (W - 2 * p) / (v.length - 1)), bulat(H - p - (n - a) / r * (H - 2 * p))]; });
    var g = "M" + t.map(function (q) { return q.join(" "); }).join("L"), z = t[t.length - 1];
    return '<svg class="mini-grafik" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(ket) + '"><title>' + esc(ket) + "</title>" +
      '<path class="mini-grafik__isi" d="' + g + "L" + z[0] + " " + H + "L" + t[0][0] + " " + H + 'z"/><path class="mini-grafik__garis" d="' + g + '"/><circle class="mini-grafik__titik" cx="' + z[0] + '" cy="' + z[1] + '" r="3.4"/></svg>';
  }
  /* batang urutan: semua kabupaten/kota dari terbesar, satu ditonjolkan */
  function urutan(baris, ket) {
    if (!baris || baris.length < 3) return "";
    var b = baris.slice().sort(function (x, y) { return y.v - x.v; }), W = 92, H = 38, m = b[0].v || 1, l = (W - (b.length - 1) * 2.4) / b.length;
    return '<svg class="mini-grafik" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(ket) + '"><title>' + esc(ket) + "</title>" + b.map(function (r, i) {
      var t = Math.max(2.5, r.v / m * H);
      return '<rect class="mini-grafik__batang' + (r.home ? " is-kukar" : "") + '" x="' + bulat(i * (l + 2.4)) + '" y="' + bulat(H - t) + '" width="' + bulat(l) + '" height="' + bulat(t) + '" rx="1.4"/>';
    }).join("") + "</svg>";
  }
  return { KUKAR: KUKAR, KALTIM: KALTIM, DESA: DESA, tren: tren, urutan: urutan, esc: esc };
})();
