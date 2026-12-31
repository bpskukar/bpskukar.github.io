import * as T from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { SENJATA, BOT, TOKOH, KENDARAAN, TAHAP, SOAL, ALUR, WARNA, CSSW } from "./isi.js";
import { LENGKUNG, TEKUK_GLSL, U, nyala, pendar, papanTulis, lambang, gambarLambang, buatKendaraan, buatBot, buatGalat, lembuswana, awak, pesut, bola, bulat, kotak, tabung, siap, mulus, licin, pipaT, gradasi, gabung, rakit, BAHAN, tSulur, tPudar } from "./model.js";
import { Dunia } from "./dunia.js";
import { PETA } from "./peta.js";
import * as Suara from "./suara.js";

const $ = (i) => document.getElementById(i), jepit = (v, a, b) => Math.max(a, Math.min(b, v)), acak = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const tenang = matchMedia("(prefers-reduced-motion: reduce)").matches, UJI = window.__UJI;
const KUNCI = "kukar2126";
let simpan = { tamat: false, tokoh: 0, kend: 0, santai: false, bisu: false };
try { simpan = { ...simpan, ...JSON.parse(localStorage.getItem(KUNCI) || "{}") }; } catch (e) {}
const catat = () => { try { localStorage.setItem(KUNCI, JSON.stringify(simpan)); } catch (e) {} };

/* ---------- mesin gambar ---------- */
const napas = () => new Promise((r) => (UJI ? r() : requestAnimationFrame(() => setTimeout(r, 0))));
await napas(); await Promise.race([Promise.all([document.fonts.load("700 40px 'Chakra Petch'"), document.fonts.load("600 20px 'Chakra Petch'")]), new Promise((r) => setTimeout(r, 1800))]).catch(() => {});
let gl;
try { gl = new T.WebGLRenderer({ canvas: $("kanvas"), antialias: true, powerPreference: "high-performance" }); } catch (e) { document.body.dataset.layar = "gagal"; $("muat").hidden = true; $("gagal").hidden = false; throw e; }
gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.08; gl.outputColorSpace = T.SRGBColorSpace;
const adegan = new T.Scene(), kam = new T.PerspectiveCamera(60, 1, .1, 900);
kam.layers.enable(1); const sentuh = matchMedia("(pointer: coarse)").matches; gl.shadowMap.type = T.PCFSoftShadowMap;
const susun = new EffectComposer(gl, new T.WebGLRenderTarget(256, 256, { type: T.HalfFloatType, samples: sentuh ? 2 : 4 })); susun.addPass(new RenderPass(adegan, kam));
const pendarP = new UnrealBloomPass(new T.Vector2(256, 256), .46, .62, .95); susun.addPass(pendarP);
/* sinar matahari menembus celah pohon, lalu kelir warna */
const kelir = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uSun: { value: new T.Vector2(.5, .5) }, uSinar: { value: 0 }, uWarna: { value: new T.Color(1, 1, 1) }, uAsp: { value: 1.7 }, uT: { value: 0 } }, vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader: `uniform sampler2D tDiffuse;uniform vec2 uSun;uniform float uSinar,uAsp,uT;uniform vec3 uWarna;varying vec2 vUv;
  float ac(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;float bt=ac(gl_FragCoord.xy+fract(uT)*61.);float ig=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    if(uSinar>.01){vec2 d=(uSun-vUv)/30.*.92,q=vUv+d*ig*.3;float w=1.;vec3 a=vec3(0.);for(int i=0;i<30;i++){vec3 t=texture2D(tDiffuse,q).rgb;float l=max(t.r,max(t.g,t.b));a+=min(t,vec3(3.))*smoothstep(.75,1.9,l)*w;w*=.962;q+=d;}c+=a*uSinar*.017*uWarna;}
    float l=dot(c,vec3(.2126,.7152,.0722));c=max(mix(vec3(l),c,1.16),0.);c=mix(c,c*vec3(.84,.97,1.14),smoothstep(.32,.0,l)*.6);c=mix(c,c*vec3(1.07,1.,.92),smoothstep(.3,1.3,l)*.6);c=pow(c,vec3(1.07))*1.07;
    vec2 e=(vUv-.5)*vec2(min(uAsp,1.35),1.);c*=1.-smoothstep(.4,1.05,length(e))*.52;c+=(bt-.5)*.006;gl_FragColor=vec4(max(c,0.),1.);}` }); susun.addPass(kelir); susun.addPass(new OutputPass());
let mutu = sentuh ? 1 : 3, lebarL = 0, tinggiL = 0;
function ukur() {
  lebarL = innerWidth; tinggiL = innerHeight; const pr = Math.min(devicePixelRatio || 1, [1, 1.25, 1.5, 1.75][mutu]) * (mutu === 0 ? .8 : 1);
  gl.setPixelRatio(pr); gl.setSize(lebarL, tinggiL, false); susun.setPixelRatio(pr); susun.setSize(lebarL, tinggiL); pendarP.setSize(lebarL * pr / 2, tinggiL * pr / 2);
  kam.aspect = lebarL / tinggiL; kam.updateProjectionMatrix(); dunia.setMutu(mutu); kelir.uniforms.uAsp.value = kam.aspect; uPt.set(lebarL * pr, tinggiL * pr).multiplyScalar([0, .4, .45, .6][mutu]); aturJudul();
}
const uPt = new T.Vector2(), vS = new T.Vector3();
addEventListener("resize", ukur);
const dunia = new Dunia(adegan, gl, sentuh);

/* ---------- keadaan ---------- */
const S = { layar: "muat", tahap: 0, skor: 0, arsip: 0, arsipT: 0, benar: 0, soalT: 0, pesutA: 0, pesutT: 0, t: 0, main: 0, hp: 100, hpM: 100, sj: 0, jedaT: 0, kuasaCd: 0, kuasaT: 0, kebal: 0, lambat: 0, guncang: 0, ie: 0, kenal: new Set(), bos: null, usai: 0, laju: 30, luka: 0, masuk: 0, nTembak: 0 };
const P = { g: null, x: 0, y: 3, vx: 0, vy: 0, tx: 0, ty: 3, miring: 0 };
let tokoh = TOKOH[simpan.tokoh] || TOKOH[0], kend = KENDARAAN[simpan.kend] || KENDARAAN[0];
if (kend.kunci && !simpan.tamat) kend = KENDARAAN[0];
const bot = [], tembak = [], peluru = [], barang = []; let gerbang = null;
const buang = (L, i) => { adegan.remove(L[i].g); L.splice(i, 1); };
function kosongkan() { for (const L of [bot, tembak, peluru, barang]) while (L.length) buang(L, 0); if (gerbang) { adegan.remove(gerbang.g); gerbang = null; } if (S.bos) { adegan.remove(S.bos.g); S.bos = null; } sasar.visible = false; }
function pasangKendaraan() { if (P.g) adegan.remove(P.g); P.g = buatKendaraan(kend.id, tokoh); P.g.traverse((o) => (o.frustumCulled = false)); adegan.add(P.g); }

/* ---------- jejak air, serpihan, gelombang kejut ---------- */
const jejak = (() => { const c = document.createElement("canvas"); c.width = 64; c.height = 256; const x = c.getContext("2d"); for (let y = 0; y < 256; y++) { const a = (1 - y / 256) ** 1.6, l = 5 + y * .1; for (const s of [-1, 1]) { const g = x.createLinearGradient(32 + s * l - 5, 0, 32 + s * l + 5, 0); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(.5, `rgba(255,255,255,${a * .8})`); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(32 + s * l - 5, y, 10, 1); } x.fillStyle = `rgba(255,255,255,${a * .16})`; x.fillRect(32 - l, y, l * 2, 1); }
  const g = new T.PlaneGeometry(8, 30, 1, 10); g.rotateX(-Math.PI / 2); const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: 0xbfe2ff, opacity: .6, fog: false })); m.frustumCulled = false; m.position.y = .08; m.layers.set(1); adegan.add(m); return m; })();
