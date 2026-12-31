import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { WARNA } from "./isi.js";

/* ---------- lengkungan sungai: semua bahan dibengkokkan di vertex shader ---------- */
export const LENGKUNG = { value: new T.Vector2(0, 0) };
export const U = { uT: { value: 0 }, uTepi: { value: new T.Color(0xffc08a) }, uArahV: { value: new T.Vector3(0, .2, -1) }, uSuryaC: { value: new T.Color(0xffd49a) } };
const LURUS = T.ShaderChunk.project_vertex, ASLI = "gl_Position = projectionMatrix * mvPosition;";
const TEKUK = "float bz_ = max( 0.0, -mvPosition.z - 14.0 ); mvPosition.x += uLengkung.x * bz_ * bz_; mvPosition.y += uLengkung.y * bz_ * bz_;";
T.ShaderChunk.common += "\nuniform vec2 uLengkung;\n";
T.ShaderChunk.project_vertex = LURUS.replace(ASLI, TEKUK + "\n" + ASLI);
T.ShaderLib.depth.vertexShader = T.ShaderLib.depth.vertexShader.replace("#include <project_vertex>", LURUS);   /* bayangan dihitung di dunia yang lurus */
T.ShaderLib.sprite.vertexShader = T.ShaderLib.sprite.vertexShader.replace(ASLI, TEKUK + "\n" + ASLI);
T.Material.prototype.onBeforeCompile = function (s) { s.uniforms.uLengkung = LENGKUNG; };
export const TEKUK_GLSL = TEKUK;

/* ---------- alat bentuk ---------- */
const m4 = new T.Matrix4(), q4 = new T.Quaternion(), e4 = new T.Euler();
export function siap(g, warna, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], halus = false) {
  g = g.index ? g.toNonIndexed() : g.clone();
  for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal") g.deleteAttribute(k);
  if (typeof s === "number") s = [s, s, s];
  m4.compose(new T.Vector3(...p), q4.setFromEuler(e4.set(...r)), new T.Vector3(...s));
  g.applyMatrix4(m4);
  if (m4.determinant() < 0) for (const n of ["position", "normal"]) { const a = g.attributes[n].array; for (let i = 0; i < a.length; i += 9) for (let k = 0; k < 3; k++) { const t = a[i + k]; a[i + k] = a[i + 3 + k]; a[i + 3 + k] = t; } }
  if (!halus) g.computeVertexNormals();
  const n = g.attributes.position.count, c = new Float32Array(n * 3), w = new T.Color(warna);
  for (let i = 0; i < n; i++) { c[i * 3] = w.r; c[i * 3 + 1] = w.g; c[i * 3 + 2] = w.b; }
  g.setAttribute("color", new T.BufferAttribute(c, 3));
  return g;
}
export const mulus = (g, w, p, r, s) => siap(g, w, p, r, s, true);
export const gabung = (L) => mergeGeometries(L.filter(Boolean), false);
/* warna lebih gelap di bawah, lebih terang di atas: kesan teduh tanpa hitungan tambahan */
export function gradasi(g, bawah = .5, atas = 1.25, y0, y1) {
  const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color; let a = 1e9, b = -1e9; for (let i = 0; i < p.count; i++) { a = Math.min(a, p.getY(i)); b = Math.max(b, p.getY(i)); } if (y0 !== undefined) { a = y0; b = y1; }
  for (let i = 0; i < p.count; i++) { const t = Math.max(0, Math.min(1, (p.getY(i) - a) / (b - a || 1))), k = (bawah + (atas - bawah) * t) * (.8 + .28 * n.getY(i)); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); } return g;
}
/* badan dari irisan: [z, lebar, tinggi, y, kotak?] */
export function badan(iris, n = 10) {
  const P = [], I = [];
  iris.forEach(([z, w, h, y = 0, k = .8]) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + Math.PI / n, c = Math.cos(a), s = Math.sin(a); P.push(Math.sign(c) * Math.abs(c) ** k * w / 2, y + Math.sign(s) * Math.abs(s) ** k * h / 2, z); } });
  for (let j = 0; j < iris.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n, c = a + n, d = b + n; I.push(a, b, c, b, d, c); }
  const tutup = (j, balik) => { const [z, , , y = 0] = iris[j], c = P.length / 3; P.push(0, y, z); for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; balik ? I.push(c, b, a) : I.push(c, a, b); } };
  tutup(0, true); tutup(iris.length - 1, false);
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
/* irisan diperhalus supaya lekuknya lembut */
export function licin(iris, n = 18, m = 4) { const V = [0, 1, 2, 3, 4].map((k) => new T.CatmullRomCurve3(iris.map((r, i) => new T.Vector3(i, r[k] ?? (k === 4 ? .8 : 0), 0)), false, "centripetal")), L = [], N = (iris.length - 1) * m; for (let i = 0; i <= N; i++) L.push(V.map((c) => c.getPoint(i / N).y)); return badan(L.map((r) => [r[0], Math.max(.02, r[1]), Math.max(.02, r[2]), r[3], r[4]]), n); }
export const kotak = (x, y, z) => new T.BoxGeometry(x, y, z);
export const tabung = (a, b, h, n = 8) => new T.CylinderGeometry(a, b, h, n);
export const bola = (r, d = 1) => new T.IcosahedronGeometry(r, d);
export const bulat = (r, n = 18) => new T.SphereGeometry(r, n, Math.ceil(n * .65));
const kurva = (pts) => new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)));
export const pipa = (pts, r, n = 14, m = 6) => new T.TubeGeometry(kurva(pts), n, r, m);
export function pipaT(pts, r0, r1, n = 14, m = 8, e = 1) { const c = kurva(pts), g = new T.TubeGeometry(c, n, 1, m), p = g.attributes.position, v = new T.Vector3(); for (let i = 0; i <= n; i++) { const o = c.getPointAt(i / n), r = r0 + (r1 - r0) * (i / n) ** e; for (let j = 0; j <= m; j++) { const k = i * (m + 1) + j; v.fromBufferAttribute(p, k).sub(o).multiplyScalar(r).add(o); p.setXYZ(k, v.x, v.y, v.z); } } return g; }
/* daun panjang melengkung (kelapa, nipah, bulu sayap) */
export function daun(p, l, naik, turun, seg = 5) { const P = [], t = (i) => { const u = i / seg; return [u * p, naik * u - turun * u * u, l * Math.sin(Math.PI * Math.min(1, u * .86 + .1)) ** .8]; }; for (let i = 0; i < seg; i++) { const [x0, y0, w0] = t(i), [x1, y1, w1] = t(i + 1); for (const s of [-1, 1]) { const a = [x0, y0, 0], b = [x1, y1, 0], c = [x0, y0 - w0 * .35, s * w0], d = [x1, y1 - w1 * .35, s * w1]; s > 0 ? P.push(...a, ...c, ...b, ...b, ...c, ...d) : P.push(...a, ...b, ...c, ...b, ...d, ...c); } } const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; }

