/* Suara dibuat langsung di peramban: petikan dawai (Karplus-Strong), bas, dan efek. Tidak ada berkas audio. */
let C, induk, musik, efek, dawai = {}, jalan = false, langkah = 0, waktu = 0, tempo = 104, tegang = 0;
export let bisu = false;
const F = [146.83, 174.61, 196, 220, 261.63, 293.66, 349.23, 392, 440, 523.25];               /* pentatonik D minor */
const POLA = [[0, 5, 3, 4, 2, 3, 1, 2], [0, 4, 6, 5, 4, 3, 2, 3], [1, 3, 5, 7, 6, 5, 4, 3], [2, 4, 5, 8, 7, 5, 4, 2]];
export function hidupkan() {
  if (C) { if (C.state === "suspended") C.resume().catch(() => {}); return; }
  try { C = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  induk = C.createGain(); induk.gain.value = bisu ? 0 : .8; const k = C.createDynamicsCompressor(); induk.connect(k); k.connect(C.destination);
  musik = C.createGain(); musik.gain.value = .5; musik.connect(induk); efek = C.createGain(); efek.gain.value = .62; efek.connect(induk);
  F.forEach((f, i) => { const n = Math.floor(C.sampleRate * 1.3), b = C.createBuffer(1, n, C.sampleRate), d = b.getChannelData(0), p = Math.floor(C.sampleRate / f), r = new Float32Array(p); for (let j = 0; j < p; j++) r[j] = Math.random() * 2 - 1; let l = 0; for (let j = 0; j < n; j++) { const a = r[j % p]; d[j] = a * Math.min(1, j / 30); l = r[j % p] = (a + r[(j + 1) % p]) * .4982; } dawai[i] = b; });
  jalan = true; waktu = C.currentTime + .1; setInterval(jadwal, 60);
}
export function setBisu(b) { bisu = b; if (induk) induk.gain.linearRampToValueAtTime(b ? 0 : .8, C.currentTime + .1); }
export function suasana(t, g) { tempo = t; tegang = g; }
export function diam(d) { if (musik) musik.gain.linearRampToValueAtTime(d ? .16 : .5, C.currentTime + .3); }
function petik(i, t, v) { const s = C.createBufferSource(), g = C.createGain(); s.buffer = dawai[i]; g.gain.value = v; s.connect(g); g.connect(musik); s.start(t); }
function nada(f, t, l, v, jn = "sine", tuju = musik, f2) { const o = C.createOscillator(), g = C.createGain(); o.type = jn; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + l); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + l); o.connect(g); g.connect(tuju); o.start(t); o.stop(t + l + .05); }
let bd; function desis(t, l, v, f, tuju = efek, jn = "bandpass") { if (!bd) { bd = C.createBuffer(1, C.sampleRate, C.sampleRate); const d = bd.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = C.createBufferSource(), g = C.createGain(), q = C.createBiquadFilter(); s.buffer = bd; q.type = jn; q.frequency.value = f; q.Q.value = .8; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + l); s.connect(q); q.connect(g); g.connect(tuju); s.start(t); s.stop(t + l); }
function jadwal() {
  if (!jalan || C.state !== "running") return; const s = 60 / tempo / 2; if (waktu < C.currentTime) waktu = C.currentTime + .05;
  while (waktu < C.currentTime + .2) { const b = langkah % 8, bar = Math.floor(langkah / 8) % 8, p = POLA[(bar >> 1) % 4]; if (b !== 7 || bar % 2) petik(p[b], waktu, .34); if (b % 4 === 2) petik(Math.min(9, p[b] + 2), waktu + .02, .16);
    if (b === 0 || b === 3 || b === 6) nada(F[[0, 0, 2, 1][(bar >> 1) % 4]] / 2, waktu, s * 1.7, .34, "triangle"); if (b % 4 === 0) nada(110, waktu, .16, .5, "sine", musik, 42); if (b % 2) desis(waktu, .05, .09 + tegang * .06, 7500, musik, "highpass"); if (tegang > .5 && b % 2 === 0) nada(73.4, waktu, .14, .16, "sawtooth"); if (b === 4) desis(waktu, .14, .16, 1700, musik);
    langkah++; waktu += s; }
}
export function bunyi(n) {
  if (!C || C.state !== "running") return; const t = C.currentTime;
  if (n === "rotan") { desis(t, .16, .4, 2400); nada(520, t, .12, .12, "sawtooth", efek, 160); }
  else if (n === "gasing") nada(300, t, .22, .14, "triangle", efek, 640);
  else if (n === "logo") { nada(760, t, .07, .15, "square", efek, 520); }
  else if (n === "sumpit") { desis(t, .09, .3, 4200); nada(1500, t, .06, .06, "sine", efek, 700); }
  else if (n === "kena") nada(240, t, .1, .22, "square", efek, 120);
  else if (n === "mantul") { nada(1900, t, .16, .16, "sine", efek, 2600); nada(2850, t, .1, .08, "sine", efek); }
  else if (n === "ledak") { desis(t, .5, .75, 420); nada(170, t, .42, .5, "sine", efek, 34); }
  else if (n === "luka") { nada(200, t, .34, .4, "sawtooth", efek, 55); desis(t, .2, .4, 900); }
  else if (n === "arsip") { nada(880, t, .12, .14, "sine", efek); nada(1318, t + .06, .16, .13, "sine", efek); }
  else if (n === "benar") [523, 659, 784, 1046].forEach((f, i) => nada(f, t + i * .07, .3, .2, "triangle", efek));
  else if (n === "salah") { nada(233, t, .3, .26, "square", efek, 175); nada(175, t + .18, .36, .24, "square", efek, 116); }
  else if (n === "kuasa") { nada(196, t, .7, .3, "sawtooth", efek, 900); desis(t, .6, .3, 1500); }
  else if (n === "pilih") nada(660, t, .07, .12, "triangle", efek);
  else if (n === "tamat") [392, 523, 659, 784, 1046, 1318].forEach((f, i) => nada(f, t + i * .13, .8, .24, "triangle", efek));
  else if (n === "awas") { nada(980, t, .14, .2, "square", efek); nada(980, t + .22, .14, .2, "square", efek); }
}