const alas = (() => { const m = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: tPudar(), color: 0xffa24a, transparent: true, opacity: .4, blending: T.AdditiveBlending, depthWrite: false, fog: false })); m.position.y = .1; m.frustumCulled = false; m.layers.set(1); adegan.add(m); return m; })();
function gerakAlas() { const h = jepit(1 - (P.g.position.y - 1) / 7, .12, 1), u = 7 + (1 - h) * 7; alas.position.x = P.g.position.x; alas.scale.set(u, 1, u * 1.5); alas.material.opacity = P.g.visible ? .3 * h : 0; alas.material.color.set(kend.id === "ces" ? 0xffa24a : kend.id === "gubang" ? 0x4fe0a0 : 0x5ccbff); }
const NS = 420, sp = Array.from({ length: NS }, () => ({ h: 0 })); let iSp = 0;
const spM = new T.InstancedMesh(new T.TetrahedronGeometry(.8), new T.MeshBasicMaterial({ transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false }), NS); spM.frustumCulled = false; for (let i = 0; i < NS; i++) spM.setColorAt(i, new T.Color(0)); adegan.add(spM);
function serpih(p, warna, n = 16, kuat = 14, uk = .3) { const c = new T.Color(warna).multiplyScalar(1.6); for (let i = 0; i < n; i++) { const s = sp[iSp], a = acak(6.28), b = acak(-1, 1), r = Math.sqrt(1 - b * b), v = kuat * acak(.35, 1); s.x = p.x; s.y = p.y; s.z = p.z; s.vx = Math.cos(a) * r * v; s.vy = Math.sin(a) * r * v + 2; s.vz = b * v; s.h = s.h0 = acak(.35, .85); s.u = uk * acak(.5, 1.3); spM.setColorAt(iSp, c); iSp = (iSp + 1) % NS; } spM.instanceColor.needsUpdate = true; }
const kejut = Array.from({ length: 8 }, () => { const m = new T.Mesh(new T.TorusGeometry(1, .06, 5, 28), new T.MeshBasicMaterial({ transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); m.visible = false; adegan.add(m); return { m, t: 0 }; }); let iK = 0;
const kilat = Array.from({ length: 26 }, (_, i) => { const asap = i > 11, s = new T.Sprite(new T.SpriteMaterial({ map: tPudar(), transparent: true, depthWrite: false, fog: false, blending: asap ? T.NormalBlending : T.AdditiveBlending })); s.visible = false; adegan.add(s); return { s, asap, t: 0 }; }); let iC = 0, iA = 0;
function cahaya(p, w, uk, l = .32) { const k = kilat[iC = (iC + 1) % 12]; k.s.position.copy(p); k.s.material.color.set(w).multiplyScalar(2.2); k.t = k.l = l; k.uk = uk; k.s.visible = true; }
function asap(p, uk) { const k = kilat[12 + (iA = (iA + 1) % 14)]; k.s.position.set(p.x + acak(-1, 1), p.y + acak(-.6, .8), p.z + acak(-.8, .8)); k.s.material.color.set(0x141c30); k.t = k.l = acak(.7, 1.15); k.uk = uk; k.s.visible = true; }
function gelombang(p, w, r = 5) { const k = kejut[iK = (iK + 1) % 8]; k.m.position.copy(p); k.m.material.color.set(w).multiplyScalar(1.8); k.t = 1; k.r = r; k.m.visible = true; }
function ledak(p, w, besar = 1) { serpih(p, w, 22 * besar, 17 * Math.sqrt(besar), .34); serpih(p, 0xfff0d0, 8 * besar, 9, .22); gelombang(p, w, 5 * besar); cahaya(p, 0xfff1d6, 7 * besar, .2); cahaya(p, w, 13 * besar, .42); for (let i = 0; i < 3 + besar; i++) asap(p, 3.4 * besar); Suara.bunyi("ledak"); S.guncang = Math.min(1, S.guncang + .22 * besar); }
const m4 = new T.Matrix4(), q0 = new T.Quaternion(), v3 = new T.Vector3(), s3 = new T.Vector3(), sum = new T.Vector3(1, 1, 0).normalize();
function gerakEfek(dt, v) {
  for (let i = 0; i < NS; i++) { const s = sp[i]; if (s.h > 0) { s.h -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += (s.vz + v * .5) * dt; s.vy -= 14 * dt; const u = Math.max(0, s.h / s.h0) * s.u; q0.setFromAxisAngle(sum, s.h * 9 + i); spM.setMatrixAt(i, m4.compose(v3.set(s.x, s.y, s.z), q0, s3.setScalar(u))); } else spM.setMatrixAt(i, m4.makeScale(0, 0, 0)); }
  spM.instanceMatrix.needsUpdate = true;
  for (const k of kilat) if (k.t > 0) { k.t -= dt; const u = Math.max(0, k.t / k.l); k.s.scale.setScalar(k.asap ? k.uk * (1.7 - u * .9) : k.uk * (.35 + (1 - u) * .65)); k.s.material.opacity = k.asap ? u * .5 : u * u; k.s.position.z += v * dt * .45; if (k.asap) k.s.position.y += dt * 1.6; if (k.t <= 0) k.s.visible = false; }
  for (const k of kejut) if (k.t > 0) { k.t -= dt * 2.4; k.m.scale.setScalar(.4 + (1 - k.t) * k.r); k.m.material.opacity = Math.max(0, k.t); if (k.t <= 0) k.m.visible = false; }
}

/* ---------- senjata ---------- */
const gT = {}; let tEkor;
function ekor(w, l, p) {                                       /* ekor cahaya di belakang tembakan */
  if (!tEkor) { const c = document.createElement("canvas"); c.width = 32; c.height = 128; const x = c.getContext("2d"), d = x.createImageData(32, 128); for (let j = 0; j < 128; j++) for (let i = 0; i < 32; i++) { const a = Math.max(0, 1 - Math.abs(i - 15.5) / 15.5) ** 2 * (1 - j / 127) ** 1.5; d.data.set([255, 255, 255, a * 255], (j * 32 + i) * 4); } x.putImageData(d, 0, 0); tEkor = new T.CanvasTexture(c); }
  const k = "e" + w + "|" + l + "|" + p; if (!gT[k]) { const A = new T.PlaneGeometry(l, p).rotateX(-Math.PI / 2).translate(0, 0, p / 2), B = A.clone().rotateZ(Math.PI / 2), g = new T.BufferGeometry(); for (const n of ["position", "uv"]) { const a = A.toNonIndexed().attributes[n], b = B.toNonIndexed().attributes[n], o = new Float32Array(a.array.length * 2); o.set(a.array); o.set(b.array, a.array.length); g.setAttribute(n, new T.BufferAttribute(o, a.itemSize)); } gT[k] = [g, new T.MeshBasicMaterial({ map: tEkor, color: new T.Color(w).multiplyScalar(1.7), transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false })]; } return new T.Mesh(...gT[k]);
}
function buatTembak(id) {
  const w = WARNA[id], g = new T.Group();
  if (id === "rotan") {
    if (!gT.r) { const P = [], C = [], n = 22, c = new T.Color(w).multiplyScalar(2), z = new T.Color(1.9, 1.6, 1.3); const v = (a, r, k) => { P.push(Math.sin(a) * r, 0, -Math.cos(a) * r + 1.1); const f = k === 0 ? new T.Color(0, 0, 0) : k === 1 ? c : z; C.push(f.r, f.g, f.b); }; for (let i = 0; i < n; i++) { const a = -1.25 + 2.5 * i / n, b = a + 2.5 / n, l = (t) => .55 * Math.cos(t * 1.2); for (const [r0, r1, k0, k1] of [[(t) => 1.75 - l(t) * 1.6, () => 1.75, 0, 1], [() => 1.75, (t) => 1.75 + l(t) * .3, 2, 1]]) { v(a, r0(a), k0); v(a, r1(a), k1); v(b, r1(b), k1); v(a, r0(a), k0); v(b, r1(b), k1); v(b, r0(b), k0); } } gT.r = new T.BufferGeometry(); gT.r.setAttribute("position", new T.Float32BufferAttribute(P, 3)); gT.r.setAttribute("color", new T.Float32BufferAttribute(C, 3)); gT.rb = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }); }
    const a = new T.Mesh(gT.r, gT.rb), b = new T.Mesh(gT.r, gT.rb); a.rotation.z = .35; b.rotation.z = -.5; b.scale.setScalar(.72); g.add(a, b, pendar(w, 3.6, .5));
  } else if (id === "gasing") { const a = new T.Group(); a.add(...rakit("t-gasing", (r) => { r(BAHAN.logam, mulus(new T.LatheGeometry([[.02, -.75], [.1, -.55], [.5, -.05], [.62, .14], [.5, .3], [.16, .36], [.09, .72], [.02, .76]].map((v) => new T.Vector2(...v)), 18), 0x9fffd6)); r(nyala(w, 2), mulus(new T.TorusGeometry(.62, .06, 6, 24), 0xffffff, [0, .13, 0], [Math.PI / 2, 0, 0]), mulus(kotak(.5, .05, .1), 0xffffff, [.42, .3, 0]), mulus(kotak(.5, .05, .1), 0xffffff, [-.42, .3, 0])); })); const c = new T.Mesh(gT.c || (gT.c = new T.TorusGeometry(1.05, .035, 4, 26)), nyala(w, 1.6)); c.rotation.x = Math.PI / 2; g.add(a, c, pendar(w, 3.4, .5), ekor(w, 1.1, 3.4)); g.userData.putar = [a, 26]; a.rotation.z = .22; }
  else if (id === "logo") { const a = new T.Group(); a.add(...rakit("t-logo", (r) => { r(BAHAN.logam, mulus(tabung(.66, .66, .2, 6), 0xffd060), mulus(new T.TorusGeometry(.62, .09, 8, 6), 0xffb82e, [0, 0, 0], [Math.PI / 2, 0, 0])); r(nyala(w, 2), mulus(tabung(.3, .3, .24, 6), 0xffffff)); })); g.add(a, pendar(w, 3, .55), ekor(w, 1, 4)); g.userData.putar = [a, 16]; }
  else { g.add(...rakit("t-sumpit", (r) => { r(nyala(w, 2.3), mulus(tabung(.05, .05, 2.2, 6), 0xffffff, [0, 0, 0], [Math.PI / 2, 0, 0]), mulus(new T.ConeGeometry(.16, .7, 6), 0xffffff, [0, 0, -1.35], [-Math.PI / 2, 0, 0])); for (let i = 0; i < 3; i++) r(nyala(w, 1.5), mulus(licin([[-.3, .02, .05], [.1, .03, .34], [.3, .02, .1]], 6, 2), 0xffffff, [Math.cos(i * 2.09) * .14, Math.sin(i * 2.09) * .14, 1], [0, 0, i * 2.09 - Math.PI / 2])); }), pendar(w, 2, .55), ekor(w, .7, 6.5)); }
  return g;
}
/* pita cahaya mesin */
const NP = 26, pita = [0, 1].map(() => { const g = new T.BufferGeometry(), n = NP * 2; g.setAttribute("position", new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("color", new T.BufferAttribute(new Float32Array(n * 3), 3)); const I = []; for (let i = 0; i < NP - 1; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(I); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false })); m.frustumCulled = false; adegan.add(m); return { m, g, h: [] }; }), pw = new T.Color();
function gerakPita(dt, v) { P.g.updateMatrixWorld(); const E = P.g.userData.ekor; pita.forEach((p, k) => { const e = E[k]; p.m.visible = !!e && P.g.visible && v > 0; if (!e) return; v3.set(e[0], e[1], e[2]); P.g.localToWorld(v3); for (const o of p.h) o.z += v * dt * .62; if (!p.h.length || p.h[0].z - v3.z > .42) p.h.unshift(v3.clone()); else p.h[0].copy(v3); p.h.length = Math.min(p.h.length, NP); const a = p.g.attributes.position, c = p.g.attributes.color; pw.set(e[3]); for (let i = 0; i < NP; i++) { const o = p.h[Math.min(i, p.h.length - 1)], u = 1 - i / (NP - 1), l = .1 * u + .012, t = u * u * (S.kuasaT > 0 ? 1.3 : .55); a.setXYZ(i * 2, o.x - l, o.y, o.z); a.setXYZ(i * 2 + 1, o.x + l, o.y, o.z); for (const q of [0, 1]) c.setXYZ(i * 2 + q, pw.r * t, pw.g * t, pw.b * t); } a.needsUpdate = c.needsUpdate = true; }); }
const LAJU = { rotan: 88, gasing: 74, logo: 96, sumpit: 135 };
function bidik() {
  const k = Math.tan((tokoh.id === "penyumpit" ? 25 : 17) * Math.PI / 180), id = SENJATA[S.sj].id; let b = null, n = 9;
  const uji = (o, x, y, z, cocok, tamb = 0) => { const d = -z; if (d < 6 || d > 125) return; const r = Math.hypot(x - P.x, (y - P.y) * .8) / d; if (r > k + .05) return; const s = r + (cocok ? 0 : .22) + d * .0008 + tamb; if (s < n) { n = s; b = o; } };
  bot.forEach((o) => uji(o, o.g.position.x, o.g.position.y, o.g.position.z, BOT[o.j].lemah === id));
  barang.forEach((o) => { if (o.j === "jaring") uji(o, o.g.position.x, o.g.position.y, o.g.position.z, true, -.1); });
  if (S.bos && S.bos.siap && S.bos.hp > 0) uji(S.bos, S.bos.g.position.x, S.bos.g.position.y, S.bos.g.position.z, true);
  return b;
}
const sasar = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); x.strokeStyle = "#fff"; x.lineWidth = 7; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(64, 64, 54, i * Math.PI / 2 + .32, i * Math.PI / 2 + 1.25); x.stroke(); } const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthTest: false, depthWrite: false, fog: false })); s.visible = false; s.renderOrder = 6; adegan.add(s); return s; })();
function tandai() { const o = S.usai ? null : bidik(); sasar.visible = !!o; if (!o) return; sasar.position.copy(o.g.position); sasar.scale.setScalar((o === S.bos ? 15 : o.j === "jaring" ? 5 : 6) * (1 + Math.sin(S.t * 6) * .05)); sasar.material.rotation = S.t; sasar.material.color.set(WARNA[SENJATA[S.sj].id]); }
function menembak() {
  const s = SENJATA[S.sj], o = bidik(); if (!o) return; S.jedaT = s.jeda; S.nTembak++;
  const g = buatTembak(s.id); g.position.set(P.x + (S.nTembak % 2 ? .7 : -.7), P.y + .7, -3.6); adegan.add(g); tembak.push({ g, id: s.id, o, u: 1.9, v: LAJU[s.id], tembus: s.id === "gasing" ? 2 : 1, sdh: new Set() }); Suara.bunyi(s.id);
}
function sorot(i) { const c = $("tas").children[i].classList; c.remove("perlu"); void $("tas").offsetWidth; c.add("perlu"); }
function pilihSenjata(i) { if (S.sj === i && $("tas").children[i]?.getAttribute("aria-pressed") === "true") return; S.sj = i; S.jedaT = Math.min(S.jedaT, .12); [...$("tas").children].forEach((b, k) => { b.setAttribute("aria-pressed", k === i); if (k === i) b.classList.remove("perlu"); }); Suara.bunyi("pilih"); }