/* ---------- bahan ---------- */
const TEPI_F = "float tp_ = pow( 1.0 - saturate( dot( normalize( normal ), normalize( vViewPosition ) ) ), 3.0 );";
const BINTIK = "varying vec3 vPl_; float hs_(vec3 p){ return fract( sin( dot( p, vec3( 127.1, 311.7, 74.7 ) ) ) * 43758.5453 ); } float vn_(vec3 p){ vec3 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f ); return mix( mix( mix( hs_( i ), hs_( i + vec3( 1, 0, 0 ) ), f.x ), mix( hs_( i + vec3( 0, 1, 0 ) ), hs_( i + vec3( 1, 1, 0 ) ), f.x ), f.y ), mix( mix( hs_( i + vec3( 0, 0, 1 ) ), hs_( i + vec3( 1, 0, 1 ) ), f.x ), mix( hs_( i + vec3( 0, 1, 1 ) ), hs_( i + vec3( 1 ) ), f.x ), f.y ), f.z ); }\n";
function berTepi(o, kuat, tambahan = "", vtx = "", bintik = null) {
  const m = new T.MeshStandardMaterial(o); m.onBeforeCompile = (s) => { s.uniforms.uLengkung = LENGKUNG; Object.assign(s.uniforms, U); s.fragmentShader = "uniform vec3 uTepi,uArahV,uSuryaC;\n" + s.fragmentShader.replace("#include <opaque_fragment>", `${TEPI_F} outgoingLight += uTepi * tp_ * ${kuat.toFixed(2)} * ( .35 + .65 * saturate( normal.y * .5 + .5 ) ); ${tambahan}\n#include <opaque_fragment>`); if (bintik) { s.fragmentShader = BINTIK + s.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>\n float bk_ = vn_( vPl_ * vec3( ${bintik[0]} ) ) * .62 + vn_( vPl_ * vec3( ${bintik[1]} ) + 7. ) * .38; diffuseColor.rgb *= mix( ${bintik[2]}, ${bintik[3]}, smoothstep( .3, .68, bk_ ) );`); s.vertexShader = "varying vec3 vPl_;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vPl_ = position;"); } if (vtx) s.vertexShader = "uniform float uT;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n" + vtx); };
  m.customProgramCacheKey = () => "tepi" + kuat + tambahan.length + "|" + vtx.length + "|" + bintik; return m;
}
export const BAHAN = {
  badan: berTepi({ vertexColors: true, metalness: .28, roughness: .4, envMapIntensity: .9 }, .8),
  lak: berTepi({ vertexColors: true, metalness: .12, roughness: .2, envMapIntensity: 1.1 }, .7),
  logam: berTepi({ vertexColors: true, metalness: .92, roughness: .27, envMapIntensity: 1.25 }, .55),
  kaca: berTepi({ vertexColors: true, metalness: .9, roughness: .07, envMapIntensity: 1.7 }, 1.3),
  kain: berTepi({ vertexColors: true, metalness: 0, roughness: .85, envMapIntensity: .5, side: T.DoubleSide }, .9),
  kusam: berTepi({ vertexColors: true, metalness: 0, roughness: .92, envMapIntensity: .4 }, .3),
  tanah: berTepi({ vertexColors: true, metalness: 0, roughness: 1, envMapIntensity: .35 }, .12, "", "", ["1.1, 1.1, 1.1", "3.7, 3.7, 3.7", ".7", "1.28"]),
  daun: berTepi({ vertexColors: true, metalness: 0, roughness: .8, envMapIntensity: .35, side: T.DoubleSide }, .28, "outgoingLight += diffuseColor.rgb * uSuryaC * pow( saturate( dot( normalize( vViewPosition ), -uArahV ) ), 5.0 ) * 1.15;",
    "#ifdef USE_INSTANCING\n float ay_ = max( 0.0, position.y - 1.0 ) * .02; vec2 pa_ = instanceMatrix[3].xz; transformed.x += sin( uT * 1.35 + pa_.x * .4 + pa_.y * .13 + position.y * .35 ) * ay_; transformed.z += cos( uT * 1.1 + pa_.y * .3 + position.x * .5 ) * ay_ * .8;\n#endif", ["2.3, 2.6, 2.3", "6.1, 6.7, 6.1", ".62", "1.3"])
};
const nyalaC = new Map();
export function nyala(hex, kuat = 1.6, buram = 1) {
  const k = hex + "|" + kuat + "|" + buram; if (nyalaC.has(k)) return nyalaC.get(k);
  const m = new T.MeshBasicMaterial({ color: new T.Color(hex).multiplyScalar(kuat), transparent: buram < 1, opacity: buram, depthWrite: buram >= 1, blending: buram < 1 ? T.AdditiveBlending : T.NormalBlending, side: T.DoubleSide });
  nyalaC.set(k, m); return m;
}
let pudarT;
export function tPudar() { if (pudarT) return pudarT; const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "#fff"); g.addColorStop(.18, "rgba(255,255,255,.72)"); g.addColorStop(.45, "rgba(255,255,255,.22)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); pudarT = new T.CanvasTexture(c); return pudarT; }
const pendarC = {};
export function pendar(hex, uk, kuat = .8) { const m = pendarC[hex + "|" + kuat] || (pendarC[hex + "|" + kuat] = new T.SpriteMaterial({ map: tPudar(), color: hex, transparent: true, opacity: kuat, blending: T.AdditiveBlending, depthWrite: false, fog: false })), s = new T.Sprite(m); s.scale.setScalar(uk); return s; }

/* resep: bentuk digabung per bahan, disimpan, lalu dipakai ulang */
const RESEP = new Map();
export function rakit(k, fn) {
  if (!RESEP.has(k)) { const H = new Map(); fn((m, ...L) => { if (!H.has(m)) H.set(m, []); H.get(m).push(...L); }); RESEP.set(k, [...H].map(([m, L]) => [gabung(L), m])); }
  return RESEP.get(k).map(([g, m]) => { const x = new T.Mesh(g, m); x.castShadow = x.receiveShadow = !m.isMeshBasicMaterial; return x; });
}

/* tulisan ke tekstur */
const tulisC = new Map();
export function tTulis(teks, { warna = "#fff", uk = 64, latar = null, tepi = null, tebal = 700, lebar = 0 } = {}) {
  const k = [teks, warna, uk, latar, tepi, lebar].join("|"); if (tulisC.has(k)) return tulisC.get(k);
  const c = document.createElement("canvas"), x = c.getContext("2d"), f = tebal + " " + uk + "px 'Chakra Petch', sans-serif"; x.font = f;
  const L = String(teks).split("\n"), w = Math.max(lebar, ...L.map((t) => x.measureText(t).width)) + uk * (latar ? 1.1 : .5), h = L.length * uk * 1.16 + uk * (latar ? .7 : .3);
  c.width = Math.ceil(w); c.height = Math.ceil(h); x.font = f; x.textAlign = "center"; x.textBaseline = "middle";
  if (latar) { const p = uk * .34, jalur = () => { x.beginPath(); x.moveTo(p, 0); x.lineTo(w, 0); x.lineTo(w, h - p); x.lineTo(w - p, h); x.lineTo(0, h); x.lineTo(0, p); x.closePath(); }; jalur(); x.fillStyle = latar; x.fill(); if (tepi) { x.save(); jalur(); x.clip(); x.strokeStyle = tepi; x.globalAlpha = .1; x.lineWidth = 1; for (let y = 0; y < h; y += 5) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); } x.globalAlpha = 1; x.lineWidth = uk * .12; jalur(); x.stroke(); x.fillStyle = tepi; x.fillRect(0, h - uk * .16, w * .34, uk * .16); x.restore(); } }
  x.fillStyle = warna; L.forEach((t, i) => x.fillText(t, w / 2, h / 2 + (i - (L.length - 1) / 2) * uk * 1.16));
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const o = { t, a: w / h }; tulisC.set(k, o); return o;
}
export function papanTulis(teks, tinggi, o) { const { t, a } = tTulis(teks, o); const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false })); s.scale.set(tinggi * a, tinggi, 1); return s; }

/* lambang senjata: bentuknya berbeda supaya tidak bergantung pada warna saja */
export function gambarLambang(x, id, c, u) {
  x.save(); x.translate(c, c); x.scale(u, u); x.lineWidth = .17; x.lineCap = "round"; x.lineJoin = "round"; x.beginPath();
  if (id === "rotan") { x.arc(-.25, .3, .95, -1.35, .15); x.moveTo(-.75, .75); x.lineTo(-.2, .2); }
  if (id === "gasing") { x.moveTo(-.72, -.2); x.lineTo(.72, -.2); x.lineTo(0, .85); x.closePath(); x.moveTo(0, -.2); x.lineTo(0, -.8); }
  if (id === "logo") { for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; x[i ? "lineTo" : "moveTo"](Math.cos(a) * .82, Math.sin(a) * .82); } x.closePath(); x.moveTo(.3, 0); x.arc(0, 0, .3, 0, 7); }
  if (id === "sumpit") { x.moveTo(-.8, .8); x.lineTo(.8, -.8); x.moveTo(.2, -.8); x.lineTo(.8, -.8); x.lineTo(.8, -.2); }
  x.stroke(); x.restore();
}
const lambC = {};
export function lambang(id, uk) {
  if (!lambC[id]) { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), w = "#" + WARNA[id].toString(16).padStart(6, "0"); x.fillStyle = "rgba(4,12,28,.88)"; x.beginPath(); x.arc(64, 64, 54, 0, 7); x.fill(); x.strokeStyle = w; x.lineWidth = 6; x.stroke(); gambarLambang(x, id, 64, 32); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; lambC[id] = new T.SpriteMaterial({ map: t, color: new T.Color(1.25, 1.25, 1.25), transparent: true, depthWrite: false, depthTest: false, fog: false }); }
  const s = new T.Sprite(lambC[id]); s.scale.setScalar(uk); s.renderOrder = 5; s.layers.set(1); return s;
}

/* ragam hias sulur untuk lambung (gambar sendiri) */
let sulurT;
export function tSulur() {
  if (sulurT) return sulurT; const c = document.createElement("canvas"); c.width = 1024; c.height = 128; const x = c.getContext("2d"); x.scale(2, 2); x.strokeStyle = x.fillStyle = "#ffd98c"; x.lineCap = "round";
  for (let i = 0; i < 4; i++) for (const b of [1, -1]) { x.save(); x.translate(64 + i * 128, 32); x.scale(b, b); for (let a = 0; a < 9.2; a += .16) { const r = 24 - a * 2.3, r2 = 24 - (a + .2) * 2.3; x.lineWidth = 5.6 - a * .42; x.beginPath(); x.moveTo(34 - Math.cos(a) * r, -Math.sin(a) * r * .9); x.lineTo(34 - Math.cos(a + .2) * r2, -Math.sin(a + .2) * r2 * .9); x.stroke(); } x.lineWidth = 3; x.beginPath(); x.moveTo(4, 8); x.quadraticCurveTo(30, 32, 58, 24); x.stroke(); for (const [u, v, k] of [[16, 25, .5], [40, 29, .1], [52, -6, -1]]) { x.save(); x.translate(u, v); x.rotate(k); x.beginPath(); x.ellipse(0, 0, 5.5, 2.3, 0, 0, 7); x.fill(); x.restore(); } x.restore(); }
  sulurT = new T.CanvasTexture(c); sulurT.colorSpace = T.SRGBColorSpace; sulurT.wrapS = T.RepeatWrapping; sulurT.anisotropy = 8; return sulurT;
}
const bSulur = (n = 1) => { const t = tSulur().clone(); t.repeat.set(n, 1); return new T.MeshBasicMaterial({ map: t, color: new T.Color(1.15, 1.05, .9), transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }); };

/* kain berkibar */
function syal(w, lebar, pj, letak, fase = 0) {
  const n = 14, g = new T.PlaneGeometry(lebar, pj, 2, n), p = g.attributes.position, c = new Float32Array(p.count * 3), k = new T.Color(w); for (let i = 0; i < p.count; i++) { const t = 1 - Math.floor(i / 3) / n * .35; c.set([k.r * t, k.g * t, k.b * t], i * 3); } g.setAttribute("color", new T.BufferAttribute(c, 3));
  const m = new T.Mesh(g, BAHAN.kain); m.position.set(...letak); m.castShadow = true; m.frustumCulled = false;
  const gerak = (t, vx = 0) => { for (let j = 0; j <= n; j++) for (let i = 0; i < 3; i++) { const u = j / n, a = t * 9 - u * 7 + fase; p.setXYZ(j * 3 + i, (i - 1) * lebar * .5 * (1 - u * .45) + Math.sin(a * .7) * .2 * u - vx * .05 * u * u, Math.sin(a) * .17 * u - u * u * .3 + (i - 1) * Math.cos(a) * .05, u * pj * .96); } p.needsUpdate = true; g.computeVertexNormals(); }; gerak(0); return { m, gerak };
}

/* ---------- awak: penjelajah berbaju takwo, wajahnya tertutup kaca helm ---------- */
const KAIN = { juragan: [0x25305c, 0xff7a2e], penyumpit: [0x14527c, 0x5ccbff], pembuat: [0x17594a, 0x4fe0a0] };
export function awak(tokoh) {
  const id = tokoh.id, w = tokoh.warna, [kain, aksen] = KAIN[id], emas = 0xf2b544, putih = 0xdfe7f2, gelap = 0x141d33, tegak = [-Math.PI / 2, 0, 0], g = new T.Group();
  g.add(...rakit("awak-" + id, (r) => {
    r(BAHAN.kain, mulus(licin([[0, .66, .52], [.2, .74, .58], [.5, .86, .6], [.78, .92, .54], [.95, .56, .42], [1.02, .36, .34]], 20), kain, [0, .04, 0], tegak));
    r(BAHAN.kain, mulus(licin([[-.02, .74, .6], [.1, .8, .66], [.2, .76, .6]], 20, 3), aksen, [0, 0, 0], tegak), mulus(pipa([[0, .2, -.31], [0, .55, -.325], [0, .92, -.27]], .06, 10, 6), aksen, [0, 0, 0], [0, 0, 0], [1.5, 1, 1]), mulus(tabung(.2, .25, .2, 16), aksen, [0, 1.08, 0]));
    r(BAHAN.logam, mulus(new T.TorusGeometry(.355, .035, 8, 26), emas, [0, .24, 0], [Math.PI / 2, 0, 0], [1.05, .82, 1]), mulus(new T.TorusGeometry(.225, .03, 8, 22), emas, [0, 1.17, 0], [Math.PI / 2, 0, 0])); for (let i = 0; i < 4; i++) r(BAHAN.logam, mulus(bulat(.042, 8), emas, [0, .36 + i * .17, -.39 + i * .012]));
    for (const s of [-1, 1]) {
      r(BAHAN.lak, mulus(bulat(.21, 14), putih, [s * .46, .93, 0], [0, 0, s * -.5], [1, .72, 1.05])); r(BAHAN.logam, mulus(new T.TorusGeometry(.19, .022, 6, 18), emas, [s * .5, .87, 0], [Math.PI / 2, s * .55, 0]));
      r(BAHAN.kain, mulus(pipaT([[s * .46, .9, 0], [s * .62, .66, -.14], [s * .56, .5, -.42], [s * .4, .52, -.66]], .135, .1, 12, 10), kain), mulus(pipaT([[s * .2, .12, -.08], [s * .3, .2, -.5], [s * .3, -.02, -.8], [s * .28, -.24, -.86]], .17, .12, 12, 10), kain));
      r(BAHAN.lak, mulus(tabung(.12, .11, .14, 12), putih, [s * .43, .515, -.6], [Math.PI / 2, 0, s * -.3]), mulus(bulat(.115, 12), gelap, [s * .38, .53, -.72]), mulus(licin([[-.2, .16, .12, -.02], [0, .22, .17], [.16, .18, .18]], 12, 3), putih, [s * .28, -.3, -.9]));
      r(nyala(w, 1.7), mulus(new T.TorusGeometry(.115, .016, 6, 16), 0xffffff, [s * .42, .515, -.55], [0, 0, 0]));
    }
    /* helm */
    r(BAHAN.lak, mulus(bulat(.42, 28), putih, [0, 1.5, .02], [0, 0, 0], [1, .96, 1.04]), mulus(licin([[-.36, .1, .06, .0], [0, .16, .1, .06], [.36, .1, .06, 0]], 10, 4), aksen, [0, 1.87, .03]));
    r(BAHAN.kaca, mulus(new T.SphereGeometry(.44, 26, 12, Math.PI * 1.1, Math.PI * .8, 1.0, .82), 0x0b1c38, [0, 1.49, -.005], [0, 0, 0], [1, 1, 1.02]));
    r(nyala(w, 1.9), mulus(new T.SphereGeometry(.452, 26, 2, Math.PI * 1.1, Math.PI * .8, .96, .06), 0xffffff, [0, 1.49, -.005], [0, 0, 0], [1, 1, 1.02]), mulus(new T.SphereGeometry(.452, 26, 2, Math.PI * 1.1, Math.PI * .8, 1.8, .05), 0xffffff, [0, 1.49, -.005], [0, 0, 0], [1, 1, 1.02]));
    for (const s of [-1, 1]) { r(BAHAN.badan, mulus(tabung(.12, .14, .1, 16), gelap, [s * .43, 1.48, .04], [0, 0, Math.PI / 2])); r(nyala(w, 1.8), mulus(new T.TorusGeometry(.075, .016, 6, 16), 0xffffff, [s * .485, 1.48, .04], [0, Math.PI / 2, 0])); }
    /* ransel tenaga: ini yang paling sering terlihat dari belakang */
    r(BAHAN.lak, mulus(licin([[-.12, .5, .56], [0, .6, .66], [.14, .54, .6], [.2, .4, .44]], 16, 3), putih, [0, .62, .38]), mulus(licin([[-.05, .3, .1], [.06, .32, .12]], 10, 2), aksen, [0, .98, .42]));
    r(BAHAN.logam, mulus(new T.TorusGeometry(.17, .03, 8, 22), emas, [0, .66, .59])); r(nyala(w, 2.1), mulus(new T.CircleGeometry(.13, 18), 0xffffff, [0, .66, .6]));
    for (const s of [-1, 1]) { r(BAHAN.badan, mulus(tabung(.085, .11, .42, 12), gelap, [s * .27, .44, .5])); r(nyala(w, 1.8), mulus(tabung(.07, .07, .03, 12), 0xffffff, [s * .27, .225, .5])); }
    if (id === "juragan") { r(BAHAN.kain, mulus(new T.ConeGeometry(.86, .4, 30, 3, true), 0xe3b566, [0, 2.02, .02]), mulus(new T.ConeGeometry(.84, .36, 30, 1, true), 0x7a4a20, [0, 2.0, .02], [0, 0, 0], [-1, 1, 1])); for (const [y, q] of [[1.835, .85], [1.93, .64], [2.02, .44]]) r(BAHAN.kain, mulus(new T.TorusGeometry(q, .018, 5, 34), y < 1.85 ? aksen : 0x9c6a2e, [0, y, .02], [Math.PI / 2, 0, 0])); r(BAHAN.logam, mulus(bulat(.06, 10), emas, [0, 2.24, .02])); }
    if (id === "penyumpit") { const R = [.5, 0, -.42]; r(BAHAN.kain, mulus(new T.TorusGeometry(.375, .055, 8, 28), aksen, [0, 1.72, .03], [Math.PI / 2 - .12, 0, 0])); r(BAHAN.lak, mulus(tabung(.045, .05, 2.9, 10), 0x6b3a1c, [.18, 1.05, .74], R)); for (const t of [-1.1, -.4, .4, 1.1]) r(BAHAN.logam, mulus(tabung(.062, .062, .08, 10), emas, [.18 + Math.sin(.42) * t, 1.05 + Math.cos(.42) * Math.cos(.5) * t, .74 + Math.sin(.5) * Math.cos(.42) * t], R)); r(BAHAN.logam, mulus(new T.ConeGeometry(.1, .42, 4), 0xe8f2ff, [.18 + Math.sin(.42) * 1.62, 1.05 + Math.cos(.42) * Math.cos(.5) * 1.62, .74 + Math.sin(.5) * Math.cos(.42) * 1.62], R)); }
    if (id === "pembuat") { for (const s of [-1, 1]) { r(BAHAN.logam, mulus(new T.TorusGeometry(.12, .035, 8, 18), emas, [s * .17, 1.79, -.33], [-.5, 0, 0])); r(BAHAN.kaca, mulus(new T.CircleGeometry(.11, 16), 0x2a7a66, [s * .17, 1.795, -.34], [-.5 + Math.PI, 0, 0])); } r(BAHAN.kain, mulus(new T.TorusGeometry(.375, .035, 6, 26), 0x5a3a20, [0, 1.73, .03], [Math.PI / 2 - .16, 0, 0])); r(BAHAN.lak, mulus(tabung(.075, .075, .95, 12), 0xf4e6c4, [-.2, 1.02, .5], [0, 0, 1.2])); r(BAHAN.logam, mulus(tabung(.035, .035, .8, 8), 0xc8d4e4, [.36, .95, .52], [0, 0, -.35]), mulus(new T.TorusGeometry(.09, .03, 6, 14, 4.6), 0xc8d4e4, [.5, 1.36, .52], [0, 0, .3])); }
  }));
  const h = new T.Mesh(new T.PlaneGeometry(.44, .11), bSulur(.5)); h.position.set(0, .4, .59); g.add(h);
  const a = syal(aksen, .3, 1.75, [-.12, 1.1, .3]), b = syal(aksen, .24, 1.35, [.12, 1.08, .32], 1.4); g.add(a.m, b.m); g.userData.gerak = [a.gerak, b.gerak];
  const p = pendar(w, 1.1, .5); p.position.set(0, .66, .72); g.add(p);
  return g;
}

/* ---------- kendaraan: hidungnya menghadap -z ---------- */
export function buatKendaraan(id, tokoh) {
  if (id === "lembuswana") return lembuswana(tokoh);
  const g = new T.Group(), gerak = [], ces = id === "ces"; g.userData = { gerak, api: [], ekor: [] };
  const api = (x, y, z, r, w) => { const c = new T.Mesh(new T.ConeGeometry(r, r * 6, 14, 1, true), nyala(w, 1.7, .7)), d = new T.Mesh(new T.ConeGeometry(r * .5, r * 3.4, 10, 1, true), nyala(0xffffff, 1.6, .9)); for (const k of [c, d]) { k.rotation.x = Math.PI / 2; k.position.set(x, y, z + (k === c ? r * 2.9 : r * 1.6)); g.add(k); g.userData.api.push(k); } const p = pendar(w, r * 8, .75); p.position.set(x, y, z + r); g.add(p); g.userData.ekor.push([x, y, z, w]); };
  if (ces) {
    g.add(...rakit("ces", (r) => {
      const kayu = 0xa8461c, tua = 0x5c220d, emas = 0xf2b544, baja = 0x26344f;
      r(BAHAN.lak, mulus(licin([[-4.5, .06, .1, 1.62], [-3.9, .24, .46, 1.12], [-2.9, .66, .84, .56], [-1.4, 1.34, 1, .16], [.4, 1.72, 1.04, 0], [2, 1.66, 1, .02], [3.2, 1.36, .88, .14], [3.7, 1.02, .7, .24]], 26, 4), kayu), mulus(licin([[-3.3, .3, .2, 1.18], [-2.2, .74, .28, .8], [-.6, 1.24, .3, .5], [1.6, 1.36, .3, .46], [3.4, 1, .3, .5]], 20, 4), tua));
      r(BAHAN.badan, mulus(licin([[-1.5, .5, .3], [-.6, .98, .5], [1.1, 1.04, .5], [1.9, .8, .4]], 18, 3), 0x0f1830, [0, .52, 0]), mulus(licin([[-.5, .62, .42], [0, .86, .72], [.5, .8, .66], [.75, .56, .4]], 16, 3), baja, [0, .84, 2.55]));
      for (const s of [-1, 1]) {
        r(BAHAN.logam, mulus(pipa([[0, 1.66, -4.5], [s * .13, 1.34, -3.9], [s * .36, .96, -2.9], [s * .7, .54, -1.3], [s * .87, .4, .8], [s * .82, .44, 2.4], [s * .6, .58, 3.55]], .065, 40, 8), emas));
        r(nyala(0xffa24a, 1.55), mulus(pipa([[s * .69, .17, -1.4], [s * .83, .04, -.5], [s * .885, -.02, .5], [s * .87, 0, 1.9], [s * .74, .1, 3.0]], .034, 30, 6), 0xffffff));
        r(BAHAN.lak, mulus(licin([[-1.25, .12, .12], [-.95, .44, .44], [-.2, .6, .6], [.8, .54, .54], [1.35, .36, .36]], 20, 4), 0xe9eef6, [s * 1.75, .06, 1.25]), mulus(licin([[-1.3, .1, .1], [-.98, .42, .42], [-.72, .52, .52]], 18, 3), 0xe0691c, [s * 1.75, .06, 1.22]));
        r(BAHAN.logam, mulus(new T.TorusGeometry(.29, .045, 8, 24), emas, [s * 1.75, .06, .72]), mulus(new T.TorusGeometry(.19, .05, 8, 22), 0xb9c6d8, [s * 1.75, .06, 2.62]));
        r(BAHAN.badan, mulus(licin([[-.36, .05, .06], [0, .1, .5], [.36, .05, .06]], 12, 3), baja, [s * 1.18, .16, 1.2], [0, Math.PI / 2, s * .16], [1, 1, 1.5]));
        r(BAHAN.lak, mulus(licin([[-.9, .06, .3, .1], [-.2, .1, .8, .32], [.6, .1, 1.35, .72], [1.05, .06, 1.1, 1.05]], 14, 4), 0xe0691c, [s * .82, .34, 2.7], [0, 0, s * -.42]));
        r(nyala(0xfff0cf, 1.8), mulus(bulat(.12, 12), 0xffffff, [s * 1.75, .06, .02]));
      }
      for (let i = 0; i < 4; i++) r(BAHAN.logam, mulus(new T.TorusGeometry(.4, .035, 6, 20), 0xb9c6d8, [0, .86, 2.3 + i * .17], [0, 0, 0], [1.05, .88, 1]));
      r(BAHAN.logam, mulus(pipaT([[.3, 1.1, 2.5], [.48, 1.38, 2.75], [.5, 1.42, 3.2]], .09, .12, 10, 10), 0xb9c6d8), mulus(tabung(.055, .055, 2.7, 10), 0xd6deea, [0, .3, 4.25], [Math.PI / 2 + .33, 0, 0]), mulus(bulat(.13, 12), emas, [0, -.13, 5.5]), mulus(bulat(.1, 12), emas, [0, 1.7, -4.52]));
      r(BAHAN.kaca, mulus(new T.SphereGeometry(.72, 22, 8, Math.PI * 1.18, Math.PI * .64, .9, .72), 0x16335c, [0, .42, -.55], [.12, 0, 0], [1, .95, 1.15]));
    }));
    const c = new T.Mesh(new T.TorusGeometry(.42, .04, 8, 26), nyala(0xffa24a, 1.25)); c.position.set(0, -.13, 5.5); g.add(c); const b = new T.Group(); for (let i = 0; i < 3; i++) { const d = new T.Mesh(mulus(licin([[-.4, .02, .04], [-.2, .03, .2], [-.05, .04, .08]], 8, 2), 0xffd9a0), BAHAN.logam); d.rotation.set(Math.PI / 2, 0, 0); const k = new T.Group(); k.add(d); k.rotation.z = i * 2.094; b.add(k); } b.position.copy(c.position); g.add(b); gerak.push((t) => (b.rotation.z = -t * 22));
    api(-1.75, .06, 2.62, .17, 0x5ccbff); api(1.75, .06, 2.62, .17, 0x5ccbff);
    for (const s of [-1, 1]) { const h = new T.Mesh(new T.PlaneGeometry(3.1, .38), bSulur(1)); h.position.set(s * .885, .13, .75); h.rotation.set(0, s * Math.PI / 2, 0); g.add(h); const e = new T.Mesh(new T.PlaneGeometry(.9, .42), bSulur(.5)); e.position.set(s * 1.13, .98, 3.05); e.rotation.set(0, s * Math.PI / 2, 0); e.rotation.order = "ZYX"; e.rotation.z = s * -.42; g.add(e); }
  } else {
    g.add(...rakit("gubang", (r) => {
      const kayu = 0x7a3415, tua = 0x47190a, emas = 0xf2b544;
      r(BAHAN.lak, mulus(licin([[-6, .16, .2, 1.3], [-5.2, .6, .62, .86], [-3.8, 1.22, .94, .36], [-1.5, 1.72, 1.12, .04], [1.4, 1.8, 1.14, 0], [3.8, 1.4, 1, .2], [5.2, .8, .74, .62], [5.9, .22, .24, 1.06]], 26, 4), kayu), mulus(licin([[-4.8, .5, .2, 1.05], [-3, 1.08, .3, .68], [0, 1.4, .3, .5], [3, 1.2, .3, .58], [4.8, .6, .24, .94]], 18, 4), tua));
      r(BAHAN.logam, mulus(pipaT([[0, 1.25, -5.8], [0, 1.95, -6.35], [0, 2.95, -6.2], [0, 3.3, -5.5], [0, 2.9, -5.05], [0, 2.62, -5.35]], .2, .07, 30, 12), emas), mulus(pipaT([[0, 1.05, 5.7], [0, 1.7, 6.2], [0, 2.5, 6], [0, 2.7, 5.45]], .15, .05, 22, 10), emas), mulus(bulat(.14, 12), 0xff7a2e, [0, 2.62, -5.35]));
      for (let i = 0; i < 6; i++) r(BAHAN.logam, mulus(new T.ConeGeometry(.09, .42, 8), emas, [0, 1.75 + i * .27, -6.52 + Math.abs(i - 2) * .06], [1.15 - i * .32, 0, 0]));
      for (const s of [-1, 1]) { r(BAHAN.logam, mulus(pipa([[s * .1, 1.36, -5.8], [s * .5, .98, -4.4], [s * .82, .6, -2], [s * .88, .52, 1.4], [s * .66, .72, 3.9], [s * .14, 1.22, 5.8]], .07, 46, 8), emas)); r(nyala(0x4fe0a0, 1.5), mulus(pipa([[s * .66, .34, -3.7], [s * .81, .13, -2.3], [s * .915, 0, 0], [s * .9, .03, 1.8], [s * .74, .2, 3.7]], .036, 36, 6), 0xffffff)); r(BAHAN.lak, mulus(licin([[-1, .1, .1], [-.7, .36, .36], [.4, .44, .44], [1, .28, .28]], 16, 3), 0xe9eef6, [s * 1.12, -.1, 4.1])); r(BAHAN.logam, mulus(new T.TorusGeometry(.16, .045, 8, 20), 0xb9c6d8, [s * 1.12, -.1, 5.1])); }
      for (let i = 0; i < 3; i++) { const z = -2.7 + i * 1.75; r(BAHAN.lak, mulus(licin([[-.7, .3, .1], [.7, .3, .1]], 10, 2), 0xb98247, [0, .74, z + .1], [0, Math.PI / 2, 0]), mulus(licin([[0, .5, .42], [.3, .62, .5], [.62, .42, .38]], 14, 3), 0xe9eef6, [0, .76, z], [-Math.PI / 2, 0, 0]), mulus(bulat(.27, 16), 0xe9eef6, [0, 1.62, z], [0, 0, 0], [1, .86, 1])); r(BAHAN.kaca, mulus(new T.SphereGeometry(.28, 16, 6, Math.PI * 1.12, Math.PI * .76, 1.1, .6), 0x0b1c38, [0, 1.62, z - .01], [0, 0, 0], [1, .86, 1])); r(BAHAN.logam, mulus(new T.TorusGeometry(.21, .03, 6, 18), emas, [0, 1.38, z], [Math.PI / 2, 0, 0])); r(nyala(0x4fe0a0, 1.9), mulus(new T.TorusGeometry(.1, .018, 6, 14), 0xffffff, [0, 1.1, z + .27])); }
    }));
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const d = new T.Group(); d.add(...rakit("dayung" + s, (r) => { r(BAHAN.lak, mulus(tabung(.045, .045, 2.5, 8), 0xb98247, [s * .95, 0, 0], [0, 0, Math.PI / 2])); r(BAHAN.lak, mulus(licin([[-.5, .05, .1], [-.2, .07, .3], [.3, .06, .26], [.48, .04, .08]], 12, 3), 0x2f7d63, [s * 2.4, 0, 0], [0, Math.PI / 2, 0])); r(nyala(0x4fe0a0, 1.7), mulus(new T.TorusGeometry(.17, .022, 5, 20), 0xffffff, [s * 2.42, .035, 0], [Math.PI / 2, 0, 0], [2.3, 1, 1])); })); d.position.set(s * .62, .98, -2.95 + i * 1.75); g.add(d); gerak.push((t) => { const f = t * 5 + i * .5; d.rotation.set(0, Math.sin(f) * .5 * s, (-.4 + Math.cos(f) * .22) * s); }); }
    api(-1.12, -.1, 5.1, .15, 0x4fe0a0); api(1.12, -.1, 5.1, .15, 0x4fe0a0);
    for (const s of [-1, 1]) { const h = new T.Mesh(new T.PlaneGeometry(6, .4), bSulur(2)); h.position.set(s * .915, .2, .2); h.rotation.y = s * Math.PI / 2; g.add(h); }
  }
  const a = awak(tokoh); a.scale.setScalar(1.12); a.position.set(0, ces ? .66 : .72, ces ? .75 : 2.75); g.add(a); a.userData.gerak.forEach((f) => gerak.push(f));
  return g;
}

/* Lembuswana: digambar bebas sebagai penjaga dari logam emas */
export function lembuswana(tokoh, patung) {
  const g = new T.Group(), gerak = [], E = patung ? 0xe2bd72 : 0xf6a62c, K = patung ? 0xcaa257 : 0xb23a18, S = patung ? 0xd2ac60 : 0x148a99, pt = patung ? "p" : "", B = patung ? BAHAN.logam : BAHAN.logam; g.userData = { gerak, api: [], ekor: [] };
  g.add(...rakit("lembu" + pt, (r) => {
    r(B, mulus(licin([[-2, .8, 1, .42], [-1.2, 1.5, 1.72, .24], [-.2, 1.44, 1.56, .04], [1, 1.36, 1.42, 0], [1.8, 1.4, 1.46, .06], [2.4, .7, .8, .16]], 24, 4), E));
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) for (let j = 0; j < 3; j++) r(BAHAN.lak, mulus(bulat(.2, 10), (i + j) % 2 ? S : K, [s * (.62 + Math.sin(j * 1.1 + .5) * .12), .42 - j * .3, -1 + i * .44], [0, 0, s * (.6 - j * .5)], [.34, 1, 1]));
    r(B, mulus(licin([[-1, .5, .5, -.16], [-.6, .98, .92, -.06], [0, 1.22, 1.2, .04], [.5, 1.14, 1.16, .02], [.9, .7, .8, -.1]], 22, 4), E, [0, 1.4, -2.4]), mulus(licin([[-.5, 1, 1], [.5, 1.24, 1.3]], 20, 2), E, [0, .9, -1.75], [.6, 0, 0]));
    for (let i = 0; i < 15; i++) { const a = -.7 + i / 14 * (Math.PI + 1.4), c = Math.cos(a), n = Math.sin(a); r(BAHAN.lak, mulus(pipaT([[c * .56, 1.42 + n * .56, -2.05], [c * .95, 1.42 + n * .95, -1.86], [c * 1.22 + .1 * n, 1.42 + n * 1.22, -1.5]], .15, .02, 8, 8), i % 2 ? K : 0xe0691c)); }
    r(BAHAN.logam, mulus(tabung(.5, .6, .26, 22), 0xffc552, [0, 2.06, -2.35]), mulus(new T.LatheGeometry([[.5, 0], [.54, .12], [.4, .3], [.42, .42], [.26, .62], [.27, .72], [.1, 1], [.03, 1.35]].map((v) => new T.Vector2(...v)), 20), 0xffc552, [0, 2.18, -2.35])); for (let i = 0; i < 10; i++) { const a = i * .628; r(BAHAN.logam, mulus(new T.ConeGeometry(.1, .4, 8), i % 2 ? 0xffc552 : S, [Math.cos(a) * .52, 2.34, -2.35 + Math.sin(a) * .52])); }
    for (const s of [-1, 1]) { r(BAHAN.lak, mulus(pipaT([[s * .34, 1.12, -3], [s * .54, .86, -3.42], [s * .5, 1.06, -3.86], [s * .42, 1.34, -4]], .1, .025, 14, 10), 0xfff6e2)); r(B, mulus(daun(.8, .3, .3, .1, 5), E, [s * .5, 1.8, -2.2], [0, s > 0 ? 0 : Math.PI, 0]), mulus(daun(.62, .2, .24, .06, 5), K, [s * .52, 1.84, -2.23], [0, s > 0 ? 0 : Math.PI, 0])); r(BAHAN.logam, mulus(new T.TorusGeometry(.15, .03, 8, 18), 0xffc552, [s * .4, 1.6, -3.0], [0, s * .35, 0])); r(nyala(patung ? 0xffd27a : 0x5ccbff, patung ? .9 : 2.4), mulus(bulat(.11, 12), 0xffffff, [s * .4, 1.6, -3.01])); }
    r(B, mulus(pipaT([[0, 1.28, -3.15], [0, .86, -3.72], [0, .22, -3.95], [0, -.2, -4.34], [0, -.02, -4.78], [0, .32, -4.86]], .27, .11, 26, 12, .8), E)); for (let i = 0; i < 4; i++) r(BAHAN.logam, mulus(new T.TorusGeometry(.235 - i * .025, .025, 6, 18), 0xffc552, [0, 1.0 - i * .24, -3.52 - i * .12], [.75 + i * .22, 0, 0]));
    r(BAHAN.logam, mulus(new T.TorusGeometry(.74, .06, 8, 28), 0xffc552, [0, .72, -1.6], [.5, 0, 0], [1, 1.05, 1])); r(BAHAN.lak, mulus(new T.OctahedronGeometry(.17), S, [0, .1, -2.1]));
    r(B, mulus(pipaT([[0, .3, 2.2], [0, .8, 2.9], [0, 1.7, 3.1], [0, 2.35, 2.7]], .19, .07, 18, 10), K)); for (let i = 0; i < 5; i++) r(BAHAN.lak, mulus(pipaT([[0, 2.3, 2.7], [(i - 2) * .2, 2.7, 2.62], [(i - 2) * .26, 3.05 - Math.abs(i - 2) * .16, 2.95]], .1, .015, 8, 8), i % 2 ? 0xe0691c : K));
  }));
  for (const s of [-1, 1]) for (const z of [-1.2, 1.4]) { const k = new T.Group(); k.add(...rakit("kaki" + pt, (r) => { r(B, mulus(pipaT([[0, .1, 0], [0, -.4, .02], [0, -.9, 0]], .36, .2, 10, 12), E), mulus(pipaT([[0, -.85, 0], [0, -1.2, .06], [0, -1.55, 0]], .19, .15, 8, 10), K), mulus(licin([[-.44, .2, .16, -.04], [-.2, .4, .28], [.16, .4, .32]], 14, 3), E, [0, -1.6, -.05])); r(BAHAN.logam, mulus(new T.TorusGeometry(.2, .035, 8, 18), 0xffc552, [0, -.92, 0], [Math.PI / 2, 0, 0]), mulus(new T.ConeGeometry(.07, .42, 8), 0xfff6e2, [0, -1.22, .3], [1.9, 0, 0])); for (const q of [-.12, 0, .12]) r(BAHAN.lak, mulus(new T.ConeGeometry(.045, .2, 6), 0xfff6e2, [q, -1.66, -.52], [-1.7, 0, 0])); })); k.position.set(s * .58, -.22, z); g.add(k); if (!patung) gerak.push((t) => (k.rotation.x = Math.sin(t * 9 + (z > 0 ? 1.7 : 0) + s * .35) * .55)); }
  for (const s of [-1, 1]) {
    const w = new T.Group(); w.add(...rakit("sayap" + s + pt, (r) => { for (let b = 0; b < 2; b++) for (let i = 0; i < (b ? 6 : 8); i++) { const p = (b ? 2.1 : 3.6) - i * (b ? .18 : .27), a = .95 - i * (b ? .24 : .2), f = mulus(licin([[0, .06, .26], [p * .45, .1, .62], [p * .8, .08, .58], [p, .03, .1]], 10, 3), b ? (i % 2 ? S : 0xffb63a) : (i % 2 ? K : E), [0, 0, 0], [0, s * Math.PI / 2, 0]); f.applyMatrix4(new T.Matrix4().makeRotationZ(s * a)); f.translate(0, 0, i * .05 - b * .16); r(b ? BAHAN.lak : B, f); if (!patung && !b) r(nyala(0x5ccbff, 1.5), mulus(kotak(p * .5, .045, .03), 0xffffff, [s * Math.cos(a) * p * .62, Math.sin(a) * p * .62, i * .05 + .075], [0, 0, s * a])); } r(BAHAN.logam, mulus(bulat(.26, 14), 0xffc552, [0, 0, -.1])); }));
    w.position.set(s * .62, .78, -.55); g.add(w); if (!patung) gerak.push((t) => (w.rotation.z = s * (Math.sin(t * 5) * .3 + .05))); else w.rotation.z = s * .35;
  }
  if (patung) return g;
  if (tokoh) { const a = awak(tokoh); a.scale.setScalar(.86); a.position.set(0, .84, .62); g.add(a); a.userData.gerak.forEach((f) => gerak.push(f)); }
  g.userData.ekor.push([-2.6, 1.6, .2, 0x5ccbff], [2.6, 1.6, .2, 0x5ccbff]); g.position.y = .9; const luar = new T.Group(); luar.userData = g.userData; g.userData = {}; luar.add(g); return luar;
}

/* ---------- pesut ---------- */
export function pesut() {
  const g = new T.Group(); g.add(...rakit("pesut", (r) => { const a = 0x8fa3bd, b = 0x6f849f; r(BAHAN.lak, mulus(licin([[-1.62, .36, .42, .12], [-1.35, .86, .92, .16], [-.7, 1.1, 1.12, .06], [.3, .98, .98, 0], [1.2, .5, .54, .04], [2, .16, .2, .1]], 22, 4), a), mulus(licin([[-1.2, .7, .3, -.3], [-.3, .84, .3, -.42], [.8, .5, .2, -.3]], 16, 3), 0xdfe8f3), mulus(pipaT([[0, .5, .1], [0, .74, .42], [0, .72, .66]], .16, .03, 8, 8), b)); for (const s of [-1, 1]) { r(BAHAN.lak, mulus(daun(.95, .26, -.1, .25, 5), b, [s * .4, -.2, -.6], [0, s > 0 ? -.5 : Math.PI + .5, 0]), mulus(daun(.85, .28, .02, .05, 5), b, [0, .1, 1.95], [0, s > 0 ? -.55 : Math.PI + .55, 0])); r(BAHAN.kaca, mulus(bulat(.06, 8), 0x0a1018, [s * .42, .26, -1.12])); } }));
  return g;
}

/* ---------- bot: rangka gelap bermata menyala ---------- */
export function buatBot(j) {
  const g = new T.Group(), gerak = []; g.userData = { gerak }; const baja = 0x2c3a5c, tua = 0x151e36, perak = 0xb9c6d8;
  const mata = (r, w, x, y, z, k = 1) => r(nyala(w, 2.4), ...[-1, 1].map((s) => mulus(licin([[-.17, .03, .05], [0, .05, .13], [.17, .03, .05]], 8, 2), 0xffffff, [x + s * .26 * k, y, z], [0, Math.PI / 2, s * -.32], k)));
  if (j === "hoaks") {
    g.add(...rakit("hoaks", (r) => { r(BAHAN.lak, mulus(new T.LatheGeometry([[.3, 0], [.42, .5], [.62, 1], [.98, 1.45], [1.34, 1.72], [1.4, 1.78], [1.32, 1.76]].map((v) => new T.Vector2(...v)), 28), 0xd23b2c, [0, 0, -.05], [Math.PI / 2, 0, 0]), mulus(new T.LatheGeometry([[1.3, 1.75], [.9, 1.42], [.55, 1], [.3, .4], [.02, .3]].map((v) => new T.Vector2(...v)), 28), 0x3a0c0a, [0, 0, -.05], [Math.PI / 2, 0, 0])); r(BAHAN.logam, mulus(new T.TorusGeometry(1.38, .07, 8, 34), perak, [0, 0, 1.72]), mulus(new T.TorusGeometry(.5, .06, 8, 24), perak, [0, 0, .5])); r(BAHAN.badan, mulus(licin([[-1.1, .3, .3], [-.7, .92, .88], [-.1, 1.02, .96], [.2, .7, .7]], 20, 4), baja)); r(BAHAN.badan, mulus(licin([[-.4, .06, .1], [0, .1, .62], [.5, .04, .1]], 10, 3), tua, [0, .74, -.55], [.5, 0, 0]));
      for (const s of [-1, 1]) { r(BAHAN.badan, mulus(licin([[-.3, .5, .12], [.4, .3, .08]], 10, 2), tua, [s * .86, 0, -.4], [0, 0, s * .3]), mulus(tabung(.16, .2, .5, 12), tua, [s * 1.18, -.12, -.4], [Math.PI / 2, 0, 0])); r(nyala(0xff6b57, 1.8), mulus(new T.TorusGeometry(.15, .03, 6, 16), 0xffffff, [s * 1.18, -.12, -.12])); } r(nyala(0xff6b57, 1.8), mulus(new T.TorusGeometry(1.26, .035, 6, 32), 0xffffff, [0, 0, 1.79])); mata(r, 0xffd0c4, 0, .56, .1, .9); }));
    const m = new T.Mesh(bulat(.3, 14), nyala(0xff6b57, 2.2)); m.position.z = .75; const p = pendar(0xff6b57, 2.6, .55); p.position.z = 1.2; g.add(m, p); const gel = [0, 1, 2].map((i) => { const c = new T.Mesh(new T.TorusGeometry(1.2, .03, 5, 26), new T.MeshBasicMaterial({ color: new T.Color(0xff6b57).multiplyScalar(1.5), transparent: true, blending: T.AdditiveBlending, depthWrite: false })); g.add(c); return c; }); gerak.push((t) => { g.rotation.y = Math.sin(t * .9) * .5; m.scale.setScalar(1 + Math.sin(t * 12) * .25); gel.forEach((c, i) => { const u = (t * .9 + i / 3) % 1; c.position.z = 1.8 + u * 2.2; c.scale.setScalar(1 + u * .7); c.material.opacity = (1 - u) * .55; }); });
  } else if (j === "kembar") {
    const kub = [-1, 1].map((s) => { const k = new T.Group(); k.add(...rakit("kembar", (r) => { r(BAHAN.lak, mulus(licin([[-.58, .86, .86, 0, .3], [-.5, 1.1, 1.1, 0, .3], [.5, 1.1, 1.1, 0, .3], [.58, .86, .86, 0, .3]], 28, 1), 0x1c7a5b)); r(BAHAN.badan, mulus(licin([[-.05, .84, .7, 0, .35], [.05, .78, .64, 0, .35]], 24, 1), 0x07231c, [0, .02, .58])); for (const a of [-1, 1]) for (const b of [-1, 1]) r(BAHAN.logam, mulus(bulat(.1, 10), perak, [a * .47, b * .47, .5])); mata(r, 0xa9ffd9, 0, .1, .64, .72); r(nyala(0x4fe0a0, 1.8), mulus(kotak(.34, .05, .03), 0xffffff, [0, -.18, .65])); })); k.position.x = s * 1; g.add(k); return k; });
    g.add(...rakit("kembar-s", (r) => { r(BAHAN.logam, mulus(tabung(.09, .09, 1.2, 10), perak, [0, 0, 0], [0, 0, Math.PI / 2])); r(nyala(0x4fe0a0, 1.9), mulus(new T.TorusGeometry(.2, .04, 6, 18), 0xffffff, [0, 0, 0], [0, Math.PI / 2, 0])); })); const p = pendar(0x4fe0a0, 4.4, .3); g.add(p); gerak.push((t) => kub.forEach((k, i) => { k.position.y = Math.sin(t * 3 + i * Math.PI) * .22; k.rotation.set(Math.sin(t * 1.7 + i) * .2, Math.sin(t * 1.3) * .35, 0); }));
  } else if (j === "satuan") {
    const b = new T.Group(); b.add(...rakit("satuan", (r) => { r(BAHAN.logam, mulus(tabung(1.18, 1.18, .42, 6), 0xd99a22, [0, 0, 0], [Math.PI / 2, 0, 0]), mulus(new T.TorusGeometry(1.2, .12, 8, 6), 0xffcb4a)); r(BAHAN.badan, siap(tabung(.96, .96, .46, 6), 0x2a1d08, [0, 0, 0], [Math.PI / 2, 0, 0])); r(nyala(0xffcb4a, 1.6), mulus(new T.TorusGeometry(.94, .03, 5, 6), 0xffffff, [0, 0, .25]), mulus(new T.TorusGeometry(.94, .03, 5, 6), 0xffffff, [0, 0, -.25])); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; r(BAHAN.logam, mulus(bulat(.12, 10), perak, [Math.cos(a) * 1.24, Math.sin(a) * 1.24, 0])); } }));
    for (const [t, z, r] of [["%", .27, 0], ["poin", -.27, Math.PI]]) { const { t: tx, a } = tTulis(t, { warna: "#ffe9b0", uk: 96 }); const p = new T.Mesh(new T.PlaneGeometry(1.25, 1.25 / a), new T.MeshBasicMaterial({ map: tx, color: new T.Color(1.5, 1.4, 1.1), transparent: true, depthWrite: false })); p.position.z = z; p.rotation.y = r; b.add(p); }
    g.add(b); const o = new T.Mesh(new T.TorusGeometry(1.75, .03, 5, 40), nyala(0xffcb4a, 1.4)); o.rotation.x = 1.25; g.add(o); const st = [0, 1].map(() => { const k = new T.Mesh(bulat(.13, 10), nyala(0xffe2a0, 2)); g.add(k); return k; }); gerak.push((t) => { b.rotation.y = Math.PI * Math.round(t * .45) + Math.sin(t * 1.3) * .35; o.rotation.z = t; st.forEach((k, i) => { const a = t * 2.2 + i * Math.PI; k.position.set(Math.cos(a) * 1.75, Math.sin(a) * 1.75 * .31, Math.sin(a) * 1.66); }); });
  } else {
    const V = []; { const p = new T.IcosahedronGeometry(1, 0).attributes.position, k = new Set(); for (let i = 0; i < p.count; i++) { const q = [p.getX(i), p.getY(i), p.getZ(i)].map((x) => x.toFixed(2)).join(); if (!k.has(q)) { k.add(q); V.push(new T.Vector3().fromBufferAttribute(p, i).normalize()); } } }
    const b = new T.Group(); b.add(...rakit("pencilan", (r) => { r(BAHAN.lak, mulus(bulat(.92, 24), 0x17527f)); for (const v of V) { const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v), c = mulus(new T.ConeGeometry(.17, .95, 12), 0xdff3ff), d = mulus(new T.TorusGeometry(.22, .05, 6, 16), perak, [0, 0, 0], [Math.PI / 2, 0, 0]); c.applyQuaternion(q); d.applyQuaternion(q); c.translate(v.x * 1.3, v.y * 1.3, v.z * 1.3); d.translate(v.x * .92, v.y * .92, v.z * .92); r(BAHAN.logam, c, d); } })); g.add(b);
    g.add(...rakit("pencilan-m", (r) => { r(BAHAN.badan, mulus(licin([[-.1, .8, .5, 0, .6], [.08, .7, .42, 0, .6]], 20, 1), 0x071a2b, [0, 0, .9])); mata(r, 0xbfeaff, 0, 0, 1, .8); })); const p = pendar(0x5ccbff, 5, .45); g.add(p); const c = new T.Mesh(new T.TorusGeometry(1.5, .03, 5, 36), nyala(0x5ccbff, 1.6)); g.add(c); gerak.push((t) => { b.rotation.set(t * 1.2, t * .8, 0); c.rotation.set(t * 1.5, t * .9, 0); });
  }
  return g;
}

/* ---------- bos GALAT ---------- */
export function buatGalat() {
  const g = new T.Group(), gerak = [], pelat = []; g.userData = { gerak, pelat }; const M = 0xff3b3b;
  const inti = new T.Group(); inti.add(...rakit("inti", (r) => { r(nyala(M, 1.7), mulus(bulat(1.55, 28), 0xffffff, [0, 0, 0], [0, 0, 0], [1, 1, .7])); r(BAHAN.kaca, mulus(licin([[-.12, .1, 1.7], [0, .5, 2.3], [.12, .1, 1.7]], 16, 3), 0x1a0306, [0, 0, 1.12], [0, 0, 0])); r(nyala(0xffd9a0, 2.4), mulus(licin([[-.03, .04, 1], [.03, .1, 1.3]], 10, 2), 0xffffff, [0, 0, 1.3])); })); g.add(inti); g.userData.inti = inti;
  const rangka = new T.Group(); rangka.add(...rakit("rangka", (r) => { r(BAHAN.badan, mulus(new T.TorusGeometry(3.1, .5, 14, 44), 0x1a2338)); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, c = Math.cos(a), n = Math.sin(a), b = i % 3 === 0; r(BAHAN.badan, mulus(licin([[-.8, .5, .7], [0, .95, 1.1], [.9, .4, .5]], 14, 3), b ? 0x3a4668 : 0x242f4c, [c * 3.1, n * 3.1, .35], [Math.PI / 2, 0, a - Math.PI / 2])); r(BAHAN.logam, mulus(pipaT([[c * 3.5, n * 3.5, .2], [c * 4.2 - n * .3, n * 4.2 + c * .3, .5], [c * (b ? 5.4 : 4.7) - n * .9, n * (b ? 5.4 : 4.7) + c * .9, 1]], b ? .3 : .2, .03, 10, 9), b ? 0xd23b2c : 0x8492ac)); r(nyala(M, 1.7), mulus(new T.TorusGeometry(.2, .04, 6, 16), 0xffffff, [c * 3.1, n * 3.1, .95])); } r(BAHAN.logam, mulus(new T.TorusGeometry(2.3, .13, 10, 44), 0x8492ac, [0, 0, .3])); r(nyala(M, 1.5), mulus(new T.TorusGeometry(2.05, .05, 6, 44), 0xffffff, [0, 0, .5])); })); g.add(rangka); gerak.push((t) => (rangka.rotation.z = t * .25));
  g.userData.cincin = [5.7, 6.6].map((r, i) => { const c = new T.Mesh(new T.TorusGeometry(r, .06, 6, 80, Math.PI * (i ? 1.3 : 1.65)), nyala(M, 1.5)); g.add(c); gerak.push((t) => { c.rotation.z = t * (i ? -.7 : .5); c.rotation.x = Math.sin(t * .6 + i) * .35; }); return c; });
  for (const s of [-1, 1]) { const a = new T.Group(); a.add(...rakit("lengan" + s, (r) => { r(BAHAN.badan, mulus(pipaT([[0, 0, 0], [s * 1.2, -1.5, 0], [s * 2.8, -1.7, .4], [s * 3.6, -.9, 1.2]], .42, .26, 20, 12), 0x2c3a5c)); for (let i = 0; i < 5; i++) r(BAHAN.logam, mulus(bulat(.36 - i * .03, 12), 0x8492ac, [s * (.5 + i * .72), -.8 - Math.sin(i * .75) * .85, i * .18])); r(BAHAN.lak, mulus(new T.LatheGeometry([[.3, 0], [.5, .5], [1, 1.1], [1.15, 1.3], [1.02, 1.25], [.4, .5]].map((v) => new T.Vector2(...v)), 22), 0xa82a22, [s * 3.7, -.8, 1.1], [Math.PI / 2, 0, 0])); r(BAHAN.logam, mulus(new T.TorusGeometry(1.12, .07, 8, 26), 0xb9c6d8, [s * 3.7, -.8, 2.38])); })); const b = new T.Mesh(bulat(.4, 14), nyala(0xff6b57, 2.2)), p = pendar(0xff6b57, 3.4, .6); b.position.set(s * 3.7, -.8, 1.9); p.position.set(s * 3.7, -.8, 2.6); a.add(b, p); a.position.set(s * 2.9, -.9, 0); g.add(a); gerak.push((t) => (a.rotation.z = Math.sin(t * 1.4 + s) * .18)); }
  for (let i = 0; i < 9; i++) { const k = papanTulis("0719?%!48"[i], 1.05, { warna: "#ff8f7f", uk: 80 }); k.material.opacity = .85; g.add(k); gerak.push((t) => { const a = t * -.4 + i * .698; k.position.set(Math.cos(a) * 7.7, Math.sin(a) * 7.7, Math.sin(t * 2 + i) * .8); k.visible = Math.sin(t * 9 + i * 5) > -.82; }); }
  ["rotan", "gasing", "logo", "sumpit"].forEach((id, i) => { const p = new T.Group(); p.add(...rakit("pelat-" + id, (r) => { r(BAHAN.badan, mulus(tabung(1.3, 1.3, .3, 6), 0x202a44, [0, 0, 0], [Math.PI / 2, 0, 0])); r(BAHAN.logam, mulus(new T.TorusGeometry(1.32, .12, 8, 6), 0x8492ac)); r(nyala(WARNA[id], 1.9), mulus(new T.TorusGeometry(1.12, .07, 6, 6), 0xffffff, [0, 0, .16])); }), pendar(WARNA[id], 5, .4)); const l = lambang(id, 1.8); l.position.z = .5; p.add(l); g.add(p); p.userData = { id, i }; pelat.push(p); });
  gerak.push((t) => pelat.forEach((p) => { const a = t * .55 + p.userData.i * Math.PI / 2; p.position.set(Math.cos(a) * 4.5, Math.sin(a) * 4.5, 1.7); }));
  g.add(pendar(M, 24, .38)); return g;
}
