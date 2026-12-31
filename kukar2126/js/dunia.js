import * as T from "three";
import { siap, mulus, gabung, gradasi, badan, licin, daun, kotak, tabung, bola, bulat, pipa, pipaT, BAHAN, U, nyala, pendar, papanTulis, lembuswana, TEKUK_GLSL, LENGKUNG, tPudar } from "./model.js";
import { TAHAP, PAPAN } from "./isi.js";

const acak = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const BISING = `
float ac(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float bs(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ac(i),ac(i+vec2(1,0)),f.x),mix(ac(i+vec2(0,1)),ac(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return bs(p)*.5+bs(p*2.1+3.7)*.27+bs(p*4.3+9.1)*.15+bs(p*8.7)*.08;}`;
const PJ = 80, NB = 5;                                         /* panjang satu ruas tepian, jumlah ruas */

/* gumpalan daun: bola yang dibuat bergelombang, bayangannya setengah lembut */
function gumpal(r, d, warna, p, benih = 1, s = [1, 1, 1]) {
  const g = siap(bola(r, d), warna), a = g.attributes.position, v = new T.Vector3(); for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); const k = 1 + (Math.sin(v.x * 2.3 / r * 1.7 + benih) * Math.cos(v.y * 2.9 / r + benih * 2) + Math.sin(v.z * 3.1 / r + benih * 3) + Math.sin(v.x * 7.1 / r + v.y * 5.3 / r + benih) * .5) * .1; v.multiplyScalar(k); a.setXYZ(i, v.x * s[0], v.y * s[1], v.z * s[2]); }
  g.computeVertexNormals(); const n = g.attributes.normal, q = new T.Vector3(); for (let i = 0; i < a.count; i++) { q.fromBufferAttribute(a, i).normalize(); v.fromBufferAttribute(n, i).lerp(q, .34).normalize(); n.setXYZ(i, v.x, v.y, v.z); } g.translate(...p); return g;
}
const perBahan = (fn) => { const H = new Map(); fn((m, ...L) => { if (!H.has(m)) H.set(m, []); H.get(m).push(...L); }); return [...H].map(([m, L]) => [gabung(L), m]); };