/* ---------- musuh ---------- */
function lahirBot(j, x, y, dekat) {
  const g = buatBot(j); g.position.set(x, y, dekat || -165); const l = lambang(BOT[j].lemah, 1.75); l.position.y = 2.35; g.add(l); g.traverse((c) => (c.frustumCulled = false)); adegan.add(g);
  bot.push({ g, j, hp: BOT[j].hp, hpM: BOT[j].hp, x, y, zt: -25 - acak(11), f: acak(6.28), a: acak(2, 4.5), t: 0, tb: acak(1.6, 3), umur: 0, ganda: j === "kembar" ? 6.5 : 0, r: 1.9, terjang: j === "pencilan" ? acak(3, 4.5) : 0 }); bot[bot.length - 1].r = 2.6;
}
function perkenalkan(j) { if (S.kenal.has(j)) return; S.kenal.add(j); S.lambat = 2.6; const i = SENJATA.findIndex((s) => s.id === BOT[j].lemah); kabar(`<b>${BOT[j].nama}.</b> ${esc(BOT[j].info)}`, BOT[j].lemah, 5.5, j); if (S.sj !== i) sorot(i); Suara.bunyi("awas"); }
function peluruBaru(p, vx, vy, vz, w = 0xff4b3a, r = .5) { if (peluru.length > 70) return; const g = new T.Group(); gT.p = gT.p || bola(.42, 1); g.add(new T.Mesh(gT.p, nyala(w, 2.2)), pendar(w, 2.8, .6)); g.position.copy(p); adegan.add(g); peluru.push({ g, vx, vy, vz, r }); }
function tembakPemain(p, laju, geser = 0) { const d = Math.max(1, -p.z), t = d / laju; peluruBaru(p, (P.x + P.vx * t * .25 + geser - p.x) / t, (P.y + .4 - p.y) / t, laju); }
function gerakBot(dt) {
  for (let i = bot.length - 1; i >= 0; i--) {
    const b = bot[i], g = b.g, p = g.position; b.t += dt; b.umur += dt; g.userData.gerak.forEach((f) => f(b.t + b.f)); if (b.kaget > 0) b.kaget -= dt;
    if (b.serang > 0) { b.serang -= dt; if (b.serang > 1.1) { p.x += Math.sin(b.t * 40) * dt * 8; } else { p.z += dt * 62; p.x += (b.sx - p.x) * Math.min(1, dt * 3.2); p.y += (b.sy - p.y) * Math.min(1, dt * 3.2); } if (p.z > 12) { p.z = -150; b.serang = 0; b.terjang = acak(4, 6); } }
    else { const pergi = b.umur > 17; if (pergi) p.z += dt * 46; else p.z += (b.zt - p.z) * Math.min(1, dt * 1.7); const L = dunia.lebar - 4, tx = jepit(b.x + Math.sin(b.t * .8 + b.f) * b.a, -L, L); p.x += (tx - p.x) * Math.min(1, dt * 2.4); p.y += (Math.max(1.6, b.y + Math.sin(b.t * 1.3 + b.f) * 1.1) - p.y) * Math.min(1, dt * 3); g.rotation.z = Math.sin(b.t * 1.7 + b.f) * .14; if (p.z > 14) { buang(bot, i); continue; } }
    g.scale.setScalar(b.kaget > 0 ? 1.62 : 1.4);
    if (p.z > -78 && !b.kenal) { b.kenal = 1; perkenalkan(b.j); }
    if (b.umur > 2.2 && b.umur < 17 && p.z > -80 && p.z < -12 && !(b.serang > 0)) {
      if (b.terjang) { b.terjang -= dt; if (b.terjang <= 0) { b.serang = 1.7; b.sx = P.x; b.sy = P.y; b.terjang = 6; } }
      else { b.tb -= dt; if (b.tb <= 0) { b.tb = acak(2.3, 3.6) * (S.santai ? 1.6 : 1); if (b.j === "hoaks") { tembakPemain(p, 33); } else if (b.j === "kembar") { tembakPemain(p, 30, -1.6); tembakPemain(p, 30, 1.6); } else tembakPemain(p, 38); } }
      if (b.ganda) { b.ganda -= dt; if (b.ganda <= 0 && bot.filter((o) => o.j === "kembar").length < 5) { b.ganda = 0; lahirBot("kembar", jepit(-b.x + acak(-2, 2), -12, 12), b.y + 1, p.z); const n = bot[bot.length - 1]; n.ganda = 0; n.kenal = 1; gelombang(p, WARNA.gasing, 4); if (!S.kenal.has("ganda")) { S.kenal.add("ganda"); kabar("Bot Kembar menggandakan dirinya. Segera pakai Gasing Saring.", "gasing", 3.5); } } }
    }
    if (Math.abs(p.z) < 2.4 && Math.hypot(p.x - P.x, p.y - P.y) < 2.5) { if (S.kuasaT > 0 && tokoh.id === "juragan") { kalahkan(i); continue; } terluka(16); b.umur = 99; }
  }
}
function kalahkan(i) { const b = bot[i], w = WARNA[BOT[b.j].lemah]; ledak(b.g.position, w, 1.1); S.skor += 100; for (let k = 0; k < 2; k++) arsipBaru(b.g.position.x + acak(-1.5, 1.5), b.g.position.y + acak(-.8, .8), b.g.position.z, true); buang(bot, i); }

/* ---------- tembakan & tabrakan ---------- */
let hintT = 0;
function pantul(t, w, p) { Suara.bunyi("mantul"); serpih(p, 0xe8f2ff, 7, 12, .18); t.lepas = 1; t.o = null; t.dir = new T.Vector3(acak(-1, 1), acak(.6, 1.2), .35).normalize(); t.u = .55; if (hintT <= 0) { hintT = 3.2; const s = SENJATA.find((x) => x.id === w), i = SENJATA.indexOf(s); kabar(`Tembakan memantul. Coba <b>${s.nama}</b> (${i + 1}).`, w, 2.8); sorot(i); } }
function gerakTembak(dt) {
  hintT -= dt; const semua = S.kuasaT > 0 && tokoh.id === "penyumpit";
  for (let i = tembak.length - 1; i >= 0; i--) {
    const t = tembak[i], p = t.g.position; t.u -= dt; if (t.g.userData.putar) t.g.userData.putar[0].rotation.y += dt * t.g.userData.putar[1];
    if (t.o && t.o.g.parent) { t.dir = (t.dir || new T.Vector3()).copy(t.o.g.position).sub(p); if (t.dir.z > -1 && !t.lepas) t.o = null; t.dir.normalize(); } else if (!t.dir) t.dir = new T.Vector3(0, 0, -1);
    p.addScaledVector(t.dir, t.v * dt); if (t.id !== "gasing") t.g.lookAt(p.x - t.dir.x, p.y - t.dir.y, p.z - t.dir.z); if (t.id === "logo") t.g.rotation.x += Math.PI / 2;
    if (t.u <= 0 || p.z < -150 || p.y < -1) { buang(tembak, i); continue; } if (t.lepas) continue;
    if (t.id === "rotan") for (let k = peluru.length - 1; k >= 0; k--) if (peluru[k].g.position.distanceTo(p) < 3) { serpih(peluru[k].g.position, WARNA.rotan, 6, 8, .18); buang(peluru, k); S.skor += 5; }
    let hilang = false; const jauh = t.v * dt + .6;
    for (let k = bot.length - 1; k >= 0 && !hilang; k--) { const b = bot[k], q = b.g.position; if (t.sdh.has(b) || Math.abs(q.z - p.z) > b.r + jauh * .5 || Math.hypot(q.x - p.x, q.y - p.y) > b.r + .4) continue; t.sdh.add(b); const w = BOT[b.j].lemah;
      if (w === t.id || semua) { b.hp--; b.kaget = .1; Suara.bunyi("kena"); serpih(p, WARNA[t.id], 7, 9, .22); if (b.hp <= 0) kalahkan(k); if (--t.tembus <= 0) hilang = true; else t.o = bot.find((o) => !t.sdh.has(o) && o.j === "kembar") || null; } else { pantul(t, w, p); break; } }
    if (!hilang && !t.lepas) for (const o of barang) if (o.j === "jaring" && o.g.position.distanceTo(p) < 2.6 + jauh * .3) { o.hp--; Suara.bunyi("kena"); serpih(p, 0xff6b57, 8, 9, .22); if (o.hp <= 0) { o.mati = 1; ledak(o.g.position, 0xff6b57, .7); } hilang = true; break; }
    const B = S.bos; if (!hilang && !t.lepas && B && B.siap && B.hp > 0 && Math.abs(B.g.position.z - p.z) < 3 + jauh * .5 && Math.hypot(B.g.position.x - p.x, B.g.position.y - p.y) < 7) { const w = B.urut[B.fase]; if (!w || w === t.id || semua) { kenaBos(p, t.id); hilang = true; } else pantul(t, w, p); }
    if (hilang) buang(tembak, i);
  }
  for (let i = peluru.length - 1; i >= 0; i--) { const o = peluru[i], p = o.g.position; p.x += o.vx * dt; p.y += o.vy * dt; p.z += o.vz * dt; if (p.z > 12 || p.y < -2) { buang(peluru, i); continue; } if (Math.abs(p.z) < 1.6 + o.vz * dt * .5 && Math.hypot(p.x - P.x, (p.y - P.y - .3) * 1.1) < 1.25 + o.r) { terluka(9); serpih(p, 0xff4b3a, 10, 9, .25); buang(peluru, i); } }
}
function terluka(n) {
  if (S.kebal > 0 || S.layar !== "main" || S.usai) return; S.hp -= n * (S.santai ? .45 : 1); S.kebal = .7; S.luka = 1; S.guncang = Math.min(1, S.guncang + .45); Suara.bunyi("luka"); tampilHp();
  if (S.hp <= 0) { S.hp = 0; ledak(P.g.position, 0xffa24a, 1.6); P.g.visible = false; S.usai = 1; setTimeout(() => { if (S.layar !== "main") return; $("kalahT").textContent = "Arsip " + TAHAP[S.tahap].judul + " belum pulih. Kamu bisa mengulang dari awal tahap ini, dengan perisai penuh."; buka("kalah"); }, UJI ? 0 : 1100); }
}
function sembuh(n) { S.hp = Math.min(S.hpM, S.hp + n); tampilHp(); }

/* ---------- barang di sungai ---------- */
let gJar;
function arsipBaru(x, y, z, magnet) { const g = new T.Group(), m = new T.Group(); m.add(...rakit("arsip", (r) => { r(BAHAN.logam, siap(new T.OctahedronGeometry(.56), 0xffc24d, [0, 0, 0], [0, 0, 0], [1, 1.5, 1])); r(nyala(0xffa62e, .9, .55), siap(new T.OctahedronGeometry(.62), 0xffffff, [0, 0, 0], [0, 0, 0], [1, 1.5, 1])); r(nyala(0xffd27a, 2.1), siap(new T.OctahedronGeometry(.34), 0xffffff, [0, 0, 0], [0, .78, 0], [1.15, 1.9, 1.15]), mulus(new T.TorusGeometry(.72, .025, 5, 26), 0xffffff, [0, 0, 0], [Math.PI / 2 + .3, 0, 0])); })); g.add(m, pendar(0xffbe5c, 3, .42)); g.position.set(x, y, z); adegan.add(g); barang.push({ g, j: "arsip", m, magnet, f: acak(6) }); S.arsipT++; }
function jalankan(j, d) {
  const L = dunia.lebar - 5;
  if (j === "arsip") for (let i = 0; i < d.n; i++) arsipBaru(jepit(d.x + Math.sin(i * .7) * 2.6, -L, L), 2.2 + Math.sin(i * .5) * 1.4 + 1, -170 - i * 6);
  else if (j === "bot") for (let i = 0; i < d.n; i++) lahirBot(d.j, d.n === 1 ? 0 : jepit((i / (d.n - 1) - .5) * 17, -L, L), 3.6 + (i % 2) * 2.4);
  else if (j === "pulih") { const g = new T.Group(); g.add(...rakit("pulih", (r) => { r(BAHAN.lak, mulus(licin([[-.78, .3, .3, 0, .4], [-.7, .5, .5, 0, .4], [.7, .5, .5, 0, .4], [.78, .3, .3, 0, .4]], 18, 1), 0xf0fff8, [0, 0, 0], [0, Math.PI / 2, 0]), mulus(licin([[-.78, .3, .3, 0, .4], [-.7, .5, .5, 0, .4], [.7, .5, .5, 0, .4], [.78, .3, .3, 0, .4]], 18, 1), 0xf0fff8, [0, 0, 0], [Math.PI / 2, 0, 0])); r(nyala(0x4fe0a0, 1.8), mulus(new T.TorusGeometry(1.4, .06, 6, 40), 0xffffff), mulus(new T.TorusGeometry(1.65, .02, 5, 40), 0xffffff, [0, 0, 0], [Math.PI / 2, 0, 0])); }), pendar(0x4fe0a0, 6, .45)); g.position.set(acak(-5, 5), 3, -170); adegan.add(g); barang.push({ g, j }); }
  else if (j === "batang") { for (let i = 0; i < d.n; i++) { const g = new T.Group(); g.add(...rakit("batang", (r) => { r(BAHAN.kusam, gradasi(mulus(pipaT([[-5.5, 0, 0], [-2, .12, .1], [2, -.05, -.1], [5.5, .05, 0]], .95, .78, 18, 14), 0x7a5a40), .5, 1.2), mulus(new T.CircleGeometry(.95, 18), 0xc79a68, [-5.5, 0, 0], [0, -Math.PI / 2, 0]), mulus(new T.CircleGeometry(.78, 18), 0xc79a68, [5.5, .05, 0], [0, Math.PI / 2, 0]), mulus(pipaT([[2, .6, .2], [2.4, 1.4, .5], [2.3, 2.3, .9]], .3, .1, 8, 8), 0x6b4d36), mulus(pipaT([[-3, .6, 0], [-3.3, 1.3, -.3], [-3.8, 1.9, -.3]], .26, .08, 8, 8), 0x6b4d36)); for (const x of [-4.4, 4.3]) r(nyala(0xffb04a, 1.6), mulus(new T.TorusGeometry(.98, .07, 6, 24), 0xffffff, [x, 0, 0], [0, Math.PI / 2, 0])); })); const p = pendar(0xffb04a, 6, .35); p.position.y = 1; g.add(p); g.position.set((i % 2 ? 1 : -1) * acak(2, L - 3), .3, -170 - i * 24); g.rotation.y = acak(-.35, .35); adegan.add(g); barang.push({ g, j }); } if (!S.kenal.has("batang")) { S.kenal.add("batang"); kabar("Ada batang kayu hanyut. Naik atau menghindar.", null, 3.2); } }
  else if (j === "pesut") { for (let i = 0; i < d.n; i++) { const g = new T.Group(), m = pesut(); g.add(m); const x = (i - (d.n - 1) / 2) * 6 + acak(-1, 1); g.position.set(x, 0, -95 - i * 7); adegan.add(g); const o = { g, m, j, x, f: acak(6), u: 0 }; barang.push(o); S.pesutT++; if (!gJar) gJar = gabung([siap(new T.TorusGeometry(1.5, .1, 4, 6), 0xffffff), siap(new T.TorusGeometry(.8, .06, 4, 6), 0xffffff), ...[0, 1, 2].map((k) => siap(kotak(3, .07, .07), 0xffffff, [0, 0, 0], [0, 0, k * Math.PI / 3]))]); const h = new T.Group(); h.add(new T.Mesh(gJar, nyala(0xff6b57, 1.8)), pendar(0xff6b57, 4.5, .4)); h.position.set(x + acak(-4, 4), 7, -175 - i * 16); adegan.add(h); barang.push({ g: h, j: "jaring", hp: 2, u: o }); o.jaring = barang[barang.length - 1]; } if (!S.kenal.has("pesut")) { S.kenal.add("pesut"); S.lambat = 2; kabar("<b>Pesut Mahakam.</b> Tembak jaring merah sebelum mengenai mereka. Semua senjata bisa.", null, 5); } }
  else if (j === "gerbang") bukaGerbang(d);
  else if (j === "selesai") S.tutup = 1.6;
  else if (j === "bos") mulaiBos();
}
function gerakBarang(dt, v) {
  for (let i = barang.length - 1; i >= 0; i--) {
    const o = barang[i], p = o.g.position; let h = false;
    if (o.j === "arsip") { o.m.rotation.y += dt * 3; const d = Math.hypot(p.x - P.x, p.y - P.y, p.z); p.z += v * dt * (o.magnet ? 1.25 : 1); if (d < 11 || (o.magnet && p.z > -26)) { const k = Math.min(1, dt * 7); p.x += (P.x - p.x) * k; p.y += (P.y - p.y) * k; } if (d < 2.6 || (Math.abs(p.z) < 1.6 && Math.hypot(p.x - P.x, p.y - P.y) < 2.6)) { S.arsip++; S.skor += 10; $("nArsip").textContent = S.arsip; Suara.bunyi("arsip"); serpih(p, 0xffbe5c, 5, 6, .16); h = true; } }
    else if (o.j === "pulih") { p.z += v * dt; o.g.rotation.y += dt * 2; if (Math.abs(p.z) < 2.4 && Math.hypot(p.x - P.x, p.y - P.y) < 3) { sembuh(35); Suara.bunyi("benar"); gelombang(p, 0x4fe0a0, 5); kabar("Perisai pulih.", null, 1.8); h = true; } }
    else if (o.j === "batang") { p.z += v * dt; p.y = .3 + Math.sin(S.t * 1.6 + p.x) * .18; if (Math.abs(p.z) < 1.6 && Math.abs(p.x - P.x) < 6 && P.y < 2.7) { if (S.kuasaT > 0 && tokoh.id === "juragan") { ledak(p, 0xffb04a, .8); h = true; } else terluka(14); } }
    else if (o.j === "pesut") { o.u += dt; const s = o.u * 2.2 + o.f; p.z += (o.pergi ? v * .9 : (-34 - (o.f % 3) * 5 - p.z) * Math.min(1, .5 * dt) / Math.max(dt, .001)) * dt; p.y = Math.sin(s) * 1.7 - .35; o.m.rotation.x = Math.cos(s) * -.6; p.x = o.x + Math.sin(o.u * .5 + o.f) * 1.4; const atas = p.y > -.1; if (atas !== o.atas && p.z > -90) { o.atas = atas; serpih(v3.set(p.x, .2, p.z).clone(), 0xcfe8ff, 6, 6, .16); } if (!o.pergi && (o.jaring.mati || !o.jaring.g.parent)) { o.pergi = 1; if (!o.kena) { S.pesutA++; S.skor += 60; gelombang(v3.set(p.x, .4, p.z).clone(), 0x5ccbff, 5); Suara.bunyi("arsip"); } } }
    else if (o.j === "jaring") { const q = o.u.g.position; o.g.rotation.z += dt * 1.5; const d = Math.max(.1, p.distanceTo(q)); const w = Math.min(1, 30 * (S.santai ? .7 : 1) * dt / d); p.x += (q.x - p.x) * w; p.y += (Math.max(.6, q.y) - p.y) * w; p.z += (q.z - p.z) * w; if (d < 1.8 && !o.mati) { o.mati = 1; o.u.kena = 1; Suara.bunyi("salah"); kabar("Seekor pesut terjaring dan menyelam pergi. Utamakan jaringnya.", null, 2.6); } if (o.mati) h = true; }
    if (h || p.z > 16) buang(barang, i);
  }
}