export class Dunia {
  constructor(adegan, gambar, hemat) {
    this.a = adegan; this.g = gambar; this.hemat = hemat; this.jarak = 0; this.t = 0; this.lebar = 17; this.lebarTuju = 17; this.tanda = []; this.aur = 0;
    this.w = {}; for (const k of ["atas", "tengah", "ufuk", "surya", "air", "hutan"]) this.w[k] = new T.Color(TAHAP[0].langit[k]);
    this.tuju = TAHAP[0].langit; this.arah = new T.Vector3(...TAHAP[0].langit.arah).normalize();
    this.rt = new T.WebGLRenderTarget(512, 288, { type: T.HalfFloatType }); this.kc = new T.PerspectiveCamera(); this.mp = new T.Matrix4();
    this.u = { uAtas: { value: this.w.atas }, uTengah: { value: this.w.tengah }, uUfuk: { value: this.w.ufuk }, uSurya: { value: this.w.surya }, uArah: { value: this.arah }, uAir: { value: this.w.air }, uHutan: { value: this.w.hutan }, uT: { value: 0 }, uJ: { value: 0 }, uGalat: { value: 0 }, uAurora: { value: 0 }, uMalam: { value: 0 }, uLebar: { value: 17 }, uLengkung: LENGKUNG, uPemain: { value: new T.Vector3() }, tPantul: { value: this.rt.texture }, uMP: { value: this.mp }, uPantul: { value: 0 } };
    adegan.fog = new T.FogExp2(this.w.ufuk, .0068);
    this.hemi = new T.HemisphereLight(0xffffff, 0x223344, 1.05); this.surya = new T.DirectionalLight(0xffffff, 2.3); this.isian = new T.DirectionalLight(0xcfe6ff, 1.05); this.isian.position.set(5, 9, 12);
    const sh = this.surya.shadow; sh.mapSize.set(2048, 2048); sh.camera.left = -62; sh.camera.right = 62; sh.camera.top = 46; sh.camera.bottom = -46; sh.camera.near = 1; sh.camera.far = 260; sh.bias = -.0006; sh.normalBias = .35; sh.intensity = .82; this.surya.target.position.set(0, 0, -44);
    adegan.add(this.hemi, this.surya, this.surya.target, this.isian);
    this.langit(); this.air(); this.tepian(); this.kunang(); this.udara(); this.burung(); this.kabutAir(); this.lingkungan();
  }
  langit() {
    const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: this.u,
      vertexShader: "varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `uniform vec3 uAtas,uTengah,uUfuk,uSurya,uArah;uniform float uT,uGalat,uJ,uAurora,uMalam;varying vec3 vP;${BISING}
      void main(){vec3 d=normalize(vP);float h=d.y;float az=atan(d.x,-d.z);
        vec3 c=mix(uUfuk,uTengah,smoothstep(-.02,.26,h));c=mix(c,uAtas,smoothstep(.16,.74,h));
        float s=max(dot(d,uArah),0.);float ml=step(.3,uAurora);
        c+=uSurya*(pow(s,320.)*.8+pow(s,24.)*.3+pow(s,5.)*.14)*(1.-.5*uMalam);
        float ck=smoothstep(.9974,.9981,s);vec3 cs=uSurya*mix(1.9,1.25-.38*smoothstep(.45,.62,fb((d.xy-uArah.xy)*42.+3.)),ml);c=mix(c,cs,ck);
        vec2 q=vec2(az,h)*150.;float b=step(.988,ac(floor(q)))*smoothstep(.14,.5,h)*smoothstep(.24,.02,length(fract(q)-.5));c+=vec3(.8,.9,1.)*b*(.8+.6*sin(uT*2.+ac(floor(q)+4.)*40.))*(.5+ml);
        if(uAurora>.01){float g1=fb(vec2(az*2.2+uT*.03,2.)),g2=bs(vec2(az*26.+g1*14.+uT*.25,h*2.));float t1=smoothstep(.12+g1*.24,.2+g1*.24,h)*exp(-max(0.,h-.18-g1*.24)*5.2);c+=(mix(vec3(.1,.95,.7),vec3(.25,.45,1.),smoothstep(.2,.7,h)))*t1*(.35+.65*g2)*smoothstep(.24,.56,g1)*uAurora*1.05;}
        vec2 ap=vec2(az*2.8+uT*.006,h*11.-uT*.004);float aw=fb(ap),a2=fb(ap+normalize(vec2(uArah.x-az,(uArah.y-h)*3.)+1e-3)*.16);float am=smoothstep(.44,.82,aw)*smoothstep(.015,.11,h)*(1.-smoothstep(.34,.7,h));
        float tr=clamp((aw-a2)*4.5+.35,0.,1.);vec3 wa=mix(uTengah*.62,mix(uUfuk,uSurya,.55)*1.15,tr*(.45+.55*pow(s,2.)));c=mix(c,wa,am*.8);c+=uSurya*am*pow(s,16.)*.5;
        for(int i=0;i<3;i++){float f=float(i);float r=.062-.02*f+(fb(vec2(az*(3.1+f*2.2)+f*7.+uJ*.00012*(1.+f),1.7+f))-.45)*(.17-.045*f);
          float k=smoothstep(r+.0025,r-.0025,h);vec3 gb=mix(uUfuk*.8+uTengah*.14,uAtas*1.25+uTengah*.14,.18+.33*f);gb+=uUfuk*smoothstep(r-.05,r-.14,h)*.25;c=mix(c,gb,k*(.75+.12*f));}
        c=mix(c,vec3(.62,.05,.08)*(.32+h)+c*.32,uGalat*.66*(.8+.2*sin(uT*3.+h*40.)));
        c+=vec3(1.,.25,.2)*uGalat*step(.985,ac(vec2(floor(uT*9.),floor(h*60.))))*.25*smoothstep(.0,.1,h);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
    this.kubah = new T.Mesh(new T.SphereGeometry(420, 40, 24), m); this.kubah.renderOrder = -10; this.a.add(this.kubah);
  }
  air() {
    const g = new T.PlaneGeometry(260, 420, 20, 90); g.rotateX(-Math.PI / 2); g.translate(0, 0, -190);
    const m = new T.ShaderMaterial({ uniforms: this.u, vertexShader: `uniform vec2 uLengkung;uniform mat4 uMP;varying vec3 vW;varying vec4 vQ;varying float vJr;void main(){vW=position;vQ=uMP*vec4(position,1.);vec4 mvPosition=modelViewMatrix*vec4(position,1.);vJr=length(mvPosition.xyz);${TEKUK_GLSL}gl_Position=projectionMatrix*mvPosition;}`,
      fragmentShader: `uniform vec3 uAtas,uTengah,uUfuk,uSurya,uArah,uAir,uHutan,uPemain;uniform sampler2D tPantul;uniform float uT,uJ,uGalat,uLebar,uPantul,uMalam;varying vec3 vW;varying vec4 vQ;varying float vJr;${BISING}
      void main(){vec2 p=vec2(vW.x,vW.z-uJ);float dk=1.-smoothstep(20.,170.,vJr);
        float w0=bs(p*.11+uT*.07)*6.283;vec2 g2=vec2(0.);float n0=0.;
        #define GLB(D,A,W) {vec2 dd=normalize(D);float ph=dot(p,dd)*W+uT*sqrt(W)*2.1+w0;g2+=dd*W*A*cos(ph);n0+=A*W*sin(ph);}
        GLB(vec2(.35,1.),.036,.9) GLB(vec2(-.6,1.),.024,1.7) GLB(vec2(.9,.7),.014,2.9) GLB(vec2(-.2,1.),.010,4.7)
        float nr=smoothstep(60.,8.,vJr);if(nr>0.){float b2=bs(p*vec2(2.6,1.3)+vec2(-uT*.9,uT*1.7))-.5,b3=bs(p*vec2(1.2,3.)+vec2(uT*.7,uT*.6)+9.)-.5,b4=bs(p*vec2(6.1,3.7)+vec2(uT*1.1,-uT*1.9))-.5;g2+=(vec2(b2,b3)*.15+vec2(b4,-b4)*.07)*nr;}
        float bt=bs(p*vec2(1.6,.8)+vec2(uT*.5,uT*1.3))-.5;g2+=vec2(bt,bt*.8)*.1;
        /* riak melingkar di bawah kendaraan */
        vec2 dp=vec2(vW.x-uPemain.x,(vW.z-uPemain.z-1.)*.6);float rp=length(dp),dh=1.-smoothstep(1.,7.,uPemain.y);g2+=normalize(dp+1e-4)*sin(rp*5.2-uT*13.)*.2*exp(-rp*.55)*dh;
        vec3 n=normalize(vec3(-g2.x*dk*.85,1.,-g2.y*dk*.85));
        vec3 v=normalize(cameraPosition-vW);float f=pow(1.-max(dot(n,v),0.),3.);f=.12+.82*f;
        vec3 r=reflect(-v,n);float h=max(r.y,0.);vec3 sk=mix(uUfuk,uTengah,smoothstep(0.,.3,h));sk=mix(sk,uAtas,smoothstep(.2,.8,h));
        if(uPantul>.5){vec2 uv=vQ.xy/vQ.w;vec2 ds=vec2(g2.x*.085,-abs(g2.y)*.05-g2.y*.09);sk=(texture2D(tPantul,uv+ds).rgb*2.+texture2D(tPantul,uv+ds*1.7+vec2(0.,.008)).rgb+texture2D(tPantul,uv+ds*.4-vec2(0.,.01)).rgb)*.25;f=min(1.,f*1.12+.06);}
        float s=max(dot(r,uArah),0.);
        vec3 dl=uAir+uHutan*.05;vec3 c=mix(dl,sk*.94,f);c+=uSurya*(pow(s,220.)*1.3+pow(s,26.)*.16)*(1.-.6*uMalam);
        c+=mix(uTengah,uSurya,.6)*smoothstep(.06,.15,n0+bt*.08)*.1*dk;
        c=mix(c,uHutan*.55,(1.-uPantul)*smoothstep(uLebar-9.,uLebar+1.,abs(vW.x)+g2.x*9.)*.62);
        /* buih di tepi */
        float tb=abs(vW.x)+(bs(p*.23)-.5)*2.4;float bh=smoothstep(uLebar-1.4,uLebar+.6,tb)*smoothstep(.52,.72,bs(p*vec2(2.4,1.1)+vec2(sin(uT*.8)*.6,uT*.25))+sin(uT*.9+p.y*.3)*.07);c=mix(c,mix(uUfuk,vec3(1.),.45)*.72,bh*.5*dk);
        float g=abs(fract(vW.x/6.5+.5)-.5)*6.5;float gl0=smoothstep(.55,.62,fract(p.y*.05+floor(vW.x/6.5+.5)*.37))*(1.-smoothstep(uLebar-4.,uLebar,abs(vW.x)));float gr=smoothstep(.06,.0,g)*gl0,gs=smoothstep(.9,.0,g)*gl0;
        c+=mix(vec3(.18,.75,.95),vec3(1.,.16,.16),uGalat)*(gr*.75+gs*.07)*dk;
        float tp=smoothstep(uLebar+2.8,uLebar-.6,abs(vW.x)+n0*3.);c=mix(mix(uAir*1.6+uHutan*.12,uUfuk,.2),c,tp);
        float by=length(vec2(vW.x-uPemain.x,(vW.z-uPemain.z)*.45));c*=1.-.5*smoothstep(3.,.3,by)*dh;
        float kb=1.-exp(-vJr*vJr*.000034);c=mix(c,mix(uUfuk,vec3(.5,.06,.07),uGalat*.6),kb);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
    m.onBeforeCompile = () => {}; const w = new T.Mesh(g, m); w.frustumCulled = false; w.layers.set(1); this.a.add(w); this.mAir = w;
  }
  /* pantulan: pemandangan digambar sekali lagi dari kamera yang dicerminkan di permukaan air */
  pantulkan(kam, uk) {
    const g = this.g, c = this.kc, w = Math.max(64, Math.round(uk.x)), h = Math.max(64, Math.round(uk.y)); if (this.rt.width !== w || this.rt.height !== h) this.rt.setSize(w, h);
    kam.updateMatrixWorld(); const e = kam.matrixWorld.elements, p = c.position.set(e[12], -e[13], e[14]), d = new T.Vector3(-e[8], e[9], -e[10]); c.up.set(e[4], -e[5], e[6]); c.lookAt(p.x + d.x, p.y + d.y, p.z + d.z); c.near = kam.near; c.far = kam.far; c.updateMatrixWorld(); c.projectionMatrix.copy(kam.projectionMatrix);
    this.mp.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    const bd = new T.Plane(new T.Vector3(0, 1, 0), .05).applyMatrix4(c.matrixWorldInverse), k = new T.Vector4(bd.normal.x, bd.normal.y, bd.normal.z, bd.constant), m = c.projectionMatrix.elements, q = new T.Vector4((Math.sign(k.x) + m[8]) / m[0], (Math.sign(k.y) + m[9]) / m[5], -1, (1 + m[10]) / m[14]); k.multiplyScalar(2 / k.dot(q)); m[2] = k.x; m[6] = k.y; m[10] = k.z + 1; m[14] = k.w;
    const lx = LENGKUNG.value.x, ly = LENGKUNG.value.y, au = g.shadowMap.autoUpdate; LENGKUNG.value.set(0, 0); g.shadowMap.autoUpdate = false; g.setRenderTarget(this.rt); g.clear(); g.render(this.a, c); g.setRenderTarget(null); g.shadowMap.autoUpdate = au; LENGKUNG.value.set(lx, ly);
  }
  setMutu(n) { this.u.uPantul.value = n >= 1 ? 1 : 0; const b = n >= 3; if (this.surya.castShadow !== b) { this.surya.castShadow = b; this.g.shadowMap.enabled = b; this.a.traverse((o) => { if (o.material) o.material.needsUpdate = true; }); } }
  tepian() {
    const h = this.hemat, D = h ? 1 : 2, btg = 0x4a372b, dn = BAHAN.daun;
    const mahkota = (y, w) => [gumpal(2.15, D, w[0], [0, y, 0], 1), gumpal(1.55, 1, w[1], [1.45, y - 1, .6], 2), gumpal(1.5, 1, w[2], [-1.45, y - 1.1, -.3], 3), gumpal(1.3, 1, w[1], [.35, y + 1.45, .4], 4), gumpal(1.4, 1, w[2], [.1, y - 1.7, 1.25], 5), gumpal(1.25, 1, w[0], [-.5, y - .9, -1.5], 6)];
    const pohon = [
      gabung([gradasi(mulus(pipaT([[0, -.2, 0], [.1, 1.2, 0], [0, 2.6, .1], [0, 4, 0]], .42, .2, 6, 7), btg), .5, 1.1), gradasi(gabung(mahkota(4.9, [0x3f8f55, 0x66b568, 0x2c6e49])), .42, 1.35)]),
      gabung([...Array.from({ length: 9 }, (_, i) => { const a = i * .698 + (i % 2) * .3; return gradasi(siap(daun(3.4 + (i % 3) * .5, .42, 3.4 - (i % 2), 3 + (i % 3) * .5, 6), i % 2 ? 0x6fbd6c : 0x3f8f58, [0, .2, 0], [0, a, 0]), .5, 1.2); })]),
      gabung([gradasi(mulus(pipaT([[0, -.2, 0], [.15, 3, .1], [-.05, 6, 0], [0, 8, 0]], .5, .2, 8, 7), 0x7b6a5b), .5, 1.1), gradasi(gabung(mahkota(8.9, [0x35804f, 0x5aa965, 0x265f42])), .42, 1.35)]),
      gradasi(gabung([gumpal(1.15, 1, 0x3f8f55, [0, .55, 0], 1, [1.4, .85, 1.1]), gumpal(.85, 1, 0x67b768, [1.15, .45, .4], 2), gumpal(.8, 1, 0x2f7048, [-1.15, .35, .3], 3), ...Array.from({ length: 5 }, (_, i) => siap(daun(1.5, .1, 2.2, 1.1, 4), 0x8fd07a, [Math.cos(i * 1.9) * 1.2, .1, Math.sin(i * 1.9) * .9], [0, i * 1.3, 0]))]), .45, 1.3),
      gabung([gradasi(mulus(pipaT([[0, -.2, 0], [.5, 2.6, 0], [1.3, 5.4, .1], [2.3, 8.2, .2]], .3, .17, 10, 7), 0x8a745c), .55, 1.1), ...Array.from({ length: 11 }, (_, i) => gradasi(siap(daun(3.1 + (i % 3) * .3, .4, i % 2 ? 1.6 : .7, i % 2 ? 2.9 : 2.7, 6), i % 2 ? 0x74c26a : 0x3f9355, [2.3, 8.2, .2], [0, i * .571, 0]), .6, 1.2, 6, 10)), ...[0, 1, 2].map((i) => mulus(bulat(.24, 8), 0xc98a3a, [2.3 + Math.cos(i * 2.1) * .3, 7.95, .2 + Math.sin(i * 2.1) * .3]))]) ];
    this.jmPohon = h ? [26, 14, 14, 20, 8] : [44, 22, 24, 32, 13];
    /* rumah panggung: atap berundak, serambi, tangga, dan lentera */
    const kayu = 0x7a5136, tua = 0x3f281b, atap = 0x274b70, emas = 0xe8b04a, lampu = nyala(0xffbf73, 1.7);
    const rumah = perBahan((r) => {
      r(BAHAN.kusam, gradasi(siap(kotak(5, 2.2, 4), kayu, [0, 3.1, 0]), .7, 1.1), siap(kotak(6.8, .2, 6), 0x8f6443, [0, 1.88, .45]), siap(kotak(6.9, .14, .12), tua, [0, 1.76, 3.46])); for (const x of [-3, -1, 1, 3]) for (const z of [-1.8, .6, 3.1]) r(BAHAN.kusam, mulus(tabung(.12, .14, 3.8, 7), tua, [x, 0, z]));
      for (let i = 0; i < 11; i++) r(BAHAN.kusam, siap(kotak(.05, 2.2, .06), tua, [-2.5 + i * .5, 3.1, 2.01])); for (let i = 0; i < 14; i++) if (i !== 6 && i !== 7) r(BAHAN.kusam, siap(kotak(.06, .7, .06), 0xa5764d, [-3.25 + i * .5, 2.32, 3.36])); r(BAHAN.kusam, siap(kotak(2.9, .08, .1), 0xb98a5c, [-1.85, 2.68, 3.36]), siap(kotak(2.9, .08, .1), 0xb98a5c, [1.85, 2.68, 3.36])); for (const x of [-3.2, -1.1, 1.1, 3.2]) r(BAHAN.kusam, siap(kotak(.13, 2.2, .13), 0x8f6443, [x, 2.95, 3.3])); for (let i = 0; i < 5; i++) r(BAHAN.kusam, siap(kotak(1.3, .1, .34), 0x8f6443, [0, 1.7 - i * .38, 3.65 + i * .32]));
      r(BAHAN.badan, gradasi(siap(new T.CylinderGeometry(2.55, 4.7, 1.15, 4, 3), atap, [0, 4.62, .35], [0, Math.PI / 4, 0], [1.12, 1, .98]), .7, 1.15), gradasi(siap(new T.CylinderGeometry(.12, 2.7, 2.1, 4, 4), 0x2f5a86, [0, 6.15, .15], [0, Math.PI / 4, 0], [1.18, 1, .8]), .75, 1.2)); r(BAHAN.kusam, siap(kotak(7.4, .16, 6.5), 0x8a5a34, [0, 4.02, .35]));
      for (const s of [-1, 1]) r(BAHAN.logam, mulus(pipaT([[0, 7.1, .15], [s * .5, 7.4, .15], [s * .95, 8.1, .15], [s * .8, 8.7, .15]], .12, .03, 8, 7), emas));
      for (const x of [-1.6, 1.6]) { r(lampu, siap(kotak(.95, 1, .05), 0xffffff, [x, 3.2, 2.05])); r(BAHAN.kusam, siap(kotak(.06, 1, .08), tua, [x, 3.2, 2.08]), siap(kotak(.95, .06, .08), tua, [x, 3.2, 2.08])); } r(lampu, siap(kotak(.85, 1.6, .05), 0xffffff, [0, 2.8, 2.05])); for (const s of [-1, 1]) r(lampu, siap(kotak(.05, 1, .95), 0xffffff, [s * 2.53, 3.2, 0]));
      for (const x of [-2.2, 2.2]) { r(lampu, mulus(bulat(.2, 10), 0xffffff, [x, 3.45, 3.3], [0, 0, 0], [1, 1.25, 1])); r(BAHAN.logam, mulus(tabung(.12, .12, .06, 8), emas, [x, 3.72, 3.3])); }
    });
    /* menara tahun 2126: kaca bersusun dengan jendela menyala, puncaknya bertanduk seperti jurai atap rumah Kutai */
    const kn = document.createElement("canvas"); kn.width = 64; kn.height = 128; const kx = kn.getContext("2d"); kx.fillStyle = "#000"; kx.fillRect(0, 0, 64, 128); for (let y = 0; y < 21; y++) for (let x = 0; x < 9; x++) if (acak(x * 7.3 + y * 3.1) > .56) { kx.fillStyle = acak(x + y * 9) > .8 ? "#8fdcff" : "#ffcf8e"; kx.globalAlpha = .35 + acak(x * 3 + y) * .65; kx.fillRect(3 + x * 6.7, 4 + y * 5.9, 4, 3); } const kt = new T.CanvasTexture(kn); kt.colorSpace = T.SRGBColorSpace; kt.wrapS = kt.wrapT = T.RepeatWrapping; kt.anisotropy = 4;
    const bKaca = new T.MeshStandardMaterial({ color: 0x24476f, metalness: .75, roughness: .22, emissive: 0xffffff, emissiveMap: kt, emissiveIntensity: 1.15, envMapIntensity: 1.2 });
    const kc = [], mb = [], mg = []; let ty = 0; [[7, 13, 5.4, 0], [5.6, 11, 4.4, .3], [4.2, 9, 3.4, .62]].forEach(([w, h2, d, r]) => { const k = new T.CylinderGeometry(w * .62, w * .7, h2, 6, 1, true).toNonIndexed(); const uv = k.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 3, uv.getY(i) * h2 / 11); k.rotateY(r); k.scale(1, 1, d / w * 1.1); k.translate(0, ty + h2 / 2, 0); k.computeVertexNormals(); kc.push(k); mb.push(mulus(tabung(w * .74, w * .66, .7, 6), 0x3d5a80, [0, ty + h2, 0], [0, r, 0], [1, 1, d / w * 1.1])); mg.push(mulus(new T.TorusGeometry(w * .745, .13, 5, 6), 0x5ccbff, [0, ty + h2 + .1, 0], [Math.PI / 2, 0, r - Math.PI / 6 + Math.PI / 6], [1, d / w * 1.1, 1])); ty += h2; });
    mb.push(mulus(new T.CylinderGeometry(1.2, 2.4, 2, 6), 0x3d5a80, [0, ty + 1.1, 0], [0, .62, 0], [1, 1, .85])); const tnd = [-1, 1].map((s) => mulus(pipaT([[0, ty + 1.6, 0], [s * 1.7, ty + 2.8, 0], [s * 2.8, ty + 5.4, 0], [s * 2.4, ty + 8.2, 0]], .42, .06, 14, 8), 0xf0b84a, [0, 0, 0], [0, .62, 0])); mg.push(mulus(bulat(.4, 10), 0xffb04a, [0, ty + 3.4, 0]));
    const bMenara = new T.MeshBasicMaterial({ vertexColors: true, color: new T.Color(1.5, 1.5, 1.5) }), menara = [[gabungUV(kc), bKaca], [gabung(mb), BAHAN.badan], [gabung(tnd), BAHAN.logam], [gabung(mg), bMenara]];
    const tiang = perBahan((r) => { r(BAHAN.badan, mulus(tabung(.09, .17, 3, 8), 0x3a5270, [0, 1, 0]), mulus(tabung(.3, .22, .16, 12), 0x4b6688, [0, .5, 0])); r(BAHAN.logam, mulus(new T.ConeGeometry(.34, .34, 12), 0xe8b04a, [0, 3.12, 0]), mulus(bulat(.07, 8), 0xe8b04a, [0, 3.34, 0]), mulus(tabung(.2, .12, .1, 12), 0xe8b04a, [0, 2.42, 0])); r(nyala(0x7fd8ff, 1.8), mulus(tabung(.19, .19, .44, 12), 0xffffff, [0, 2.7, 0]), mulus(new T.TorusGeometry(.52, .025, 5, 22), 0xffffff, [0, 2.7, 0], [Math.PI / 2, 0, 0])); });
    const perahu = perBahan((r) => { r(BAHAN.lak, mulus(licin([[-3, .1, .1, .7], [-2, .7, .5, .32], [0, 1.1, .6, .12], [2, .8, .5, .28], [2.8, .2, .2, .6]], 14, 3), 0x8a3f1c)); r(BAHAN.kusam, siap(licin([[-1, .9, .06, 1.5], [0, 1.3, .3, 1.55], [1.3, .9, .06, 1.5]], 10, 2), 0xd8b06a)); for (const s of [-1, 1]) for (const z of [-.8, 1]) r(BAHAN.kusam, mulus(tabung(.035, .035, 1.2, 5), 0x4a3020, [s * .42, .95, z])); r(nyala(0xffbf73, 2), mulus(bulat(.15, 8), 0xffffff, [0, 1.15, -1.6])); r(BAHAN.kusam, mulus(tabung(.03, .03, 1.1, 5), 0x4a3020, [0, .75, -1.75])); });
    const gondok = gabung([...Array.from({ length: 7 }, (_, i) => { const a = i * .9, d = .3 + (i % 3) * .32; return gradasi(siap(new T.CircleGeometry(.3, 7), i % 2 ? 0x7fd06a : 0x4ea35a, [Math.cos(a) * d, .1 + (i % 3) * .1, Math.sin(a) * d], [-Math.PI / 2 + Math.sin(a) * .5, 0, Math.cos(a) * .4]), .8, 1.1); }), ...[0, 1, 2].map((i) => siap(bola(.1, 0), 0xb58cff, [Math.cos(i * 2.2) * .35, .46 + i * .07, Math.sin(i * 2.2) * .35]))]);
    const inst = (L, n) => L.map(([g, m]) => { const x = new T.InstancedMesh(g, m, n); x.castShadow = !m.isMeshBasicMaterial; x.receiveShadow = x.castShadow; x.count = 0; return x; });
    this.ruas = Array.from({ length: NB }, (_, i) => {
      const r = new T.Group(); r.userData = { i, z: -i * PJ }; const tanah = [-1, 1].map((s) => {
        const g = new T.PlaneGeometry(74, PJ, 22, 24); g.rotateX(-Math.PI / 2); const p = g.attributes.position, c = new Float32Array(p.count * 3), w = new T.Color(), w2 = new T.Color();
        for (let k = 0; k < p.count; k++) { const x = p.getX(k) + 37, z = p.getZ(k), f = z / PJ * Math.PI * 2; const n = Math.sin(f + x * .2) * .8 + Math.sin(f * 2 + x * .34 + 1.3) * .7 + Math.sin(f * 3 - x * .5) * .4; const y = -1.4 + Math.min(1, x / 6) * 2.1 + Math.max(0, x - 6) * .13 + n * Math.min(1, x / 9) * .9; p.setXYZ(k, s * (x - 2 + (x < 1 ? 0 : Math.sin(f * 2 + s) * 1.3)), y, z); const u = Math.sin(f * 5 + x) * .5 + Math.sin(f * 8 - x * 1.7) * .5; w.setHSL(.34 + u * .025, .42, .2 + u * .035 + Math.min(.05, y * .012)); w2.setHSL(.08, .34, .2); w.lerp(w2, Math.max(0, Math.min(1, (.75 - y) * 1.1))); c.set([w.r, w.g, w.b], k * 3); }
        g.setAttribute("color", new T.BufferAttribute(c, 3)); if (s < 0) { const id = g.index.array; for (let k = 0; k < id.length; k += 3) { const t = id[k]; id[k] = id[k + 1]; id[k + 1] = t; } } g.computeVertexNormals(); const m = new T.Mesh(g, BAHAN.tanah); m.receiveShadow = true; m.userData.s = s; r.add(m); return m; });
      const ph = pohon.map((g, k) => inst([[g, dn]], this.jmPohon[k])[0]), rm = inst(rumah, 8), mn = inst(menara, 4), tc = inst(tiang, 8), pr = inst(perahu, 5), gd = inst([[gondok, dn]], 34); mn.forEach((m) => (m.castShadow = false)); gd.forEach((m) => { m.layers.set(1); m.castShadow = false; }); if (h) { ph[3].layers.set(1); tc[1].layers.set(1); } r.add(...ph, ...rm, ...mn, ...tc, ...pr, ...gd);
      const pp = PAPAN[i % PAPAN.length], pt = new T.Group(); pt.add(papanTulis(pp[0] + "\n" + pp[1], 3.1, { uk: 58, warna: "#e4f7ff", latar: "rgba(8,34,64,.84)", tepi: "#5ccbff" })); const tg = new T.Mesh(mulus(tabung(.08, .12, 6, 8), 0x5a6a80, [0, -4.6, 0]), BAHAN.badan), ck = new T.Mesh(new T.ConeGeometry(1.5, 2.4, 20, 1, true), nyala(0x5ccbff, .5, .1)); ck.position.y = -1.7; ck.rotation.x = Math.PI; pt.add(tg, ck); r.add(pt);
      pt.children[0].layers.set(1); r.traverse((o) => (o.frustumCulled = false)); r.userData = { ...r.userData, tanah, ph, rm, pt, mn, tc, pr, gd }; this.a.add(r); return r; });
    this.nTahap = 0; this.ruas.forEach((r) => this.isiRuas(r));
  }
  terhalang(r, x, z) { const j = this.jarak - (r.userData.z + z); return this.tanda.some((o) => o.userData.lapang && Math.sign(x) === Math.sign(o.position.x) && Math.abs(j - o.userData.jr) < o.userData.lapang && Math.abs(x) < Math.abs(o.position.x) + o.userData.lapang * .8); }
  isiRuas(r) {
    const { ph, rm, pt, tanah, mn, tc, pr, gd } = r.userData, n = (r.userData.b = (r.userData.b || 0) + 1) * 17 + r.userData.i * 5, L = this.lebarTuju, M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s3 = new T.Vector3(), N = this.nTahap;
    tanah.forEach((t) => (t.position.x = t.userData.s * L)); let c = 0; const wr = this._w || (this._w = new T.Color()); const isi = (L2, k, f, warna) => { L2.forEach((m) => { m.count = k; m.visible = k > 0; }); for (let i = 0; i < k; i++) { f(i); M.compose(v, q.setFromEuler(e), s3); L2.forEach((m) => m.setMatrixAt(i, M)); if (warna) { const a = acak(n * 1.3 + i * 5.1), b = acak(n + i * 8.7); wr.setRGB(.82 + a * .42, .84 + b * .3, .72 + a * .3); L2[0].setColorAt(i, wr); } } if (warna && L2[0].instanceColor) L2[0].instanceColor.needsUpdate = true; L2.forEach((m) => (m.instanceMatrix.needsUpdate = true)); };
    const rapat = [1, 1, .62][N];
    ph.forEach((m, k) => isi([m], Math.floor(this.jmPohon[k] * (k === 4 ? [1, .3, 1][N] : rapat)), () => { const a = acak(n + c++ * 3.1), b = acak(n + c * 7.7), d = acak(n + c * 1.9), s = a < .5 ? -1 : 1, x = L + (k === 3 ? 1.6 + b * 7 : k === 1 ? 1.8 + b * 8 : k === 2 ? 12 + b * 34 : k === 4 ? 4 + b * 14 : 6.4 + b * b * 40), zz = (acak(n + c * 5.3) - .5) * PJ, sk = this.terhalang(r, s * x, zz) ? .0001 : (k === 2 ? .9 : .78) + d * .72; e.set((d - .5) * .16, k === 4 ? (s > 0 ? Math.PI : 0) + (b - .5) * 1.4 : a * 40, (b - .5) * .16); v.set(s * x, Math.max(0, x - L - 8) * .12, zz); s3.set(sk, sk * (.9 + b * .25), sk); }, true));
    const jr = [4, 1, 6][N]; isi(rm, jr, (i) => { const s = acak(n + i * 9.1) < .5 ? -1 : 1, x = s * (L + (N === 2 ? -1.5 : 2) + acak(n + i * 4.7) * 3.2), zz = -PJ / 2 + (i + .5) * PJ / jr + (acak(n + i * 2.2) - .5) * 5; e.set(0, -s * Math.PI / 2 + (acak(n + i) - .5) * .3, 0); v.set(x, -.2, zz); s3.setScalar(this.terhalang(r, x, zz) ? .0001 : .95 + acak(n + i * 6.1) * .25); });
    isi(mn, [4, 0, 1][N], (i) => { const s = i % 2 ? 1 : -1, u = .8 + acak(n + i * 3.3) * .7; e.set(0, acak(n + i) * 6, 0); v.set(s * (L + 34 + acak(n + i * 8.1) * 24), 2, (acak(n + i * 5.7) - .5) * PJ); s3.set(u, u * (.8 + acak(n + i * 2.9) * .6), u); });
    isi(tc, 8, (i) => { e.set(0, 0, 0); v.set((i % 2 ? 1 : -1) * (L - 1.8), 0, -PJ / 2 + (Math.floor(i / 2) + .5) * PJ / 4); s3.setScalar(1); });
    isi(pr, [2, 1, 5][N], (i) => { const s = acak(n + i * 5.9) < .5 ? -1 : 1; e.set(0, (acak(n + i * 3.7) - .5) * 1.4, 0); v.set(s * (L - 3.4 - acak(n + i * 2.3) * (N === 2 ? 6 : .8)), -.02, (acak(n + i * 7.9) - .5) * PJ); s3.setScalar(.95); });
    isi(gd, 34, (i) => { const s = acak(n + i * 1.7) < .5 ? -1 : 1, k = Math.floor(i / 5); e.set(0, i * 2.1, 0); v.set(s * (L - .6 - acak(n + i * 6.3) * 2.6), .02, (acak(n + k * 9.7) - .5) * PJ + (acak(n + i * 4.4) - .5) * 5); s3.setScalar(.8 + acak(n + i) * .7); });
    const sp = r.userData.b % 2 ? -1 : 1; pt.position.set(sp * (L + 1.5), 7.6, 12); pt.visible = N !== 1 || r.userData.i % 2 === 0;
  }
  kunang() {
    const n = 220, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) p.set([(acak(i) - .5) * 90, .5 + acak(i + 3) * 9, -acak(i + 7) * 170 + 6], i * 3);
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(p, 3)); this.kn = new T.Points(g, new T.PointsMaterial({ map: tPudar(), size: .42, color: new T.Color(0xd8ff9a).multiplyScalar(1.5), transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: .8 })); this.kn.frustumCulled = false; this.kn.layers.set(1); this.a.add(this.kn);
  }
  kabutAir() { this.kb = Array.from({ length: 14 }, (_, i) => { const s = new T.Sprite(this.bKabut || (this.bKabut = new T.SpriteMaterial({ map: tPudar(), color: 0xffffff, transparent: true, opacity: .2, depthWrite: false, fog: false }))); s.scale.set(70 + acak(i) * 50, 7 + acak(i + 4) * 7, 1); s.position.set((acak(i + 2) - .5) * 90, 1.5 + acak(i + 6) * 2.5, -60 - i * 15); s.layers.set(1); s.renderOrder = -1; this.a.add(s); return s; }); }
  lingkungan() {                                               /* pantulan logam mengikuti warna langit */
    const s = new T.Scene(), w = this.tuju, k = (c, x, y, z, p, l, i) => { const m = new T.Mesh(new T.BoxGeometry(p, l, p * .3), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    const g = new T.SphereGeometry(50, 32, 24), p = g.attributes.position, c = new Float32Array(p.count * 3), a = new T.Color(w.air), u = new T.Color(w.ufuk), t = new T.Color(w.tengah), z = new T.Color(w.atas), o = new T.Color(); for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 50; y < 0 ? o.copy(u).lerp(a, Math.min(1, -y * 5)) : y < .3 ? o.copy(u).lerp(t, y / .3) : o.copy(t).lerp(z, (y - .3) / .7); const dp = p.getZ(i) < 0 ? 1.35 : .8; c.set([o.r * dp, o.g * dp, o.b * dp], i * 3); } g.setAttribute("color", new T.BufferAttribute(c, 3)); s.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
    k(w.surya, w.arah[0] * 40, 11, -30, 9, 9, [7, 2.2, 2.2][this.nTahap || 0]); k(0xffffff, 16, 22, 14, 12, 5, 1.8); k(0x5ccbff, -20, 10, 16, 6, 10, 1.6);
    const pm = new T.PMREMGenerator(this.g), tx = pm.fromScene(s, .02); this.a.environment = tx.texture; if (this.env) this.env.dispose(); this.env = tx; pm.dispose();
  }
  udara() {
    const n = 16, g = gabung([mulus(licin([[-2.6, .1, .06], [-1.2, .7, .3], [1, .9, .36], [2.2, .5, .2]], 10, 3), 0xffffff), mulus(licin([[-.7, .3, .05], [0, 1, .08], [.7, .3, .05]], 8, 2), 0xffffff, [0, 0, 1], [0, Math.PI / 2, 0], [1, 1, 2])]); this.ud = new T.InstancedMesh(g, nyala(0xffd9a0, 1.6), n); this.ud.frustumCulled = false; this.a.add(this.ud); this.udm = new T.Matrix4();
  }
  gerakUdara() { const n = this.nTahap === 0 ? 16 : this.nTahap === 2 ? 5 : 0; this.ud.count = n; for (let i = 0; i < n; i++) { const a = i % 2 ? 1 : -1, z = -((acak(i) * 330 + a * this.t * (26 + acak(i + 5) * 22)) % 330 + 330) % 330 + 10; this.udm.makeTranslation(a * (24 + acak(i + 2) * 26), 22 + acak(i + 8) * 13 + Math.sin(this.t * .6 + i) * .8, z); this.ud.setMatrixAt(i, this.udm); } this.ud.instanceMatrix.needsUpdate = true; }
  burung() {                                                   /* kawanan kuntul */
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute([0, 0, -.7, -.16, 0, .1, .16, 0, .1, 0, 0, .8, .16, 0, .1, -.16, 0, .1, 0, 0, -.25, 1.6, 0, .1, .1, 0, .3, 0, 0, -.25, -.1, 0, .3, -1.6, 0, .1], 3));
    const m = new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide }); m.onBeforeCompile = (s) => { s.uniforms.uLengkung = LENGKUNG; s.uniforms.uT = U.uT; s.vertexShader = "uniform float uT;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n transformed.y += abs( position.x ) * sin( uT * 7.0 + instanceMatrix[3].x * 1.7 ) * .62;"); }; m.customProgramCacheKey = () => "burung";
    this.br = new T.InstancedMesh(g, m, 11); this.br.frustumCulled = false; this.a.add(this.br); this.brm = new T.Matrix4();
  }
  gerakBurung() { const t = this.t * 9; for (let i = 0; i < 11; i++) { const b = i - 5, z = -((t + Math.abs(b) * 3.2) % 230) - 66; this.brm.makeTranslation(-13 + Math.sin(this.t * .13) * 14 + b * 2.7, 21 + Math.sin(this.t * .5 + i) * .8 + Math.abs(b) * .3, z); this.br.setMatrixAt(i, this.brm); } this.br.instanceMatrix.needsUpdate = true; }
  bersihkan() { this.tanda.forEach((o) => this.a.remove(o)); this.tanda = []; }
  pasang(o, jarak, x = 0, lapang = 0) { o.userData.jr = jarak; o.userData.lapang = lapang; o.position.x = x; o.traverse((c) => { c.frustumCulled = false; if (c.isMesh && !c.material.isMeshBasicMaterial) c.castShadow = c.receiveShadow = true; }); this.a.add(o); this.tanda.push(o); }
  setTahap(n, langsung) {
    this.nTahap = n; const t = TAHAP[n]; this.tuju = t.langit; this.lebarTuju = t.lebar; this.jarak = 0; this.bersihkan(); this.aurT = [0, .95, .55][n];
    if (langsung) { this.aur = this.aurT; this.campur(1); } this.lingkungan(); this.lebar = t.lebar;
    this.kn.material.opacity = n === 0 ? .3 : .9; this.kn.material.color.set(n === 2 ? 0x9fdcff : 0xd8ff9a).multiplyScalar(1.7);
    if (n === 0) { this.pasang(this.museum(), 230, -34, 26); this.pasang(this.jembatan(), 900); this.pasang(this.tugu(), 330, 23, 6); }
    if (n === 1) { this.pasang(this.yupa(), 400, -24, 17); this.pasang(this.yupa(), 1230, 24, 17); }
    if (n === 2) { this.pasang(this.titian(), 230, -21, 12); this.pasang(this.titian(), 680, 21, 12); }
    this.ruas.forEach((r, i) => { r.userData.z = 20 - i * PJ; this.isiRuas(r); });
  }
  museum() {                                                   /* istana putih bertiang di Tenggarong */
    const p = 0xf3ecdc, L = [siap(kotak(30, 7, 12), p, [0, 5.4, 0]), siap(kotak(34, 1.2, 15), 0xcfc6b4, [0, 1.4, 1]), siap(kotak(12, 9.6, 13), p, [0, 6.6, .4]), siap(kotak(13.4, .7, 14.4), 0xd9cfba, [0, 11.6, .4]), siap(kotak(6, 1.6, 8), p, [0, 12.6, 0]), siap(kotak(31, .5, 13), 0xd9cfba, [0, 9.1, 0])];
    for (let i = 0; i < 8; i++) if (i < 3 || i > 4) L.push(siap(kotak(.9, 6.4, .9), 0xffffff, [-13 + i * 3.72, 5, 6.5])); for (const x of [-4.4, -1.6, 1.6, 4.4]) L.push(siap(kotak(1, 9, 1), 0xffffff, [x, 6.1, 7.4])); for (let i = 0; i < 4; i++) L.push(siap(kotak(14 - i, .4, 2), 0xbdb4a2, [0, .5 + i * .35, 9.4 - i * .7]));
    const g = new T.Group(); g.add(new T.Mesh(gabung(L), BAHAN.kusam)); const J = []; for (let i = 0; i < 7; i++) if (i < 2 || i > 4) J.push(siap(kotak(1.7, 3.4, .1), 0xffffff, [-11.1 + i * 3.72, 5.4, 6.05])); for (const x of [-3, 0, 3]) J.push(siap(kotak(1.5, 5.6, .1), 0xffffff, [x, 6, 6.95]));
    J.push(siap(kotak(13.4, .12, .12), 0xffffff, [0, 11.3, 7.65]), siap(kotak(34, .12, .12), 0xffffff, [0, 2, 8.6])); g.add(new T.Mesh(gabung(J), nyala(0xffd08a, 1.5)));
    const l = lembuswana(null, true); l.scale.setScalar(1.7); l.position.set(0, 3.4, 15); l.rotation.y = Math.PI; g.add(l); const a = new T.Mesh(siap(kotak(5, 2, 9), 0xd9cfba, [0, 1, 15]), BAHAN.kusam); g.add(a);
    const n = papanTulis("Museum Mulawarman", 1.8, { uk: 52, warna: "#fff0cf" }); n.position.set(0, 16, 6); g.add(n); g.rotation.y = 1.02; return g;
  }
  tugu() { const g = new T.Group(); const s = papanTulis("TENGGARONG\n2126", 5, { uk: 60, warna: "#ffe2b0", latar: "rgba(60,26,8,.78)", tepi: "#ffb04a" }); s.position.y = 10; g.add(s); g.add(new T.Mesh(siap(tabung(.2, .3, 9, 6), 0x5a6a80, [0, 4, 0]), BAHAN.badan)); return g; }
  jembatan() {
    const L = [], N = [], r = 34; for (const z of [-3.2, 3.2]) { const p = []; for (let i = 0; i <= 18; i++) { const a = Math.PI * i / 18; p.push([-Math.cos(a) * r, 9 + Math.sin(a) * 17, z]); } L.push(siap(pipa(p, .7, 40, 6), 0xb9402c)); N.push(siap(pipa(p.map((v) => [v[0], v[1] + .8, v[2]]), .12, 40, 4), 0xffffff)); for (let i = 2; i < 17; i++) { const a = Math.PI * i / 18, x = -Math.cos(a) * r, h = Math.sin(a) * 17; L.push(siap(tabung(.09, .09, h, 4), 0xd8dee8, [x, 9 + h / 2, z])); } }
    L.push(siap(kotak(150, 1, 8), 0x37445c, [0, 9.4, 0])); for (const x of [-26, 26]) L.push(siap(kotak(4, 10, 9), 0x46546c, [x, 4, 0])); for (const z of [-3.9, 3.9]) N.push(siap(kotak(150, .12, .12), 0xffffff, [0, 10.2, z]));
    const g = new T.Group(); g.add(new T.Mesh(gabung(L), BAHAN.badan), new T.Mesh(gabung(N), nyala(0xffb04a, 1.7))); return g;
  }
  yupa() {                                                     /* tujuh yupa sebagai hologram batu di tepian */
    const g = new T.Group(); for (let i = 0; i < 7; i++) { const h = 6.5 + acak(i + 2) * 3.5, L = siap(badan([[0, 1.7, 1.3], [h * .5, 1.55, 1.2], [h * .86, 1.3, 1], [h, .8, .7]], 7), 0x6f7f86, [0, 0, 0], [-Math.PI / 2, 0, 0]); const m = new T.Mesh(L, BAHAN.kusam), x = -9 + i * 3, z = Math.sin(i * 1.2) * 3; m.position.set(x, 0, z); m.rotation.y = acak(i) * .8; g.add(m); const N = []; for (let k = 0; k < 6; k++) N.push(siap(kotak(.75 - acak(i * 7 + k) * .35, .1, .05), 0xffffff, [x + (acak(k + i) - .5) * .2, 1.4 + k * .72, z + .95])); g.add(new T.Mesh(gabung(N), nyala(0x7fffe0, 1.7))); }
    const c = new T.Mesh(siap(tabung(13, 14, .8, 18), 0x24463f, [0, -.2, 0]), BAHAN.kusam); g.add(c); const n = papanTulis("Tujuh Yupa", 2, { uk: 52, warna: "#c9fff2" }); n.position.y = 13; g.add(n); const p = pendar(0x5fffdc, 34, .22); p.position.y = 5; g.add(p); return g;
  }
  titian() { const L = [], N = []; for (let i = 0; i < 30; i++) { L.push(siap(kotak(2.4, .16, 1.7), i % 2 ? 0x7d5a3e : 0x8d6848, [0, 1.6, -i * 1.9])); if (i % 3 === 0) for (const s of [-1, 1]) { L.push(siap(tabung(.1, .1, 3.4, 5), 0x4a3426, [s * 1.1, .6, -i * 1.9])); N.push(siap(bola(.17, 0), 0xffffff, [s * 1.1, 2.5, -i * 1.9])); } } const g = new T.Group(); g.add(new T.Mesh(gabung(L), BAHAN.kusam), new T.Mesh(gabung(N), nyala(0xffc27a, 2))); const s = papanTulis("Desa Pela\nJaga pesut Mahakam", 4.2, { uk: 48, warna: "#e4f5ff", latar: "rgba(8,34,64,.82)", tepi: "#5ccbff" }); s.position.set(0, 7.5, -10); g.add(s); return g; }
  campur(k) { const w = this.w, t = this.tuju, c = this._c || (this._c = new T.Color()); for (const n of ["atas", "tengah", "ufuk", "surya", "air", "hutan"]) w[n].lerp(c.set(t[n]), k); this.arah.lerp(new T.Vector3(...t.arah).normalize(), k).normalize(); this.aur += (this.aurT - this.aur) * k; const G = this.u.uGalat.value; this.u.uMalam.value += ((this.nTahap ? 1 : 0) - this.u.uMalam.value) * k; this.surya.intensity = 2.3 - 1.05 * this.u.uMalam.value; this.u.uAurora.value = this.aur * (1 - G);
    this.a.fog.color.copy(w.ufuk).lerp(c.set(0x7a1218), G * .5); this.a.fog.density += (t.kabut - this.a.fog.density) * k; this.surya.color.copy(w.surya); this.surya.position.copy(this.arah).multiplyScalar(110).setY(Math.max(34, this.arah.y * 120)).add(this.surya.target.position); this.hemi.color.copy(w.ufuk).lerp(c.set(0xdff2ff), .6); this.hemi.groundColor.copy(w.air).lerp(w.hutan, .3); BAHAN.daun.color.copy(w.hutan).multiplyScalar(3.1).lerp(c.set(0xffffff), .28); BAHAN.tanah.color.copy(w.hutan).multiplyScalar(2.6).lerp(c.set(0xffffff), .35); U.uTepi.value.copy(w.surya).lerp(w.ufuk, .35).lerp(c.set(0xff5a4a), G * .5); U.uSuryaC.value.copy(w.surya); this.bKabut.color.copy(w.ufuk).lerp(c.set(0xffffff), .18).lerp(c.set(0xa02028), G * .5); this.bKabut.opacity = this.nTahap === 0 ? .13 : .2; this.br.material.color.copy(w.ufuk).lerp(c.set(0xffffff), .55); }
  maju(dt, v, pemain, galat) {
    this.t += dt; this.jarak += v * dt; this.u.uT.value = this.t; U.uT.value = this.t; this.u.uJ.value = this.jarak % 4000; this.u.uGalat.value += ((galat ? 1 : 0) - this.u.uGalat.value) * Math.min(1, dt * 1.5); this.u.uLebar.value = this.lebar; if (pemain) this.u.uPemain.value.copy(pemain);
    this.campur(Math.min(1, dt * .8)); this.gerakUdara(); this.gerakBurung();
    for (const r of this.ruas) { r.userData.z += v * dt; if (r.userData.z > PJ * .5 + 26) { r.userData.z -= PJ * NB; this.isiRuas(r); } r.position.z = r.userData.z;
      /* ruas yang jauh tidak perlu dihitung bayangan dan pantulannya */
      const z = r.userData.z, k = (z > -118 ? 1 : 0) + (z > -205 ? 2 : 0); if (r.userData.k !== k) { r.userData.k = k; const { ph, rm, tc, pr, tanah } = r.userData; for (const m of [...ph, ...rm, ...tc, ...pr]) { if (m.userData.byg === undefined) { m.userData.byg = m.castShadow; m.userData.lap = m.layers.mask; } m.castShadow = m.userData.byg && !!(k & 1); m.layers.mask = k & 2 ? m.userData.lap : 2; } tanah.forEach((m) => (m.layers.mask = k & 2 ? 1 : 2)); } }
    for (const o of this.tanda) { o.position.z = this.jarak - o.userData.jr; o.visible = o.position.z > -330 && o.position.z < 40; }
    for (const s of this.kb) { s.position.z += v * dt * .5; s.position.x += dt * .8; if (s.position.z > -34) s.position.z -= 210; if (s.position.x > 60) s.position.x -= 120; }
    const p = this.kn.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let z = p.getZ(i) + v * dt * .92; if (z > 14) z -= 180; p.setXYZ(i, p.getX(i) + Math.sin(this.t * 1.3 + i) * dt * .7, p.getY(i) + Math.cos(this.t * 1.7 + i * 2) * dt * .5, z); } p.needsUpdate = true;
  }
}
/* gabung geometri yang masih memakai koordinat gambar */
function gabungUV(L) { const n = L.reduce((a, g) => a + g.attributes.position.count, 0), o = new T.BufferGeometry(); for (const [k, u] of [["position", 3], ["normal", 3], ["uv", 2]]) { const a = new Float32Array(n * u); let i = 0; for (const g of L) { a.set(g.attributes[k].array, i); i += g.attributes[k].array.length; } o.setAttribute(k, new T.BufferAttribute(a, u)); } return o; }