/* ---------- gerbang data ---------- */
function bukaGerbang(n) {
  const q = SOAL[S.tahap][n], kiri = Math.random() < .5, g = new T.Group(), sisi = 7.2, tek = tSulur(); S.soalT++;
  const teks = kiri ? [q.j[0], q.j[1]] : [q.j[1], q.j[0]];
  [-1, 1].forEach((s, i) => { const r = new T.Group(), b = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { uT: U.uT, uLengkung: LENGKUNG, uW: { value: new T.Color(0x5ccbff) }, uK: { value: .5 } }, vertexShader: `uniform vec2 uLengkung;varying vec2 vUv;void main(){vUv=uv;vec4 mvPosition=modelViewMatrix*vec4(position,1.);${TEKUK_GLSL}gl_Position=projectionMatrix*mvPosition;}`,
      fragmentShader: `uniform float uT,uK;uniform vec3 uW;varying vec2 vUv;void main(){vec2 p=vUv*2.-1.;float r=length(p),a=atan(p.y,p.x);float s=.5+.5*sin(a*4.+r*8.-uT*4.+sin(r*5.+uT)*1.5);float s2=.5+.5*sin(a*-3.+r*15.-uT*6.);float t=smoothstep(.6,1.,max(abs(p.x),abs(p.y)));vec3 c=uW*(.07+.34*s*s*smoothstep(1.25,.15,r)+.12*s2*smoothstep(1.,.3,r)+t*t*.8);c*=mix(vec3(.45,.8,1.),vec3(1.),s*s*.6);gl_FragColor=vec4(c*uK*1.6,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` }); b.onBeforeCompile = () => {};
    r.add(...rakit("gerbang", (o) => { for (const x of [-5.6, 5.6]) { o(BAHAN.lak, mulus(licin([[-6, 1.5, 1.5, 0, .5], [-5.2, 1.1, 1.1, 0, .5], [0, .9, .9, 0, .5], [5, 1, 1, 0, .5], [5.8, 1.4, 1.4, 0, .5]], 20, 4), 0x17335c, [x, 0, 0], [-Math.PI / 2, 0, 0])); for (const y of [-4.4, -2.2, 0, 2.2, 4.4]) o(BAHAN.logam, mulus(new T.TorusGeometry(.6, .1, 8, 22), 0xf2b544, [x, y, 0], [Math.PI / 2, 0, 0])); o(BAHAN.logam, mulus(pipaT([[x, 5.6, 0], [x * 1.12, 6.8, 0], [x * 1.3, 7.9, 0], [x * 1.18, 9.2, 0]], .42, .06, 14, 10), 0xf2b544)); o(nyala(0x7fd8ff, 1.7), mulus(kotak(.09, 10, .09), 0xffffff, [x * .905, 0, .1])); } o(BAHAN.lak, mulus(licin([[-6, .8, .9, -.1], [-3, .9, 1.1, .25], [0, 1, 1.5, .6], [3, .9, 1.1, .25], [6, .8, .9, -.1]], 18, 5), 0x17335c, [0, 5.7, 0], [0, Math.PI / 2, 0])); o(BAHAN.logam, mulus(bulat(.42, 16), 0xf2b544, [0, 6.6, .3])); }));
    const isi = new T.Mesh(gT.gi || (gT.gi = new T.PlaneGeometry(10.4, 10.8)), b); r.add(isi); const h = new T.Mesh(new T.PlaneGeometry(9.4, 1.15), new T.MeshBasicMaterial({ map: tek, color: new T.Color(1.3, 1.1, .8), transparent: true, depthWrite: false, fog: false })); h.position.set(0, 6.05, .85); r.add(h); const t = papanTulis(teks[i], 2.5, { uk: 72, warna: "#ffffff", latar: "rgba(6,28,58,.92)", tepi: "#5ccbff" }); const lb = Math.min(1, 11 / t.scale.x); t.scale.multiplyScalar(lb); t.position.set(0, 9.6, 0); r.add(t); r.position.set(s * sisi, 4.8, 0); r.userData = { b }; g.add(r); });
  g.position.z = -215; g.traverse((c) => (c.frustumCulled = false)); adegan.add(g); gerbang = { g, q, benar: kiri ? -1 : 1, t: 0 };
  $("soalT").textContent = q.t; $("soalKi").textContent = teks[0]; $("soalKa").textContent = teks[1]; $("soalKi").className = kiri ? "ya" : "bukan"; $("soalKa").className = kiri ? "bukan" : "ya"; delete $("soal").dataset.h; $("soal").hidden = false; Suara.bunyi("awas");
}
function gerakGerbang(dt, v) {
  if (!gerbang) return; const g = gerbang, z = (g.g.position.z += v * dt), sisi = P.x < 0 ? -1 : 1; g.t += dt;
  g.g.children.forEach((r, i) => { const s = i ? 1 : -1; const u = r.userData.b.uniforms, ku = g.usai ? (s === g.benar ? 1.5 : .35) : s === sisi ? 1.05 : .4; u.uK.value += (ku - u.uK.value) * Math.min(1, dt * 9); if (g.usai) u.uW.value.set(s === g.benar ? 0x4fe0a0 : 0xff6b57); });
  if (!g.usai) { $("soalKi").classList.toggle("di", sisi < 0); $("soalKa").classList.toggle("di", sisi > 0); }
  if (z > -1 && !g.usai) { g.usai = 1; $("soalKi").classList.remove("di"); $("soalKa").classList.remove("di"); const ok = sisi === g.benar, p = new T.Vector3(P.x, P.y, -4); $("soal").dataset.h = ok ? "benar" : "salah"; $("soalT").textContent = (ok ? "Benar. " : "Belum tepat. ") + g.q.k; if (ok) { S.benar++; S.skor += 250; sembuh(10); Suara.bunyi("benar"); gelombang(p, 0x4fe0a0, 9); serpih(p, 0x4fe0a0, 26, 16, .3); } else { Suara.bunyi("salah"); terluka(8); gelombang(p, 0xff6b57, 9); } g.t = 0; }
  if (g.usai && g.t > 5) $("soal").hidden = true; if (z > 20 && g.g.parent) adegan.remove(g.g); if (g.usai && g.t > 5) gerbang = null;
}

/* ---------- bos ---------- */
function mulaiBos() {
  const g = buatGalat(); g.position.set(0, 13, -230); g.traverse((c) => (c.frustumCulled = false)); adegan.add(g); const u = ["rotan", "gasing", "logo", "sumpit"].sort(() => Math.random() - .5);
  S.bos = { g, fase: 0, urut: u, hpF: 9, hp: 1, h: 9, t: 0, ser: 3.5, siap: false, pola: 0 }; dunia.galat = true; Suara.suasana(126, 1); Suara.bunyi("awas"); spanduk("GALAT", "Pusat virus yang mengacak arsip Kukar", 3.4); $("bosB").hidden = false; tampilBos();
}
function tampilBos() { const b = S.bos; if (!b) return; [...$("bosF").children].forEach((c) => c.remove()); b.urut.forEach((id, i) => { const c = ikon(id, 60); c.className = i === b.fase ? "kini" : i < b.fase ? "usai" : ""; $("bosF").append(c); }); $("bosI").style.transform = `scaleX(${Math.max(0, b.h / (b.urut[b.fase] ? b.hpF : 14))})`; }
function kenaBos(p, id) {
  const b = S.bos; b.h--; b.kaget = .1; Suara.bunyi("kena"); serpih(p, WARNA[id], 8, 11, .25); S.skor += 15;
  if (b.h <= 0) { if (b.fase < 4) { const w = b.urut[b.fase], pl = b.g.userData.pelat.find((x) => x.userData.id === w), q = pl.getWorldPosition(new T.Vector3()); ledak(q, WARNA[w], 1.8); pl.visible = false; b.fase++; b.ser = 2.6; peluru.forEach((o) => adegan.remove(o.g)); peluru.length = 0; if (b.fase < 4) { b.h = b.hpF; const n = b.urut[b.fase], i = SENJATA.findIndex((s) => s.id === n); kabar(`Perisai lepas. Berikutnya <b>${SENJATA[i].nama}</b> (${i + 1}).`, n, 4); sorot(i); sembuh(12); } else { b.h = 14; kabar("Inti GALAT terbuka. Semua senjata bisa dipakai.", null, 4); } }
    else { b.hp = 0; b.mati = 0; S.lambat = 1.8; dunia.galat = false; S.usai = 2; while (bot.length) kalahkan(bot.length - 1); Suara.suasana(96, 0); peluru.forEach((o) => adegan.remove(o.g)); peluru.length = 0; barang.filter((o) => o.j === "tiang").forEach((o) => adegan.remove(o.g)); } }
  tampilBos();
}
const tiang = [];
function gerakBos(dt) {
  for (let i = tiang.length - 1; i >= 0; i--) { const o = tiang[i]; o.t += dt; const on = o.t > 1.15; o.m.material.opacity = on ? .85 : .16 + Math.sin(o.t * 22) * .08; o.m.scale.x = o.m.scale.z = on ? 1 : .25; if (on && o.t < 1.8 && Math.abs(P.x - o.x) < 2) terluka(15); if (o.t > 1.85 || !S.bos) { adegan.remove(o.m); tiang.splice(i, 1); } }
  const b = S.bos; if (!b) return; const g = b.g, p = g.position; b.t += dt; g.userData.gerak.forEach((f) => f(b.t)); if (b.kaget > 0) b.kaget -= dt; g.userData.inti.rotation.y += dt * 2; g.userData.inti.scale.setScalar(b.kaget > 0 ? 1.3 : 1 + Math.sin(b.t * 6) * .06); g.scale.setScalar(1.22);
  if (b.hp <= 0) { b.mati += dt; p.y -= dt * 1.4; g.rotation.z += dt * .4; if (Math.random() < dt * 7) ledak(new T.Vector3(p.x + acak(-5, 5), p.y + acak(-4, 4), p.z + 2), acak() < .5 ? 0xff5b3a : 0xffbe5c, 1.4); if (b.mati > 2.6) { ledak(p, 0xffe0a0, 4); gelombang(p, 0xffffff, 30); adegan.remove(g); S.bos = null; $("bosB").hidden = true; bangkit(); } return; }
  const zt = -40; p.z += (zt - p.z) * Math.min(1, dt * .9); p.x += (Math.sin(b.t * .55) * 8 - p.x) * Math.min(1, dt * 1.5); p.y += (11 + Math.sin(b.t * .9) * 1.2 - p.y) * Math.min(1, dt * 1.5);
  if (!b.siap) { if (p.z > -56) { b.siap = true; const w = b.urut[0], i = SENJATA.findIndex((s) => s.id === w); kabar(`Buka perisainya satu per satu. Pertama, <b>${SENJATA[i].nama}</b> (${i + 1}).`, w, 5); sorot(i); } return; }
  b.ser -= dt; if (b.ser > 0) return; const s = S.santai ? 1.5 : 1, n = b.pola++ % 4, q = new T.Vector3(p.x, p.y - .5, p.z + 3);
  if (n === 0) { for (const e of [-1, 1]) for (let k = 0; k < 2; k++) setTimeout(() => S.bos && S.layar === "main" && tembakPemain(new T.Vector3(p.x + e * 6, p.y - 1.6, p.z + 2.5), 40), UJI ? 0 : k * 260); b.ser = 2.6 * s; }
  else if (n === 1) { const c = Math.floor(acak(1, 6)); for (let k = 0; k < 8; k++) if (k !== c && k !== c + 1) { const t = -q.z / 30; peluruBaru(q, ((k - 3.5) * 4 - q.x) / t, (3 - q.y) / t, 30, 0xff8a3d); } b.ser = 3.1 * s; }
  else if (n === 2) { const L = [-10, -5, 0, 5, 10], a = L.reduce((x, y) => (Math.abs(y - P.x) < Math.abs(x - P.x) ? y : x)), r = L.filter((x) => x !== a).sort(() => Math.random() - .5).slice(0, S.santai ? 1 : 2); for (const x of [a, ...r]) { const m = new T.Mesh(gT.t || (gT.t = new T.BoxGeometry(3.4, 26, 1.6)), new T.MeshBasicMaterial({ color: new T.Color(0xff3b3b).multiplyScalar(1.7), transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); m.position.set(x, 10, 0); m.frustumCulled = false; adegan.add(m); tiang.push({ m, x, t: 0 }); } Suara.bunyi("awas"); if (!S.kenal.has("tiang")) { S.kenal.add("tiang"); kabar("Garis merah akan menyala. Pindah ke celahnya.", null, 2.6); } b.ser = 3 * s; }
  else { if (bot.length < 3) { const j = Object.keys(BOT).find((x) => BOT[x].lemah === b.urut[Math.min(3, b.fase)]) || "hoaks"; lahirBot(j, acak(-8, 8), 5, p.z + 4); } else tembakPemain(q, 40); b.ser = 2.4 * s; }
}
let penjaga = null;
function bangkit() { if (kend.kunci) { penjaga = { g: new T.Group(), t: 2.5, sama: 1 }; penjaga.g.userData.gerak = []; adegan.add(penjaga.g); spanduk("GALAT kalah", "Arsip Kukar aman lagi", 3.8); Suara.bunyi("tamat"); return; } penjaga = { g: lembuswana(null), t: 0 }; penjaga.g.traverse((c) => (c.frustumCulled = false)); penjaga.g.scale.setScalar(1.45); adegan.add(penjaga.g); spanduk("Lembuswana terbangun", "Penjaga Sungai Mahakam kembali", 6.4); $("spanduk").classList.add("atas"); Suara.bunyi("tamat"); simpan.tamat = true; catat(); }
function gerakPenjaga(dt) { if (!penjaga) return; penjaga.t += dt; const t = penjaga.t, p = penjaga.g.position; p.set(Math.sin(t * .8) * 6, Math.min(6, t * 2.6) + Math.sin(t * 1.6) * .6, -40 + Math.min(17, t * 5)); penjaga.g.rotation.set(0, Math.PI * .82 + Math.sin(t * .8) * .5, Math.cos(t * .8) * -.2); penjaga.g.userData.gerak.forEach((f) => f(t)); if (!penjaga.sama && Math.random() < dt * 14) serpih(new T.Vector3(p.x, p.y, p.z), 0xffd27a, 3, 5, .22); if (t > 6.5 && S.layar === "main") bukaKartu(); }

/* ---------- pemain & kamera ---------- */
const tekan = new Set(); let geser = null;
const K = { ArrowLeft: "ki", KeyA: "ki", ArrowRight: "ka", KeyD: "ka", ArrowUp: "at", KeyW: "at", ArrowDown: "ba", KeyS: "ba" };
addEventListener("keydown", (e) => {
  if (S.layar !== "main") { if (e.code === "Enter" && utama && !(e.target.closest && e.target.closest("button,input"))) { e.preventDefault(); $(utama).click(); return; } if (e.code === "Escape") { if (S.layar === "jeda") terus(); else if (S.layar === "cara") tutupCara(); } return; }
  if (K[e.code]) { tekan.add(K[e.code]); e.preventDefault(); } else if (/^(Digit|Numpad)[1-4]$/.test(e.code)) pilihSenjata(+e.code.slice(-1) - 1); else if (e.code === "Space") { e.preventDefault(); kuasa(); } else if (e.code === "KeyE" || e.code === "KeyQ") pilihSenjata((S.sj + (e.code === "KeyE" ? 1 : 3)) % 4); else if (e.code === "Escape" || e.code === "KeyP") jeda();
});
addEventListener("keyup", (e) => K[e.code] && tekan.delete(K[e.code])); addEventListener("blur", () => { tekan.clear(); if (S.layar === "main" && !UJI) jeda(); }); document.addEventListener("visibilitychange", () => { if (document.hidden && S.layar === "main" && !UJI) jeda(); });
const batasX = () => Math.min(13, dunia.lebar - 4);
$("kanvas").addEventListener("pointerdown", (e) => { if (S.layar === "main" && e.pointerType !== "mouse") { geser = { id: e.pointerId, x: e.clientX, y: e.clientY, tx: P.tx, ty: P.ty }; try { e.target.setPointerCapture(e.pointerId); } catch (x) {} } });
addEventListener("pointermove", (e) => { if (S.layar !== "main") return; const k = batasX(); if (e.pointerType === "mouse") { P.tx = jepit((e.clientX / lebarL * 2 - 1) * 1.35, -1, 1) * k; P.ty = jepit(9.4 - (e.clientY / tinggiL - .12) * 11.5, 1.1, 9.5); } else if (geser && e.pointerId === geser.id) { const u = 2 * k / (Math.min(lebarL, 620) * .8); P.tx = jepit(geser.tx + (e.clientX - geser.x) * u, -k, k); P.ty = jepit(geser.ty - (e.clientY - geser.y) * u * .7, 1.1, 9.5); if (Math.abs(P.tx) === k || P.ty === 1.1 || P.ty === 9.5) geser = { ...geser, x: e.clientX, y: e.clientY, tx: P.tx, ty: P.ty }; } });
for (const n of ["pointerup", "pointercancel"]) addEventListener(n, (e) => { if (geser && e.pointerId === geser.id) geser = null; });
function kuasa() {
  if (S.kuasaCd > 0 || S.layar !== "main" || S.usai) return; S.kuasaCd = tokoh.jeda; Suara.bunyi("kuasa"); gelombang(P.g.position, tokoh.warna, 9); serpih(P.g.position, tokoh.warna, 24, 14, .26);
  if (tokoh.id === "juragan") { S.kuasaT = 2.5; S.kebal = 2.7; } else if (tokoh.id === "penyumpit") { S.kuasaT = 4; } else sembuh(35);
}
function gerakPemain(dt) {
  const k = batasX(), l = 17 * kend.laju * tokoh.laju; if (tekan.has("ki")) P.tx -= l * dt; if (tekan.has("ka")) P.tx += l * dt; if (tekan.has("at")) P.ty += l * .75 * dt; if (tekan.has("ba")) P.ty -= l * .75 * dt; P.tx = jepit(P.tx, -k, k); P.ty = jepit(P.ty, 1.1, 9.5);
  const c = 5.2 * kend.laju * tokoh.laju, x0 = P.x, y0 = P.y; P.x += (P.tx - P.x) * (1 - Math.exp(-c * dt)); P.y += (P.ty - P.y) * (1 - Math.exp(-c * dt)); P.vx = (P.x - x0) / Math.max(dt, .001); P.vy = (P.y - y0) / Math.max(dt, .001);
  P.miring += (jepit(-P.vx * .034, -.62, .62) - P.miring) * Math.min(1, dt * 8); P.g.position.set(P.x, P.y + Math.sin(S.t * 2.1) * .12, 0); P.g.scale.setScalar(.84); P.g.rotation.set(jepit(P.vy * .03, -.35, .35), P.miring * .42, P.miring); P.g.userData.gerak.forEach((f) => f(S.t, P.vx)); P.g.userData.api.forEach((a, i) => a.scale.set(1, (S.kuasaT > 0 ? 2.2 : 1) * (1 + Math.sin(S.t * 40 + i) * .16), 1)); gerakPita(dt, S.laju);
  P.g.visible = S.usai === 1 ? false : !(S.kebal > 0 && S.kuasaT <= 0 && Math.floor(S.t * 16) % 2);
  jejak.position.x = P.x - P.vx * .03; jejak.position.z = 17; jejak.rotation.y = jepit(-P.vx * .012, -.2, .2); jejak.material.opacity = .34 * jepit(1 - (P.y - 1.1) / 4.6, 0, 1); if (P.y < 1.9 && Math.random() < dt * 26) serpih(v3.set(P.x + acak(-1, 1), .3, 2).clone(), 0xbfe2ff, 1, 5, .16);
}
/* judul: huruf raksasa berdiri di atas sungai, ikut terpantul di air */
const judul3 = new T.Group(); adegan.add(judul3);
function buatJudul() { [["Kukar", "#fff4e2", "#ffd9a8"], ["2126", "#ffc45e", "#ff9a3c"]].forEach(([t, a, b]) => { const c = document.createElement("canvas"), x = c.getContext("2d"), u = 400; x.font = `700 ${u}px 'Chakra Petch', sans-serif`; try { x.letterSpacing = "-14px"; } catch (e) {} const w = Math.ceil(x.measureText(t).width) + 30; c.width = w; c.height = 330; x.font = `700 ${u}px 'Chakra Petch', sans-serif`; try { x.letterSpacing = "-14px"; } catch (e) {} x.textBaseline = "alphabetic"; const d = x.createLinearGradient(0, 20, 0, 320); d.addColorStop(0, a); d.addColorStop(1, b); x.fillStyle = d; x.fillText(t, 10, 306); const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; const g = new T.Group(), q = new T.PlaneGeometry(w / 330, 1); for (let i = 9; i >= 0; i--) { const m = new T.Mesh(q, new T.MeshBasicMaterial({ map: tx, color: i ? new T.Color(b).multiplyScalar(.1 + .02 * (9 - i)) : new T.Color(1.12, 1.1, 1.06), alphaTest: .5, transparent: i === 0, fog: false, side: T.DoubleSide })); m.position.set(i * -.004, i * -.004, i * -.016); m.renderOrder = 10 - i; g.add(m); } g.userData.a = w / 330; judul3.add(g); }); }
const KJ = (tegak, a) => (tegak ? [[-8.4 + Math.sin(a) * .5, 2.4 + Math.sin(a * .7) * .15, 13.2], [.5 + Math.sin(a) * .35, 3.5, -1], 54] : [[-7.5 + Math.sin(a) * .9, 1.6 + Math.sin(a * .7) * .2, 13.2], [.6 + Math.sin(a) * .8, 4.4, -14], 44]);
function aturJudul() { if (!judul3.children.length) return; const tegak = lebarL / tinggiL < .8, [p, q, f] = KJ(tegak, 0), c = new T.PerspectiveCamera(f, lebarL / tinggiL); c.position.set(...p); c.lookAt(...q); c.updateMatrixWorld(); const D = tegak ? 21 : 27, H = Math.tan(f * Math.PI / 360) * D, W = H * lebarL / tinggiL, [a, b] = judul3.children; judul3.position.set(0, 0, -D).applyMatrix4(c.matrixWorld); judul3.quaternion.copy(c.quaternion); if (tegak) { const s = Math.min(W * 1.7 / a.userData.a, H * .4); a.scale.setScalar(s); b.scale.setScalar(s); a.position.set(-W * .87 + a.userData.a * s / 2, H * .92 - s / 2, 0); b.position.set(-W * .87 + b.userData.a * s / 2, H * .92 - s * 1.66, 0); } else { const jl = .34, s = Math.min(W * 1.8 / (a.userData.a + b.userData.a + jl), H * .72); const l = (a.userData.a + b.userData.a + jl) * s; a.scale.setScalar(s); b.scale.setScalar(s); a.position.set(-l / 2 + a.userData.a * s / 2, H * .9 - s / 2, 0); b.position.set(l / 2 - b.userData.a * s / 2, H * .9 - s / 2, 0); } }
const pand = new T.Vector3(0, 2, -20), letak = new T.Vector3(0, 6, 13);
function kamera(dt, langsung) {
  const tegak = lebarL / tinggiL < .8; let fov, p = v3, q = s3;
  if (S.layar === "judul" || S.layar === "muat" || (S.layar === "cara" && asalCara === "judul")) { const [a, b, f] = KJ(tegak, S.t * .09); fov = f; p.set(...a); q.set(...b); }
  else if (S.layar === "pilih") { const r = kend.id === "gubang" ? 15.5 : kend.kunci ? 17 : 11.5; if (tegak) { fov = 50; p.set(0, 5, r * 1.62); q.set(0, -1.9, 0); } else { fov = 38; const x = tinggiL <= 520 ? -4.3 : -1.75 * Math.min(1.6, kam.aspect / 1.4); p.set(x, 4, r); q.set(x, 1.9, 0); } }
  else { const m = tegak ? 1.16 : 1; fov = tegak ? 80 : 60; p.set(P.x * .7, P.y * .55 + 5.9 * m, 13.6 * m); q.set(P.x * .6, P.y * .5 + 1.3, -22); if (S.kuasaT > 0 && tokoh.id === "juragan") fov += 13; if (S.bos) q.y += 3.2; if (S.guncang > 0 && !tenang) { const g = S.guncang ** 2 * .9; p.x += Math.sin(S.t * 71) * g; p.y += Math.cos(S.t * 83) * g; } }
  const k = langsung ? 1 : 1 - Math.exp(-dt * (S.layar === "main" ? 9 : 3)); letak.lerp(p, k); pand.lerp(q, k); kam.position.copy(letak); kam.up.set(tenang ? 0 : -P.miring * .13 * (S.layar === "main" ? 1 : 0), 1, 0).normalize(); kam.lookAt(pand); const f = kam.fov + (fov - kam.fov) * k; if (Math.abs(f - kam.fov) > .01) { kam.fov = f; kam.updateProjectionMatrix(); } dunia.kubah.position.copy(kam.position);
}

/* ---------- tampilan ---------- */
function ikon(id, n = 84) { const c = document.createElement("canvas"); c.width = c.height = n; c.setAttribute("aria-hidden", "true"); const x = c.getContext("2d"); x.strokeStyle = CSSW[id]; gambarLambang(x, id, n / 2, n * .4); return c; }
let kabarT = 0; function kabar(h, id, l = 3, muka) { const b = document.createElement("div"); b.className = "kb"; if (muka) b.append(potret(muka)); if (id) { b.style.setProperty("--w", CSSW[id]); b.append(ikon(id, 72)); } const s = document.createElement("span"); s.innerHTML = h; b.append(s); $("kabar").replaceChildren(b); kabarT = l; }
let spT = 0; function spanduk(a, b, l) { $("spanduk").classList.remove("atas"); $("spJ").textContent = a; $("spS").textContent = b; $("spanduk").hidden = false; spT = l; }
function tampilHp() { const f = S.hp / S.hpM; $("hpI").style.transform = `scaleX(${f})`; $("hpB").parentElement.dataset.s = f < .32 ? "rendah" : ""; $("hpB").firstElementChild.parentElement.dataset.s = f < .32 ? "rendah" : ""; $("hpB").setAttribute("aria-valuenow", Math.round(f * 100)); }
let utama = null, papanKetik = false; addEventListener("keydown", () => (papanKetik = true), true); addEventListener("pointerdown", () => (papanKetik = false), true);
const LAYAR = ["judul", "pilih", "kartu", "jeda", "cara", "kalah", "tamat"];
function buka(n) { S.layar = n; document.body.dataset.layar = n; LAYAR.forEach((l) => ($(l).hidden = l !== n)); $("hud").hidden = !["main", "jeda"].includes(n); Suara.diam(!["main", "judul", "pilih"].includes(n)); const f = { judul: "bMulai", pilih: "bBerangkat", kartu: "bLanjut", jeda: "bTerus", cara: "bTutupCara", kalah: "bUlang", tamat: "bLagi" }[n]; utama = f; if (f) (papanKetik ? $(f) : $(n)).focus({ preventScroll: true }); else document.activeElement?.blur(); }
const PULIH = new Set();
function gambarPeta(baru, terang) { return `<svg viewBox="-10 -10 ${PETA.w + 20} ${PETA.h + 20}" role="img" aria-label="Peta Kutai Kartanegara. Kecamatan yang sudah pulih: ${terang.join(", ")}.">${PETA.d.map(([n, p]) => `<path d="${p}" class="${n === baru ? "br" : terang.includes(n) ? "pl" : ""}"/>`).join("")}${PETA.d.filter((d) => terang.includes(d[0])).map(([n, , x, y]) => `<text x="${x}" y="${y}">${n}</text>`).join("")}</svg>`; }
function bukaKartu() { const t = TAHAP[S.tahap], k = t.kartu; PULIH.add(t.id); $("kPeta").innerHTML = gambarPeta(t.id, [...PULIH]); $("kSt").textContent = "Arsip 2026 pulih"; $("hKartu").textContent = t.id === t.judul ? "Kecamatan " + t.id : t.judul + ", Kecamatan " + t.id; $("kN").textContent = k.angka; $("kK").textContent = k.ket; $("kI").textContent = k.isi; $("kSu").textContent = "Sumber: " + k.sumber; Suara.bunyi("tamat"); buka("kartu"); }
function tamat() { $("tamatT").textContent = kend.kunci ? "GALAT tumbang lagi. Coba tokoh lain, atau kejar semua gerbang benar dan semua pesut selamat." : "GALAT tumbang dan Lembuswana, penjaga Mahakam, terbangun. Mulai sekarang ia bisa kamu tunggangi."; $("bLagi").textContent = kend.kunci ? "Main lagi" : "Main lagi dengan Lembuswana"; $("tPeta").innerHTML = gambarPeta("", [...PULIH]); const m = Math.floor(S.main / 60), d = Math.round(S.main % 60); $("hasil").innerHTML = [[S.arsip, "keping arsip"], [S.benar + "/" + S.soalT, "gerbang benar"], [S.pesutA + "/" + S.pesutT, "pesut selamat"], [m + ":" + String(d).padStart(2, "0"), "lama main"]].map(([a, b]) => `<div><dt>${b}</dt><dd>${a}</dd></div>`).join(""); $("ajar").replaceChildren(...SENJATA.map((s) => { const l = document.createElement("li"); l.append(ikon(s.id, 60)); const p = document.createElement("span"); p.textContent = s.ajar + ", untuk " + BOT[s.lawan].nama; l.append(p); return l; })); buka("tamat"); }

/* ---------- alur ---------- */
function mulaiTahap(n, ulang) {
  kosongkan(); if (penjaga) { adegan.remove(penjaga.g); penjaga = null; } tiang.forEach((o) => adegan.remove(o.m)); tiang.length = 0; dunia.galat = false; S.tahap = n; S.ie = 0; S.tutup = 0; S.usai = 0; S.kuasaT = 0; S.kuasaCd = ulang ? S.kuasaCd : 0; S.kebal = 2; S.lambat = 0; S.masuk = 0; S.guncang = 0; S.hpM = kend.hp + tokoh.hp; S.hp = n && !ulang ? Math.min(S.hpM, S.hp + S.hpM * .5) : S.hpM; if (P.g) P.g.visible = true;
  S.cad = ulang ? S.cad : { arsip: S.arsip, arsipT: S.arsipT, benar: S.benar, soalT: S.soalT, pesutA: S.pesutA, pesutT: S.pesutT }; Object.assign(S, S.cad);
  P.tx = P.x = 0; P.ty = P.y = 3; dunia.setTahap(n, true); LENGKUNG.value.set(0, 0); $("soal").hidden = true; $("bosB").hidden = true; $("kabar").replaceChildren(); $("nArsip").textContent = S.arsip; tampilHp(); buka("main"); spanduk(TAHAP[n].judul, TAHAP[n].sub, 3.2); Suara.suasana(104 + n * 5, n * .35); if (n === 0 && !ulang) setTimeout(() => S.layar === "main" && kabar(matchMedia("(pointer: coarse)").matches ? "Geser jari di layar untuk mengemudi. Menembaknya otomatis." : "Gerakkan mouse atau tekan tombol panah untuk mengemudi. Menembaknya otomatis.", null, 4.5), 1200); kamera(0, true);
}
function mulaiBaru() { Object.assign(S, { skor: 0, arsip: 0, arsipT: 0, benar: 0, soalT: 0, pesutA: 0, pesutT: 0, main: 0, cad: null, santai: simpan.santai }); S.kenal.clear(); PULIH.clear(); pasangKendaraan(); const w = "#" + tokoh.warna.toString(16).padStart(6, "0"); $("bKuasa").style.setProperty("--w", w); $("kuasaN").textContent = tokoh.kuasa; $("hudP").replaceChildren(potret(tokoh.id)); $("hudP").style.setProperty("--w", w); $("hudN").textContent = tokoh.nama; $("bKuasa").setAttribute("aria-label", tokoh.kuasa + ": " + tokoh.ket); pilihSenjata(0); mulaiTahap(0); }
const NM = ["hemat", "ringan", "sedang", "tinggi"]; function tulisMutu() { $("bMutu").textContent = "Mutu gambar: " + (simpan.mutu == null ? "otomatis (" + NM[mutu] + ")" : NM[mutu]); }
function gantiMutu() { simpan.mutu = simpan.mutu == null ? 3 : simpan.mutu === 0 ? null : simpan.mutu - 1; mutu = simpan.mutu ?? (sentuh ? 1 : 3); catat(); ukur(); tulisMutu(); gambar(); }
function jeda() { tulisMutu(); buka("jeda"); } function terus() { buka("main"); waktu0 = performance.now(); }
function keAwal() { kosongkan(); if (penjaga) { adegan.remove(penjaga.g); penjaga = null; } dunia.galat = false; S.usai = 0; dunia.setTahap(0, true); LENGKUNG.value.set(0, 0); P.x = P.y = P.tx = 0; P.miring = 0; pasangKendaraan(); buka("judul"); kamera(0, true); }
let asalCara = "judul"; function bukaCara() { asalCara = S.layar; buka("cara"); } function tutupCara() { buka(asalCara); }

/* potret: tiap tokoh, kendaraan, dan bot difoto sekali dari model 3D-nya */
const POTRET = {};
function potretSemua() {
  const W = 420, H = 340, st = new T.Scene(), c = new T.PerspectiveCamera(28, W / H, .1, 120), a = new T.DirectionalLight(0xffdcb0, 3.4), b = new T.DirectionalLight(0x6fd0ff, 3), d = new T.DirectionalLight(0xffffff, 1); st.environment = adegan.environment; st.add(a, b, d, new T.HemisphereLight(0xcfe2ff, 0x1a2c52, 1.2)); LENGKUNG.value.set(0, 0);
  gl.setPixelRatio(1); gl.setSize(W, H, false);
  const latar = (w) => { const k = document.createElement("canvas"); k.width = W; k.height = H; const x = k.getContext("2d"), g = x.createRadialGradient(W * .5, H * .46, 10, W * .5, H * .5, W * .62); g.addColorStop(0, "#" + new T.Color(w).lerp(new T.Color(0x123a70), .5).getHexString()); g.addColorStop(.55, "#113463"); g.addColorStop(1, "#071a36"); x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = .1; x.drawImage(tSulur().image, 0, H - 92, W * 1.4, 74); const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; return t; };
  const foto = (k, o, w, p, q, f = 28) => { const s = Math.sign(p[2]); a.position.set(-5 * -s, 6, 6 * s); b.position.set(6 * -s, 3, -6 * s); d.position.set(3 * -s, 1, 8 * s); st.background = latar(w); st.add(o); c.fov = f; c.position.set(...p); c.lookAt(...q); c.updateProjectionMatrix(); gl.render(st, c); const v = document.createElement("canvas"); v.width = W; v.height = H; v.getContext("2d").drawImage(gl.domElement, 0, 0); POTRET[k] = v; st.remove(o); st.background.dispose(); };
  TOKOH.forEach((t) => { const o = awak(t); o.userData.gerak.forEach((f) => f(.4)); foto(t.id, o, t.warna, [-1.5, 1.95, -4.4], [0, 1.36, 0], 25); });
  KENDARAAN.forEach((v, i) => { const o = buatKendaraan(v.id, TOKOH[i]); o.userData.gerak.forEach((f) => f(.5)); foto(v.id, o, i === 1 ? 0x4fe0a0 : 0xffa24a, i === 2 ? [-6.5, 3.2, -11.5] : i === 1 ? [-11, 5, -9.5] : [-8, 3.8, -7.4], [0, i === 2 ? 1.6 : 1.1, i === 2 ? -.4 : i === 1 ? -.4 : -.1], i === 2 ? 34 : i === 1 ? 48 : 44); });
  Object.keys(BOT).forEach((j) => { const o = buatBot(j); o.userData.gerak.forEach((f) => f(.35)); foto(j, o, WARNA[BOT[j].lemah], j === "hoaks" ? [6, 2.2, 6.4] : [1.8, 1, 7.2], [0, .05, .3], 30); }); gl.setRenderTarget(null);
}
function potret(k) { const v = document.createElement("canvas"), o = POTRET[k]; v.width = o.width; v.height = o.height; v.getContext("2d").drawImage(o, 0, 0); v.className = "muka"; v.setAttribute("aria-hidden", "true"); return v; }
function isiPilihan() {
  const op = (L, tuju, kini, pilih, ket) => { const tulis = () => ($("ket" + tuju.slice(1)).innerHTML = ket(kini())); $(tuju).replaceChildren(...L.map((o, i) => { const b = document.createElement("button"); b.type = "button"; b.className = "op"; const kunci = o.kunci && !simpan.tamat; b.disabled = !!kunci; b.setAttribute("aria-pressed", o === kini()); b.style.setProperty("--w", o.warna ? "#" + o.warna.toString(16).padStart(6, "0") : "#ffbe5c"); const n = document.createElement("b"); n.textContent = kunci ? "Terkunci" : o.nama; if (kunci) b.setAttribute("aria-label", "Terkunci: " + o.nama + ", terbuka setelah GALAT kalah"); b.append(potret(o.id), n); b.onclick = () => { pilih(o, i); catat(); tulis(); [...$(tuju).children].forEach((c) => c.setAttribute("aria-pressed", c === b)); Suara.hidupkan(); Suara.bunyi("pilih"); pasangKendaraan(); }; return b; })); tulis(); };
  op(TOKOH, "oTokoh", () => tokoh, (o, i) => { tokoh = o; simpan.tokoh = i; }, (o) => `${o.sifat}. <b>${o.kuasa}:</b> ${o.ket.toLowerCase()}.`); op(KENDARAAN, "oKend", () => kend, (o, i) => { kend = o; simpan.kend = i; }, (o) => o.ket + "." + (simpan.tamat ? "" : " Satu lagi terbuka setelah GALAT kalah."));
  $("gudang").replaceChildren(...SENJATA.map((s) => { const d = document.createElement("div"); d.className = "gd"; d.append(ikon(s.id, 76)); const t = document.createElement("span"); t.innerHTML = `<b>${s.nama}</b>dari ${s.asal.toLowerCase()}`; d.append(t); return d; }));
  $("caraS").replaceChildren(...SENJATA.map((s) => { const d = document.createElement("div"); d.className = "cs"; d.style.setProperty("--w", CSSW[s.id]); d.append(potret(s.lawan), ikon(s.id, 80)); const t = document.createElement("span"); t.innerHTML = `<b>${BOT[s.lawan].nama}</b>pakai ${s.nama}`; d.append(t); return d; }));
  $("tas").replaceChildren(...SENJATA.map((s, i) => { const b = document.createElement("button"); b.className = "sj"; b.style.setProperty("--w", CSSW[s.id]); b.setAttribute("aria-pressed", "false"); b.innerHTML = `<kbd>${i + 1}</kbd>`; b.append(ikon(s.id)); const n = document.createElement("span"); n.textContent = s.nama; b.append(n); b.onpointerdown = (e) => { e.preventDefault(); pilihSenjata(i); }; b.onclick = () => pilihSenjata(i); return b; }));
}
if (/(^|\.)datakukar\.com$|^localhost$/.test(location.hostname)) { $("aPintar").hidden = false; if (location.hostname === "localhost") $("aPintar").href = "/"; }
$("bMulai").onclick = () => { Suara.hidupkan(); Suara.bunyi("pilih"); buka("pilih"); };
$("bCara").onclick = $("bCara2").onclick = bukaCara; $("bTutupCara").onclick = tutupCara; $("cSantai").checked = simpan.santai; $("cSantai").onchange = (e) => { simpan.santai = e.target.checked; catat(); };
$("bBerangkat").onclick = () => { Suara.hidupkan(); mulaiBaru(); }; $("bLanjut").onclick = () => (S.tahap >= 2 ? tamat() : mulaiTahap(S.tahap + 1)); $("bJeda").onclick = jeda; $("bMutu").onclick = gantiMutu; $("bTerus").onclick = terus; $("bUlang").onclick = () => mulaiTahap(S.tahap, true);
for (const b of ["bKeluar", "bKeluar2", "bKeluar3"]) $(b).onclick = keAwal; $("bLagi").onclick = () => { kend = KENDARAAN[2]; simpan.kend = 2; catat(); isiPilihan(); mulaiBaru(); };
$("bKuasa").onpointerdown = (e) => { e.preventDefault(); kuasa(); }; $("bKuasa").onclick = kuasa;
const suaraT = () => { $("bSuara").setAttribute("aria-pressed", simpan.bisu); $("bSuara").setAttribute("aria-label", simpan.bisu ? "Nyalakan suara" : "Matikan suara"); Suara.setBisu(simpan.bisu); }; $("bSuara").onclick = () => { simpan.bisu = !simpan.bisu; catat(); suaraT(); };

/* ---------- putaran utama ---------- */
let kd = -1, ks = null, pj = -1;
function langkah(dt) {
  S.t += dt; const main = S.layar === "main", hidup = main || S.layar === "judul" || S.layar === "pilih" || (S.layar === "cara" && asalCara !== "jeda"); if (!hidup) return;
  if (!main) { const pl = S.layar === "pilih" || (S.layar === "cara" && asalCara === "pilih"); dunia.maju(dt, pl ? 1.5 : 15, P.g.position, false); P.y = 1.5; P.g.position.set(0, 1.45 + Math.sin(S.t * 1.7) * .16, 0); P.g.scale.setScalar(1); P.g.rotation.set(Math.sin(S.t * 1.1) * .02, pl ? 2.02 + Math.sin(S.t * .3) * .42 : 0, Math.sin(S.t * .9) * .035); P.g.visible = true; P.g.userData.gerak.forEach((f) => f(S.t)); P.g.userData.api.forEach((a, i) => (a.scale.y = (pl ? .5 : 1) + Math.sin(S.t * 30 + i) * .15)); gerakPita(dt, pl ? 0 : 15); jejak.position.set(0, .08, 17); jejak.rotation.y = 0; jejak.material.opacity = pl ? 0 : .34; LENGKUNG.value.set(Math.sin(S.t * .07) * .0011, 0); gerakEfek(dt, 9); kamera(dt); return; }
  if (S.lambat > 0) S.lambat -= dt; if (S.kuasaT > 0) S.kuasaT -= dt; if (S.kebal > 0) S.kebal -= dt; if (S.kuasaCd > 0) S.kuasaCd -= dt; S.guncang = Math.max(0, S.guncang - dt * 1.7); S.main += dt;
  const pelan = S.kuasaT > 0 && tokoh.id === "penyumpit" ? .45 : S.lambat > 0 ? .4 : 1, d = dt * pelan;
  const vt = (S.bos ? 24 : gerbang && !gerbang.usai ? 25 : 31) * (S.kuasaT > 0 && tokoh.id === "juragan" ? 2.1 : 1); S.laju += (vt - S.laju) * Math.min(1, dt * 3); const v = S.usai === 1 ? S.laju * .3 : S.laju;
  dunia.maju(d, v, P.g.position, dunia.galat); const j = dunia.jarak, bk = Math.sin(j * .0042) * .0016 + Math.sin(j * .0101 + 1) * .0006; LENGKUNG.value.set(S.bos ? LENGKUNG.value.x * (1 - dt) : bk * Math.min(1, j / 160), S.bos ? LENGKUNG.value.y * (1 - dt) : Math.sin(j * .0061) * .00022 * Math.min(1, j / 160));
  const A = ALUR[S.tahap]; while (S.ie < A.length && A[S.ie][0] <= j) { const e = A[S.ie++]; jalankan(e[1], e[2]); }
  gerakPemain(dt * (pelan < 1 ? .75 : 1)); gerakBot(d); gerakBarang(d, v); gerakGerbang(d, v); gerakBos(d); gerakPenjaga(dt); S.jedaT -= dt * (pelan < 1 ? .7 : 1); if (S.jedaT <= 0 && !S.usai) menembak(); tandai(); gerakTembak(d); gerakEfek(d, v); kamera(dt);
  if (S.tutup > 0 && !bot.length && !S.usai) { S.tutup -= dt; if (S.tutup <= 0) bukaKartu(); }
  if (kabarT > 0 && (kabarT -= dt) <= 0) $("kabar").replaceChildren(); if (spT > 0 && (spT -= dt) <= 0) $("spanduk").hidden = true;
  if (S.luka > 0) { S.luka = Math.max(0, S.luka - dt * 2.4); $("kilat").style.opacity = S.luka * .5; }
  const f = Math.round((1 - Math.max(0, S.kuasaCd) / tokoh.jeda) * 60); if (f !== kd) { kd = f; $("bKuasa").style.setProperty("--k", f / 60); } const si = S.kuasaCd <= 0; if (si !== ks) { ks = si; $("bKuasa").toggleAttribute("data-siap", si); }
  const pr = Math.round(Math.min(1, j / A[A.length - 1][0]) * 200); if (pr !== pj) { pj = pr; $("alI").style.transform = `scaleX(${pr / 200})`; $("alB").style.left = pr / 2 + "%"; }
}
let waktu0 = performance.now(), lm = 0, nL = 0, cek = 0, layL = "", tL = 3;
function gambar() {
  gerakAlas(); judul3.visible = S.layar === "judul" || (S.layar === "cara" && asalCara === "judul"); kam.updateMatrixWorld(); U.uArahV.value.copy(dunia.arah).transformDirection(kam.matrixWorldInverse);
  if (mutu > 0) { dunia.pantulkan(kam, uPt); vS.copy(dunia.arah).multiplyScalar(300).add(kam.position).project(kam); const s = Math.hypot(vS.x, vS.y), d = vS.z < 1 ? jepit(1.7 - s, 0, 1) : 0; kelir.uniforms.uSun.value.set(vS.x * .5 + .5, vS.y * .5 + .5); kelir.uniforms.uSinar.value = mutu >= 2 ? d * [1, .6, .7][S.tahap] * (1 - dunia.u.uGalat.value * .6) : 0; kelir.uniforms.uWarna.value.copy(dunia.w.surya); kelir.uniforms.uT.value = S.t; susun.render(); } else gl.render(adegan, kam);
}
function putar(t) {
  requestAnimationFrame(putar); const dt = Math.min(.05, Math.max(0, (t - waktu0) / 1000)), asli = t - waktu0; waktu0 = t; langkah(dt); gambar();
  if (S.layar !== layL || document.hidden || asli > 400) { layL = S.layar; lm = nL = 0; tL = S.t + 2.5; } else if (S.t > tL && S.layar !== "jeda") { lm += asli; nL++; if (nL >= 70) { const r = lm / nL; lm = nL = 0; if (simpan.mutu == null && r > 23 && mutu > 0 && ++cek >= 2) { cek = 0; mutu--; ukur(); } else if (r <= 23) cek = 0; } }
}
function siapkan() {
  buatJudul(); potretSemua(); if (simpan.mutu != null) mutu = simpan.mutu; ukur(); isiPilihan(); suaraT(); pasangKendaraan(); dunia.setTahap(0, true); for (const j of Object.keys(BOT)) { const b = buatBot(j); b.position.set(0, -60, -40); adegan.add(b); setTimeout(() => adegan.remove(b), 400); }
  buka("judul"); kamera(0, true); if (UJI) { $("muat").hidden = true; waktu0 = 0; window.__uji = { POTRET, S, P, bot, barang, tembak, peluru, dunia, SENJATA, BOT, langkah, gambar, mulaiTahap, pilihSenjata, tamat, bukaKartu, gl, kam, get gerbang() { return gerbang; }, simpan, get mutuKini() { return mutu; }, mutu(m) { mutu = m; ukur(); } }; if (UJI === "diam") { gambar(); return; } } requestAnimationFrame((t) => { waktu0 = t; putar(t); requestAnimationFrame(() => { $("muat").classList.add("usai"); setTimeout(() => ($("muat").hidden = true), 600); }); });
}
try { window.claude?.hot?.snapshot?.(() => ({ simpan })); } catch (e) {}
siapkan();
