'use strict';
/* OSARIO — motor: render PS1, texturas, geometría, rigs, partículas y audio */
THREE.ColorManagement.enabled = false;
const V3 = THREE.Vector3, TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const damp = (k, dt) => 1 - Math.exp(-k * dt);
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const v3 = (x, y, z) => new V3(x, y, z);
const dist2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const dirOf = (yaw, p = 0) => v3(-Math.sin(yaw) * Math.cos(p), Math.sin(p), -Math.cos(yaw) * Math.cos(p));
const yawTo = (a, b) => Math.atan2(-(b.x - a.x), -(b.z - a.z));
const hash = (x, y, s = 0) => { let h = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return h - Math.floor(h); };

/* ---------- Texturas (DataTexture, alfa = brillo propio) ---------- */
function vnoise(x, y, per, s) {
  const xi = Math.floor(x), yi = Math.floor(y), f = smooth(x - xi), g = smooth(y - yi), m = v => ((v % per) + per) % per;
  return lerp(lerp(hash(m(xi), m(yi), s), hash(m(xi + 1), m(yi), s), f), lerp(hash(m(xi), m(yi + 1), s), hash(m(xi + 1), m(yi + 1), s), f), g);
}
const fbm = (x, y, s = 1) => vnoise(x / 16, y / 16, 4, s) * .5 + vnoise(x / 8, y / 8, 8, s + 1) * .3 + vnoise(x / 4, y / 4, 16, s + 2) * .2;
function mkTex(w, h, fn) {
  const d = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = fn(x, y), i = ((h - 1 - y) * w + x) * 4;
    d[i] = clamp(c[0], 0, 255); d[i + 1] = clamp(c[1], 0, 255); d[i + 2] = clamp(c[2], 0, 255); d[i + 3] = clamp((c[3] || 0) * 255, 0, 255);
  }
  const t = new THREE.DataTexture(d, w, h); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
}
const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k, c[3]];
const mixc = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const TEX = {
  brick: mkTex(64, 64, (x, y) => { const r = y >> 3, X = x + (r & 1 ? 8 : 0), g = hash(X >> 4 & 3, r, 3), n = .75 + fbm(x, y) * .5; if (y % 8 == 0 || X % 16 == 0) return mul([70, 64, 56], n); const c = mixc([124, 74, 56], [98, 82, 70], g); return mul(c, n * (y % 8 == 1 ? 1.2 : y % 8 == 7 ? .8 : 1)); }),
  concrete: mkTex(64, 64, (x, y) => { let n = .7 + fbm(x, y, 7) * .55 + hash(x, y) * .08; const cr = Math.abs(vnoise(x / 9, y / 9, 7, 9) - .5); if (cr < .022) n *= .55; if (y % 32 == 0) n *= .7; return mul([142, 136, 120], n); }),
  facade: mkTex(64, 64, (x, y) => {
    const n = .72 + fbm(x, y, 4) * .5; const X = x % 32, Y = y, id = x >> 5;
    if (X > 7 && X < 25 && Y > 12 && Y < 48) { if (X < 10 || X > 22 || Y < 15 || Y > 45) return mul([150, 138, 112], n); if (id && Y > 28 && Y < 46 && X + Y * .4 < 32) return mul([86, 66, 46], n * (Y % 6 < 1 ? .5 : 1)); if (X == 16 || Y == 28) return [54, 48, 40]; return hash(x >> 2, y >> 2, 5) > .72 ? [66, 72, 64] : [22, 20, 20]; }
    if (Y > 48 && Y < 52 && X > 5 && X < 27) return mul([168, 154, 124], n); if (Y < 4) return mul([110, 98, 80], n); return mul([134, 112, 84], n * (hash(x >> 1, y >> 1, 8) > .93 ? .7 : 1));
  }),
  cobble: mkTex(64, 64, (x, y) => { const r = y >> 3, X = x + (r & 1 ? 4 : 0), g = hash((X >> 3) & 7, r, 2), n = .65 + fbm(x, y, 5) * .6; if (y % 8 == 0 || X % 8 == 0) return mul([52, 48, 40], n); return mul([104 + g * 26, 98 + g * 22, 80 + g * 20], n * (y % 8 == 1 ? 1.2 : 1)); }),
  metal: mkTex(64, 64, (x, y) => { const rust = fbm(x, y, 12), n = .85 + hash(x, y) * .15; let c = rust > .56 ? [126, 70, 44] : [98, 100, 92]; const X = x % 32, Y = y % 32; if (X == 0 || Y == 0) return [38, 36, 34]; if (X == 1 || Y == 1) c = mul(c, 1.35); if ((X == 4 || X == 28) && (Y == 4 || Y == 28)) c = [176, 170, 150]; return mul(c, n); }),
  hazard: mkTex(32, 32, (x, y) => { const n = .6 + fbm(x * 2, y * 2, 3) * .7; return mul(((x + y) >> 3) & 1 ? [176, 138, 44] : [40, 36, 32], n); }),
  rock: mkTex(64, 64, (x, y) => { const n = fbm(x, y + Math.sin(x / 10) * 3, 21); const st = Math.floor(n * 7) / 7; return mul([104, 82, 74], .45 + st * 1.1 + hash(x, y) * .08); }),
  vein: mkTex(64, 64, (x, y) => { const n = fbm(x, y, 21), v = Math.abs(vnoise(x / 13, y / 13, 5, 33) - .5) + Math.abs(vnoise(x / 6, y / 6, 11, 4) - .5) * .25; if (v < .06) return [255, 84 + (v < .03 ? 90 : 0), 96, 1]; if (v < .1) return [150, 38, 48, .5]; return mul([98, 76, 70], .45 + n * 1.1); }),
  wood: mkTex(64, 64, (x, y) => { const p = x >> 4, n = .7 + vnoise(x, y / 12, 64, p) * .5; if (x % 16 == 0) return [34, 24, 18]; return mul([112, 78, 50], n * (.85 + hash(p, 1) * .3)); }),
  sack: mkTex(64, 64, (x, y) => { const r = y >> 4, X = (x + (r & 1 ? 16 : 0)) % 32, Y = y % 16, e = Math.min(X, 31 - X, Y * 1.5, (15 - Y) * 1.5); return mul([142, 122, 84], (.4 + Math.min(e, 6) / 9) * (.8 + hash(x, y) * .25)); }),
  bone: mkTex(64, 64, (x, y) => { const n = fbm(x, y, 31), c = Math.abs(vnoise(x / 7, y / 14, 9, 40) - .5); return mul([214, 200, 166], (c < .03 ? .5 : .62 + n * .6)); }),
  tile: mkTex(64, 64, (x, y) => { const k = ((x >> 5) + (y >> 5)) & 1, n = .65 + fbm(x, y, 14) * .6; if (x % 32 == 0 || y % 32 == 0) return [40, 38, 38]; return mul(k ? [150, 142, 126] : [84, 62, 58], n); }),
  stone: mkTex(64, 64, (x, y) => { const r = y >> 4, X = x + (r & 1 ? 16 : 0), n = .68 + fbm(x, y, 17) * .55; if (y % 16 == 0 || X % 32 == 0) return mul([60, 58, 56], n); return mul([136, 134, 124], n * (.9 + hash(X >> 5 & 1, r) * .2)); }),
  glass: mkTex(64, 64, (x, y) => { const X = x - 32, Y = y - 24, a = Math.floor((Math.atan2(Y, X) + Math.PI) / TAU * 12), r = Math.hypot(X, Y); if (r > 30 && Y < 0) return [54, 52, 50]; if (x % 12 == 0 || (r | 0) % 9 == 0) return [24, 22, 24]; if (hash(x >> 3, y >> 3, 6) > .84) return [12, 10, 14]; const c = [[190, 60, 60], [206, 160, 74], [80, 130, 140], [170, 150, 160]][(a + (r / 9 | 0)) & 3]; return [...c, .75]; }),
  lime: mkTex(64, 64, (x, y) => mul([196, 190, 176], .7 + fbm(x, y, 51) * .45 + (hash(x, y) > .95 ? -.2 : 0)))
};
/* atlas de personajes: 8x4 celdas de 16px */
const CELL = { armor: 0, cloth: 1, skin: 2, metal: 3, bone: 4, glow: 5, leather: 6, hair: 7, stone: 15, roa: 8, mazo: 9, calco: 10, rat: 11, heavy: 12, boss: 13, crack: 14, plain: 15, brother: 16, wood: 17 };
const FACES = {
  8: ['hhhhhhhhhhhhhhhh', 'hhhhhhhhhhhhhhhh', 'hhhsssssssssshhh', 'hhssslllllssssdh', 'hsssssssssssssdh', 'hkkkkkkddkkkkkkh', 'ddkkkkksskkkkkdd', 'sddwekdssdkewdds', 'llsssssllssssrll', 'lllsssdlldssrlll', 'sllsssdlldsrssld', 'dslsssddddssslsd', 'ddsjjjjjjjjjjsdd', 'jddjkkmmmmkkjddj', 'jjjjjjjssjjjjjjj', 'jjjjjjsllsjjjjjj'],
  9: ['dsssssssssssssdd', 'dssssssssssssssd', 'ssssssssssssssss', 'ssdssssssssssdss', 'sskkkkksskkkkkss', 'ssssssssssssssss', 'ssseekssskeessss', 'dsssssdsssdssssd', 'dssssdsssssdsssd', 'hhsssdddddddsshh', 'hhhshhhhhhhhshhh', 'hhhhhhhhhhhhhhhh', 'hhhhhmmmmmmhhhhh', 'hhhhhhhhhhhhhhhh', 'hhhhhhhhhhhhhhhh', 'dhhhhhhhhhhhhhhd'],
  10: ['bbbbbbbbbbbbbbbb', 'bbbbbbbkbbbbbbbb', 'bbbbbbbkbbbbbbbb', 'bcbbbbkbbbbbbbcb', 'bckkkkkbbkkkkkcb', 'bkkkkkkbbkkkkkkb', 'bkkgggkbbkgggkkb', 'bbkkgkkbbkkgkkbb', 'bbbkkkbccbkkkbbb', 'bbbbbbkkkkbbbbbb', 'bbbbbbkbbkbbbbbb', 'cbbbbbbbbbbbbbbc', 'cbkbkbkbkbkbkbbc', 'cbgkgkgkgkgkgkbc', 'cbkbkbkbkbkbkbbc', 'cccbbbbbbbbbbccc'],
  11: ['bbbbbbbbbbbbbbbb', 'bbbbbbbbbbbbbbbb', 'bbbbbbbbbbbbbbbb', 'cbbbbbbbbbbbbbbc', 'cbbbbbbbbbbbbbbc', 'ccbbbbbbbbbbbbcc', 'cccccccccccccccc', 'ckkkkkkkkkkkkkkc', 'kkbkbkbkkbkbkbkk', 'kgbgbgbggbgbgbgk', 'kggggggggggggggk', 'kggggggggggggggk', 'kgbgbgbggbgbgbgk', 'kkbkbkbkkbkbkbkk', 'ckkkkkkkkkkkkkkc', 'cccccccccccccccc'],
  12: ['aaaaaaaaaaaaaaaa', 'aaaaaaakkaaaaaaa', 'aaaaaaakkaaaaaaa', 'aaaaaaaaaaaaaaaa', 'kkkkkkkkkkkkkkkk', 'kggggggggggggggk', 'kggggggggggggggk', 'kkkkkkkkkkkkkkkk', 'aaaaaaakkaaaaaaa', 'bbakbakkkkabkabb', 'bbakbakkkkabkabb', 'bbakbakkkkabkabb', 'bbaaaaakkaaaaabb', 'bbbbbbbbbbbbbbbb', 'bcbcbcbcbcbcbcbc', 'cccccccccccccccc'],
  13: ['bbbbbbbbbbbbbbbb', 'bbbbcbbbbbbkbbbb', 'bbsssssssssskbbb', 'bsssssssssssskbb', 'bskkkkssskkkksbb', 'bsssssssssssssbb', 'bskggksskggkssgb', 'bsskksssskksssgb', 'bssssdsssdsssgbb', 'bssssdsssdssgbbb', 'bsssssdddsssgsbb', 'bsssssssssssssbb', 'bbssskkkkkksssbb', 'bbbsskgggggkssbb', 'bbbbbsssssssbbbb', 'bbbbbbbbbbbbbbbb'],
  16: ['hhhhhhhhhhhhhhhh', 'hhhhhhhhhhhhhhhh', 'hhhsssssssssshhh', 'hhssssssssssssdh', 'hskkkksssskkkksh', 'ssssssssssssssss', 'ssseekssskeessss', 'dssssssddssssssd', 'dsssssdssdsssssd', 'dsssssdssdsssssd', 'dssssssddssssssd', 'dsssssssssssssdd', 'ddsssmmmmmmsssdd', 'dddssssddsssdddd', 'ddddssssssssdddd', 'dddddddddddddddd']
};
const FCOL = { h: [186, 180, 170], s: [198, 146, 112], d: [150, 102, 78], e: [236, 230, 216], k: [28, 20, 20], r: [150, 60, 54], m: [122, 62, 56], b: [212, 200, 170], c: [142, 128, 102], g: [255, 82, 92, 1], a: [96, 92, 86], l: [226, 174, 136], j: [134, 98, 80], w: [214, 204, 188] };
const FHAIR = { 8: [58, 44, 36], 9: [104, 70, 42], 16: [58, 48, 44] };
const ATLAS = mkTex(128, 64, (X, Y) => {
  const cx = X >> 4, cy = Y >> 4, c = cy * 8 + cx, x = X & 15, y = Y & 15, n = .82 + hash(X, Y) * .24;
  if (FACES[c]) { const ch = FACES[c][y][x]; return ch == 'h' && FHAIR[c] ? mul(FHAIR[c], n) : mul(FCOL[ch], ch == 'g' ? 1 : n); }
  switch (c) {
    case 0: { let v = 205 * n; if (x == 0 || y == 0) v = 250; if (x == 15 || y == 15) v = 110; if (y == 10) v *= .7; if ((x == 3 || x == 12) && y == 3) v = 90; if (hash(X, Y, 9) > .93) v = 120; return [v, v, v]; }
    case 1: { const v = ((x + y) & 1 ? 190 : 150) * n; return [v, v, v]; }
    case 2: return mul([200, 200, 200], n);
    case 3: { let v = 190 * n; if (y % 5 == 0) v *= .55; if (y % 5 == 1) v *= 1.3; return [v, v, v]; }
    case 4: { const k = Math.abs(vnoise(x / 4, y / 4, 4, 3) - .5) < .06 ? .5 : 1; return mul([230, 222, 200], n * k * (y > 13 ? .7 : 1)); }
    case 5: return [255, 255, 255, 1];
    case 6: { let v = 180 * n; if (x % 8 == 0) v *= .6; return [v, v, v]; }
    case 7: return mul([210, 210, 210], .7 + hash(X, Y >> 2) * .5);
    case 14: { const k = Math.abs(vnoise(x / 4, y / 4, 4, 8) - .5) < .1; return k ? [255, 84, 96, 1] : mul([190, 178, 150], n); }
    case 17: return mul([180, 130, 90], .7 + vnoise(x, y / 6, 16, 2) * .5);
    default: return [255 * n, 255 * n, 255 * n];
  }
});

/* ---------- Material PS1 ---------- */
const NL = 8;
/* los que duermen lejos en el móvil: ver dormir.js */
const LIM = { L: [], fuera() { for (const e of this.L) if (!e.gone) { e.gone = 1; e.rig.dispose(); } this.L = []; }, todos() { } };
/* En el móvil se compila de entrada un dibujo con menos cuentas por punto. Con un interruptor dentro del programa largo no bastaba: seguía pesando y tardaba en compilar */
const LEVE = !!((window.APP || matchMedia('(pointer:coarse)').matches) && (() => { try { return localStorage.getItem('osario.dibujo') != 'completo'; } catch (e) { return true; } })());
const U = {
  uSnap: { value: new THREE.Vector2(200, 144) }, uFogC: { value: new V3() }, uFog: { value: new THREE.Vector2(10, 60) },
  uAmb: { value: new V3(.4, .4, .4) }, uSunD: { value: v3(.4, .8, .3).normalize() }, uSunC: { value: new V3(.6, .5, .4) },
  uPL: { value: Array.from({ length: NL }, () => new THREE.Vector4(0, -99, 0, 1)) }, uPC: { value: Array.from({ length: NL }, () => new V3()) }, uTime: { value: 0 }
};
const VS = `
attribute vec3 color; attribute float em;
uniform vec2 uSnap,uFog; uniform vec3 uAmb,uSunD,uSunC,uTint; uniform vec4 uPL[${NL}]; uniform vec3 uPC[${NL}]; uniform float uFogK,uEm;
varying vec3 vT,vC; varying float vF,vE;
void main(){
  vec4 w=modelMatrix*vec4(position,1.); vec3 n=normalize(mat3(modelMatrix)*normal);
  vec3 L=uAmb+uSunC*max(dot(n,uSunD),0.);
  for(int i=0;i<${NL};i++){ vec3 d=uPL[i].xyz-w.xyz; float l=length(d); float a=max(0.,1.-l/uPL[i].w); L+=uPC[i]*a*a*(.35+.65*max(0.,dot(n,d/max(l,.01)))); }
  vec4 p=projectionMatrix*viewMatrix*w; vF=clamp((p.w-uFog.x)/(uFog.y-uFog.x),0.,1.)*uFogK;
  if(p.w>.05) p.xy=floor(p.xy/p.w*uSnap+.5)/uSnap*p.w;
  vE=max(em,uEm); vC=color*uTint*mix(L,vec3(1.),vE); vT=vec3(uv*p.w,p.w); gl_Position=p;
}`;
const FS = `
uniform sampler2D map; uniform vec3 uFogC,uTint; uniform float uFlash;
varying vec3 vT,vC; varying float vF,vE;
void main(){ vec4 t=texture2D(map,vT.xy/vT.z); vec3 c=mix(t.rgb*vC,t.rgb,t.a*(1.-vE)); c=mix(c,vec3(1.,.93,.85),uFlash); gl_FragColor=vec4(mix(c,uFogC,vF*(1.-t.a*.5)),1.); }`;
function ps1mat(tex, o = {}) {
  return new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, side: o.side || THREE.FrontSide, uniforms: { ...U, map: { value: tex }, uTint: { value: new V3(1, 1, 1) }, uFogK: { value: o.fog ?? 1 }, uEm: { value: o.em || 0 }, uFlash: { value: 0 } } });
}
const MATS = {}; for (const k in TEX) MATS[k] = ps1mat(TEX[k]);
const FARMATS = {}; const farMat = k => FARMATS[k] ||= ps1mat(TEX[k], { fog: .72 });

/* ---------- Constructor de geometría ---------- */
class GB {
  constructor() { this.p = []; this.n = []; this.t = []; this.c = []; this.e = []; }
  quad(a, b, c, d, uv, col, em = 0, nu = 1, nv = 1, ao = 1) {
    const nrm = new V3().crossVectors(b.clone().sub(a), d.clone().sub(a)); if (nrm.lengthSq() < 1e-9) nrm.crossVectors(c.clone().sub(b), d.clone().sub(b)); nrm.normalize();
    const P = (u, v) => a.clone().lerp(b, u).lerp(d.clone().lerp(c, u), v);
    const V = (u, v) => { const q = P(u, v), k = lerp(ao, 1, Math.min(1, v * Math.max(1, nv * .7))); this.p.push(q.x, q.y, q.z); this.n.push(nrm.x, nrm.y, nrm.z); this.t.push(lerp(uv[0], uv[2], u), lerp(uv[1], uv[3], v)); this.c.push(col[0] * k, col[1] * k, col[2] * k); this.e.push(em); };
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const u0 = i / nu, u1 = (i + 1) / nu, v0 = j / nv, v1 = (j + 1) / nv; V(u0, v0); V(u1, v0); V(u1, v1); V(u0, v0); V(u1, v1); V(u0, v1); }
    return this;
  }
  /* caja de mundo: centro x,z base y; textura cada s metros */
  box(x, y, z, w, h, d, o = {}) {
    const s = o.s || 2, c = o.c || [1, 1, 1], st = o.step || 2.5, ao = o.ao ?? .6, tp = o.taper ?? 1, m = o.m, e = o.em || 0;
    const X = w / 2, Z = d / 2, q = (a, b, cc) => { const v = v3(a, b, cc); if (m) v.applyMatrix4(m); v.x += x; v.y += y; v.z += z; return v; };
    const A = [q(-X, 0, -Z), q(X, 0, -Z), q(X, 0, Z), q(-X, 0, Z)], T = [q(-X * tp, h, -Z * tp), q(X * tp, h, -Z * tp), q(X * tp, h, Z * tp), q(-X * tp, h, Z * tp)];
    const f = (a, b, L) => this.quad(A[a], A[b], T[b], T[a], [0, 0, L / s, h / s], c, e, Math.ceil(L / st), Math.ceil(h / st), ao);
    f(1, 0, w); f(2, 1, d); f(3, 2, w); f(0, 3, d);
    if (!o.notop) this.quad(T[3], T[2], T[1], T[0], [0, 0, w / s, d / s], c, e, Math.ceil(w / st), Math.ceil(d / st));
    if (o.bottom) this.quad(A[0], A[1], A[2], A[3], [0, 0, w / s, d / s], c, e, Math.ceil(w / st), Math.ceil(d / st));
    return this;
  }
  /* pieza de personaje: base ancha w0×d0, arriba w1×d1, celda de atlas */
  tb(x, y, z, w0, d0, w1, d1, h, cell, c = [1, 1, 1], o = {}) {
    const m = o.r ? new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...o.r)) : null, q = (a, b, cc) => { const v = v3(a, b, cc); if (m) v.applyMatrix4(m); return v.add(v3(x, y, z)); };
    const sx = o.sx || 0, sz = o.sz || 0;
    const A = [q(-w0 / 2, 0, -d0 / 2), q(w0 / 2, 0, -d0 / 2), q(w0 / 2, 0, d0 / 2), q(-w0 / 2, 0, d0 / 2)], T = [q(-w1 / 2 + sx, h, -d1 / 2 + sz), q(w1 / 2 + sx, h, -d1 / 2 + sz), q(w1 / 2 + sx, h, d1 / 2 + sz), q(-w1 / 2 + sx, h, d1 / 2 + sz)];
    const R = k => { const i = CELL[k], u = (i % 8) / 8, v = 1 - ((i >> 3) + 1) / 4, a = .004; return [u + a, v + a, u + .125 - a, v + .25 - a]; }, uv = R(cell), e = cell == 'glow' ? 1 : 0;
    this.quad(A[1], A[0], T[0], T[1], o.f ? R(o.f) : uv, o.f ? (o.fc || [1, 1, 1]) : c, e); this.quad(A[2], A[1], T[1], T[2], uv, c, e); this.quad(A[3], A[2], T[2], T[3], uv, c, e); this.quad(A[0], A[3], T[3], T[0], uv, c, e);
    this.quad(T[3], T[2], T[1], T[0], uv, c, e); this.quad(A[0], A[1], A[2], A[3], uv, c, e); return this;
  }
  build() {
    const g = new THREE.BufferGeometry(), F = (a, k) => new THREE.Float32BufferAttribute(a, k);
    g.setAttribute('position', F(this.p, 3)); g.setAttribute('normal', F(this.n, 3)); g.setAttribute('uv', F(this.t, 2)); g.setAttribute('color', F(this.c, 3)); g.setAttribute('em', F(this.e, 1)); g.computeBoundingSphere(); return g;
  }
}

/* ---------- Poses: vector de 24 valores ---------- */
const PN = 24, LEG = .46;
function P(o) {
  const v = new Float32Array(PN); const hy = o.hy || 0; v[0] = hy; v[1] = o.hp || 0; v[2] = o.hr || 0; v.set(o.t || [0, 0, 0], 3); v.set(o.h || [0, 0, 0], 6);
  v.set(o.al || [.2, 0, -.12], 9); v[12] = o.el ?? .3; v.set(o.ar || [.2, 0, .12], 13); v[16] = o.er ?? .3;
  const a = Math.acos(clamp((.94 + hy) / .94, .05, 1)); const L = o.ll || [a, -.1], R = o.lr || [a, .1]; v[17] = L[0]; v[18] = L[1]; v[19] = o.kl ?? -2 * a; v[20] = R[0]; v[21] = R[1]; v[22] = o.kr ?? -2 * a; v[23] = o.hyaw || 0; return v;
}
const POSE = {
  ready: P({ hy: -.06, t: [-.14, 0, 0], h: [.1, 0, 0], ar: [.34, 0, -.05], er: 1.3, al: [.62, 0, .42], el: 1.05 }),
  aim: P({ hy: -.09, t: [-.08, 0, 0], h: [.02, 0, .1], ar: [.98, 0, -.2], er: .68, al: [1.1, 0, .5], el: .55 }),
  roadie: P({ hy: -.26, t: [-.72, 0, 0], h: [.55, 0, 0], ar: [.5, 0, -.1], er: 1.2, al: [.75, 0, .45], el: 1 }),
  cover: P({ hy: -.44, t: [-.3, 0, 0], h: [.25, 0, 0], ar: [.5, 0, -.1], er: 1.75, al: [.7, 0, .5], el: 1.4, ll: [1.35, -.15], kl: -1.9, lr: [.55, .15], kr: -2.0 }),
  tall: P({ hy: -.05, t: [.05, 0, 0], h: [0, 0, 0], ar: [.35, 0, -.25], er: 2.1, al: [.5, 0, .5], el: 1.7 }),
  blind: P({ hy: -.44, t: [-.25, 0, 0], h: [-.2, 0, 0], ar: [2.3, 0, -.05], er: -.55, al: [.7, 0, .5], el: 1.4, ll: [1.35, -.15], kl: -1.9, lr: [.55, .15], kr: -2.0 }),
  saw: P({ hy: -.1, t: [-.2, 0, 0], h: [.1, 0, 0], ar: [1.1, 0, -.15], er: 1.15, al: [1.2, 0, .5], el: .8 }),
  down: P({ hy: -.68, hp: -1.32, t: [.25, 0, 0], h: [.7, 0, 0], ar: [2.2, 0, .3], er: .5, al: [2.5, 0, -.2], el: .3, ll: [.1, -.15], kl: -.3, lr: [.7, .35], kr: -1.3 }),
  deadF: P({ hy: -.78, hp: -1.52, t: [0, .1, 0], h: [.1, .7, 0], ar: [2.6, 0, .5], er: .4, al: [.4, 0, -.7], el: .5, ll: [0, -.2], kl: -.2, lr: [.25, .35], kr: -.7 }),
  deadB: P({ hy: -.78, hp: 1.52, t: [0, 0, .1], h: [-.1, -.5, 0], ar: [-.1, 0, 1.1], er: .4, al: [-.1, 0, -1.4], el: .5, ll: [.5, -.2], kl: -.9, lr: [0, .3], kr: -.1 }),
  stagger: P({ hy: -.12, hp: .1, t: [.45, 0, 0], h: [.3, 0, 0], ar: [.5, 0, 1.1], er: .5, al: [.5, 0, -1.1], el: .5 }),
  kneel: P({ hy: -.45, t: [-.35, 0, 0], h: [-.2, 0, 0], ar: [.5, 0, 0], er: .4, al: [.5, 0, 0], el: .5, ll: [1.45, -.1], kl: -1.45, lr: [0, .1], kr: -1.55 }),
  climb: P({ hy: -.3, t: [-.4, 0, 0], h: [.4, 0, 0], ar: [2.4, 0, .3], er: .5, al: [2.6, 0, -.3], el: .4 }),
  claw: P({ hy: -.3, t: [-.6, 0, 0], h: [.6, 0, 0], ar: [.8, 0, .2], er: .8, al: [.8, 0, -.2], el: .8 }),
  relax: P({ t: [0, 0, 0], ar: [.15, 0, .1], er: .5, al: [.1, 0, -.14], el: .25 }),
  carry: P({ t: [-.05, 0, 0], ar: [.3, 0, -.3], er: 1.1, al: [.35, 0, .45], el: 1.35 })
};
const JN = ['hips', 'torso', 'head', 'aL', 'eL', 'aR', 'eR', 'lL', 'kL', 'lR', 'kR'];
const JP = { hips: [null, 0, .95, 0], torso: ['hips', 0, .08, 0], head: ['torso', 0, .6, 0], aL: ['torso', -.37, .48, 0], eL: ['aL', 0, -.31, 0], aR: ['torso', .37, .48, 0], eR: ['aR', 0, -.31, 0], lL: ['hips', -.14, -.02, 0], kL: ['lL', 0, -LEG, 0], lR: ['hips', .14, -.02, 0], kR: ['lR', 0, -LEG, 0] };

function soldierParts(o) {
  const A = o.armor, D = A.map(v => v * .55), K = o.cloth, S = o.skin, G = {}, g = k => G[k] = new GB(), acc = o.acc, L = o.light;
  g('hips').tb(0, -.12, 0, .34, .26, .4, .28, .24, 'cloth', K).tb(0, .06, 0, .44, .32, .44, .32, .08, 'leather', [.32, .25, .2]).tb(.22, -.08, 0, .1, .16, .1, .16, .16, 'leather', [.4, .32, .24]).tb(-.22, -.08, 0, .1, .16, .1, .16, .16, 'leather', [.4, .32, .24]);
  g('torso').tb(0, 0, 0, .36, .26, .48, .32, .24, 'cloth', K).tb(0, .2, -.02, .54, .4, .62, .42, .28, 'armor', A).tb(0, .27, -.24, .4, .1, .34, .06, .19, 'armor', D).tb(-.12, .35, -.285, .08, .05, .08, .05, .08, 'glow', L).tb(.12, .35, -.285, .08, .05, .08, .05, .08, 'glow', L)
    .tb(0, .46, 0, .5, .34, .3, .26, .1, 'armor', A).tb(0, .12, .24, .38, .16, .34, .14, .36, 'metal', D).tb(-.1, .2, .33, .1, .06, .1, .06, .22, 'glow', o.pack || L).tb(.1, .16, .33, .13, .1, .13, .1, .3, 'armor', acc);
  const h = g('head'); h.tb(0, -.06, 0, .16, .16, .16, .16, .1, 'skin', S).tb(0, 0, -.01, .2, .22, .24, .25, .26, 'skin', S, { f: o.face });
  if (o.chad) { h.tb(0, -.12, .01, .24, .22, .2, .2, .16, 'skin', S.map(v => v * .85)).tb(0, -.05, 0, .19, .2, .285, .235, .11, 'skin', S.map(v => v * .72)).tb(0, -.06, -.115, .12, .06, .15, .06, .065, 'skin', S.map(v => v * .8)).tb(0, .165, -.135, .25, .03, .25, .04, .03, 'skin', S.map(v => v * .75)).tb(.05, .035, -.23, .022, .13, .022, .13, .022, 'leather', [.5, .32, .2]).tb(.05, .033, -.3, .026, .02, .026, .02, .026, 'glow', [1, .5, .2]); h.tb(0, .19, .03, .262, .26, .22, .24, .1, 'hair', o.hair).tb(0, .24, -.07, .2, .1, .14, .16, .07, 'hair', o.hair).tb(0, .1, .1, .255, .08, .26, .1, .14, 'hair', o.hair);
    G.torso.tb(0, .5, .02, .44, .3, .24, .22, .12, 'skin', S.map(v => v * .85)).tb(0, .2, -.02, .6, .42, .72, .44, .27, 'armor', A).tb(0, .02, 0, .44, .32, .54, .36, .2, 'cloth', K); }
  else if (o.helmet) h.tb(0, .16, .01, .28, .3, .24, .26, .14, 'armor', A).tb(0, .16, -.15, .28, .06, .26, .04, .05, 'armor', D);
  else if (o.hair) h.tb(0, .2, .02, .265, .27, .2, .22, .09, 'hair', o.hair).tb(0, .02, .1, .26, .09, .26, .09, .22, 'hair', o.hair);
  if (o.beard) h.tb(0, -.05, -.05, .18, .2, .22, .2, .09, 'hair', o.beard);
  for (const s of [-1, 1]) {
    const U_ = s < 0 ? 'L' : 'R';
    g('a' + U_).tb(s * .07, -.14, 0, .27, .34, .2, .26, .28, 'armor', s > 0 ? A : acc).tb(s * .08, -.17, 0, .3, .36, .29, .36, .05, 'armor', D).tb(0, -.32, 0, .14, .15, .16, .17, .28, 'skin', S);
    if (o.chad) G['a' + U_].tb(0, -.33, -.01, .17, .18, .23, .24, .2, 'skin', S).tb(0, -.3, -.07, .12, .1, .16, .12, .14, 'skin', S.map(v => Math.min(1.1, v * 1.1)));
    g('e' + U_).tb(0, o.chad ? -.3 : -.26, 0, .17, .18, o.chad ? .19 : .2, o.chad ? .2 : .21, o.chad ? .14 : .24, 'armor', A).tb(0, -.18, 0, .17, .18, .21, .22, o.chad ? .2 : .01, 'skin', S).tb(0, -.38, 0, .11, .13, .13, .14, .12, 'leather', [.3, .24, .2]);
    g('l' + U_).tb(0, -.46, 0, .2, .22, .24, .27, .48, 'cloth', K).tb(s * .08, -.32, -.02, .12, .2, .12, .22, .22, 'armor', A);
    g('k' + U_).tb(0, -.48, -.06, .22, .38, .2, .24, .14, 'leather', [.26, .22, .2]).tb(0, -.36, 0, .2, .23, .23, .26, .34, 'armor', A).tb(0, -.06, -.12, .2, .1, .18, .1, .16, 'armor', D);
  } return G;
}
function calcoParts(o = {}) {
  const B = o.bone || [1, .97, .88], D = B.map(v => v * .6), G = {}, g = k => G[k] = new GB(), R = [1, .32, .36], M = o.metal || [.42, .36, .32];
  g('hips').tb(0, -.12, 0, .26, .22, .36, .26, .22, 'crack', B).tb(0, .04, 0, .4, .3, .4, .3, .08, 'leather', [.34, .26, .22]).tb(0, -.3, -.13, .18, .03, .22, .04, .34, 'cloth', [.36, .2, .18]);
  const t = g('torso'); t.tb(0, 0, 0, .24, .2, .3, .24, .24, 'crack', B).tb(0, .2, -.02, .44, .34, .56, .4, .3, 'bone', B).tb(0, .24, -.22, .14, .06, .18, .06, .2, 'glow', R).tb(0, .46, 0, .46, .3, .26, .24, .1, 'bone', D);
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) t.tb(s * .15, .2 + i * .1, -.23, .18, .07, .16, .06, .05, 'bone', B, { r: [0, s * .3, s * .25] });
  t.tb(-.14, .36, .2, .08, .1, .03, .03, .3, 'bone', B, { r: [.7, 0, .3] }).tb(.14, .36, .2, .08, .1, .03, .03, .34, 'bone', B, { r: [.7, 0, -.3] });
  g('head').tb(0, -.07, 0, .13, .14, .13, .14, .1, 'crack', D).tb(0, 0, -.02, .19, .22, .25, .27, .27, 'bone', B, { f: o.face || 'calco' }).tb(0, .25, .02, .2, .22, .1, .12, .06, 'bone', B);
  if (o.crest) g('head2') && G.head.tb(0, .22, .04, .07, .26, .03, .1, .22, 'bone', [.8, .3, .3]);
  delete G.head2;
  for (const s of [-1, 1]) {
    const U_ = s < 0 ? 'L' : 'R';
    g('a' + U_).tb(s * .05, -.12, 0, .22, .28, .12, .16, .26, 'bone', B).tb(s * .14, .02, 0, .1, .12, .02, .02, .22, 'bone', D, { r: [0, 0, -s * .6] }).tb(0, -.32, 0, .11, .12, .14, .14, .24, 'crack', B);
    g('e' + U_).tb(0, -.28, 0, .13, .14, .15, .16, .3, s > 0 ? 'bone' : 'metal', s > 0 ? B : M).tb(0, -.4, 0, .09, .13, .11, .13, .13, 'bone', D);
    g('l' + U_).tb(0, -.46, 0, .15, .17, .2, .22, .48, 'cloth', [.4, .34, .3]).tb(s * .05, -.34, -.06, .15, .14, .14, .14, .26, 'bone', B);
    g('k' + U_).tb(0, -.48, -.07, .18, .36, .15, .2, .12, 'bone', D).tb(0, -.38, 0, .14, .16, .17, .19, .38, 'crack', B).tb(0, -.05, -.1, .14, .08, .1, .06, .18, 'bone', B);
  } return G;
}
function ratParts() {
  const B = [.92, .84, .76], G = calcoParts({ bone: B, face: 'rat' }), g = k => G[k] = new GB();
  g('head').tb(0, -.05, -.06, .16, .3, .2, .3, .1, 'crack', B).tb(0, 0, -.12, .24, .4, .2, .3, .22, 'bone', B, { f: 'rat' });
  for (const s of [-1, 1]) g('e' + (s < 0 ? 'L' : 'R')).tb(0, -.4, 0, .09, .1, .13, .14, .42, 'crack', B).tb(-.04, -.66, -.02, .02, .02, .05, .06, .28, 'bone', [1, 1, .95]).tb(.04, -.66, -.02, .02, .02, .05, .06, .28, 'bone', [1, 1, .95]);
  return G;
}
function heavyParts() {
  const G = calcoParts({ face: 'heavy', metal: [.5, .4, .34] }), M = [.5, .42, .36], H = [.62, .3, .24];
  G.torso.tb(0, .02, -.08, .56, .46, .74, .56, .5, 'armor', M).tb(0, .16, -.35, .22, .06, .22, .06, .22, 'glow', [1, .35, .38]).tb(0, .08, .3, .5, .26, .46, .22, .6, 'metal', H).tb(-.17, .62, .32, .1, .1, .08, .08, .3, 'metal', M).tb(.17, .62, .32, .1, .1, .08, .08, .3, 'metal', M);
  G.head.tb(0, -.04, .02, .3, .3, .34, .34, .2, 'armor', M).tb(0, 0, -.06, .26, .28, .28, .28, .27, 'armor', M, { f: 'heavy' });
  for (const s of [-1, 1]) { const u = s < 0 ? 'L' : 'R'; G['a' + u].tb(s * .1, -.16, 0, .34, .42, .24, .3, .36, 'armor', H); G['e' + u].tb(0, -.3, 0, .24, .25, .22, .23, .28, 'armor', M); G['l' + u].tb(0, -.4, -.03, .27, .3, .27, .3, .32, 'armor', M); G['k' + u].tb(0, -.4, -.02, .26, .3, .26, .3, .36, 'armor', H); } return G;
}
function bossParts() {
  const G = calcoParts({ face: 'boss', bone: [1, .96, .86] }), B = [1, .95, .84], R = [1, .34, .38], Z = [.62, .5, .3];
  G.torso.tb(0, .05, -.04, .5, .4, .78, .54, .5, 'bone', B).tb(0, .16, -.34, .2, .1, .24, .1, .24, 'glow', R);
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) G.torso.tb(s * .24, .1 + i * .12, -.27, .34, .08, .3, .06, .06, 'bone', B, { r: [0, s * .5, s * .2] });
  G.torso.tb(0, .1, .62, .7, .66, .3, .3, .75, 'metal', Z).tb(0, .04, .62, .78, .74, .78, .74, .08, 'metal', Z.map(v => v * .7)).tb(0, -.1, .62, .14, .14, .1, .1, .2, 'metal', [.3, .26, .22]).tb(0, .82, .4, .16, .7, .12, .5, .1, 'bone', B);
  for (const s of [-1, 1]) { const u = s < 0 ? 'L' : 'R'; G.torso.tb(s * .42, .5, .1, .2, .24, .03, .04, .75, 'bone', B, { r: [.35, 0, -s * .5] }); G['a' + u].tb(s * .1, -.2, 0, .36, .42, .2, .26, .4, 'bone', B); G['e' + u].tb(0, -.32, 0, .24, .26, .2, .22, .32, 'crack', B); G['l' + u].tb(0, -.44, 0, .26, .28, .3, .32, .44, 'bone', B); }
  G.hips.tb(0, -.75, -.2, .3, .04, .4, .05, .8, 'cloth', [.5, .14, .16]).tb(0, -.75, .2, .5, .04, .44, .05, .8, 'cloth', [.42, .12, .14]);
  G.head.tb(0, .22, .05, .36, .1, .5, .06, .34, 'bone', B); return G;
}
const RIGDEF = {
  roa: () => soldierParts({ armor: [.62, .6, .55], cloth: [.36, .32, .28], skin: [.98, .72, .55], acc: [.78, .24, .2], light: [1, .95, .8], face: 'roa', hair: [.2, .15, .12], chad: 1 }),
  mazo: () => soldierParts({ armor: [.58, .5, .34], cloth: [.3, .32, .3], skin: [.82, .56, .4], acc: [.84, .66, .26], light: [1, .95, .8], face: 'mazo', beard: [.42, .28, .17] }),
  ilan: () => soldierParts({ armor: [.62, .6, .55], cloth: [.36, .32, .28], skin: [.98, .72, .55], acc: [.78, .24, .2], light: [1, .95, .8], face: 'brother', hair: [.24, .2, .18] }),
  raso: () => calcoParts(), perdi: () => calcoParts({ bone: [.92, .8, .66], crest: 1, metal: [.6, .3, .24] }), rata: ratParts, cantero: heavyParts, jefe: bossParts
};
const RIGGEO = {};
function rigGeo(k) { if (!RIGGEO[k]) { const G = RIGDEF[k](); RIGGEO[k] = {}; for (const j in G) RIGGEO[k][j] = G[j].build(); } return RIGGEO[k]; }

/* armas: apuntan a -z */
const GUNGEO = {};
function gunGeo(k) {
  if (GUNGEO[k]) return GUNGEO[k]; const g = new GB(), M = [.4, .4, .38], D = [.24, .23, .22], R = [.72, .22, .18], B = [1, .95, .84];
  if (k == 'cantera') g.tb(0, -.06, -.1, .1, .62, .09, .58, .16, 'metal', M).tb(0, -.02, .28, .07, .22, .09, .2, .12, 'armor', D).tb(0, .02, -.6, .05, .5, .05, .5, .06, 'metal', D).tb(0, -.24, -.12, .06, .12, .07, .12, .2, 'armor', R).tb(0, .1, -.02, .05, .3, .04, .26, .05, 'armor', D).tb(0, -.12, -.5, .09, .2, .09, .24, .1, 'armor', R).tb(0, -.18, .08, .05, .08, .06, .09, .14, 'leather', D);
  if (k == 'tritu') g.tb(0, -.04, -.08, .12, .5, .11, .48, .14, 'metal', M).tb(0, -.06, .26, .07, .3, .09, .22, .12, 'wood', [.9, .8, .7]).tb(-.03, .02, -.55, .06, .5, .06, .5, .07, 'metal', D).tb(.035, .02, -.55, .06, .5, .06, .5, .07, 'metal', D).tb(0, -.05, -.5, .12, .22, .1, .22, .08, 'wood', [.9, .8, .7]).tb(0, -.18, .08, .05, .08, .06, .09, .14, 'leather', D);
  if (k == 'clavo') g.tb(0, -.04, -.05, .08, .5, .08, .46, .12, 'metal', M).tb(0, 0, -.7, .035, .9, .035, .9, .04, 'metal', D).tb(0, .1, -.05, .06, .26, .06, .26, .07, 'armor', D).tb(0, .11, -.19, .05, .02, .05, .02, .05, 'glow', [1, .4, .4]).tb(0, -.05, .3, .06, .3, .08, .22, .12, 'wood', [.8, .7, .6]).tb(0, -.18, .08, .05, .08, .06, .09, .14, 'leather', D);
  if (k == 'fusil') g.tb(0, -.05, -.1, .09, .6, .08, .56, .13, 'bone', B).tb(0, 0, -.55, .05, .46, .05, .46, .05, 'metal', D).tb(0, .05, -.15, .05, .3, .03, .3, .06, 'glow', [1, .3, .34]).tb(0, -.2, -.1, .06, .1, .07, .12, .18, 'metal', [.5, .3, .26]);
  if (k == 'gatling') { g.tb(0, -.1, -.05, .24, .6, .22, .56, .26, 'metal', M); for (const [x, y] of [[-.05, -.03], [.05, -.03], [-.05, .06], [.05, .06]]) g.tb(x, y, -.65, .05, .7, .05, .7, .05, 'metal', D); g.tb(0, -.06, -.85, .2, .06, .2, .06, .2, 'armor', [.6, .3, .24]); }
  if (k == 'maza') g.tb(0, -.03, -.5, .07, 1.7, .07, 1.7, .07, 'wood', [.7, .6, .5]).tb(0, -.2, -1.3, .34, .5, .34, .5, .42, 'metal', [.62, .5, .3]).tb(0, -.24, -1.3, .4, .12, .4, .12, .5, 'metal', [.4, .32, .22]);
  return GUNGEO[k] = g.build();
}
const DISC = (() => { const g = new GB(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, b = (i + .8) / 10 * TAU, q = (r, t, x) => v3(x, Math.sin(t) * r, Math.cos(t) * r); for (const x of [-.02, .02]) { const p = [q(0, a, x), q(.13, a, x), q(.17, b, x), q(0, b, x)]; if (x < 0) p.reverse(); g.quad(...p, [.39, .77, .48, .98], [1.1, 1.1, 1.05]); } } return g.build(); })();
const charMat = () => { const m = ps1mat(ATLAS); m.side = THREE.DoubleSide; return m; };

class Rig {
  constructor(kind, scale = 1, gun) {
    this.kind = kind; this.scale = scale; this.root = new THREE.Group(); this.mat = charMat(); this.j = {}; this.root.scale.setScalar(scale); const geo = rigGeo(kind);
    for (const n of JN) { const o = new THREE.Group(), d = JP[n]; o.position.set(d[1], d[2], d[3]); if (geo[n]) o.add(new THREE.Mesh(geo[n], this.mat)); (d[0] ? this.j[d[0]] : this.root).add(o); this.j[n] = o; }
    if (kind == 'roa') this.j.head.position.y = .67;
    this.cur = POSE.ready.slice(); this.hand = new THREE.Group(); this.hand.position.set(0, -.36, 0); this.hand.rotation.x = -Math.PI / 2; this.j.eR.add(this.hand);
    this.muzzle = new THREE.Object3D(); this.muzzle.position.set(0, .04, -.86); this.hand.add(this.muzzle); this.discs = []; this.lost = {}; if (gun) this.setGun(gun);
    this.shadow = new THREE.Mesh(SHADOWGEO, SHADOWMAT); this.shadow.scale.setScalar(scale); this.shadow.renderOrder = 1; scene.add(this.root, this.shadow); this.apply();
  }
  setGun(k) {
    if (this.gun) this.hand.remove(this.gun); this.gunK = k; this.discs = []; if (!k) { this.gun = null; return; }
    this.gun = new THREE.Group(); this.gun.add(new THREE.Mesh(gunGeo(k), this.mat));

    this.hand.add(this.gun);
  }
  to(target, k, dt) { const a = damp(k, dt), c = this.cur; for (let i = 0; i < PN; i++) c[i] += (target[i] - c[i]) * a; }
  apply() {
    const c = this.cur, j = this.j; j.hips.position.y = .95 + c[0]; j.hips.rotation.set(c[1], c[23], c[2]); if (!this.lost.torso) j.torso.rotation.set(c[3], c[4], c[5]); if (!this.lost.head) j.head.rotation.set(c[6], c[7], c[8]);
    if (!this.lost.aL) j.aL.rotation.set(c[9], c[10], c[11]); j.eL.rotation.set(c[12], 0, 0); if (!this.lost.aR) j.aR.rotation.set(c[13], c[14], c[15]); j.eR.rotation.set(c[16], 0, 0);
    j.lL.rotation.set(c[17], 0, c[18]); j.kL.rotation.set(c[19], 0, 0); j.lR.rotation.set(c[20], 0, c[21]); j.kR.rotation.set(c[22], 0, 0);
    this.shadow.position.set(this.root.position.x, .025, this.root.position.z); this.shadow.visible = this.root.visible && this.root.position.y > -.5;
  }
  wpos(n, out = new V3()) { this.j[n].updateWorldMatrix(true, false); return out.setFromMatrixPosition(this.j[n].matrixWorld); }
  muz() { this.muzzle.updateWorldMatrix(true, false); return new V3().setFromMatrixPosition(this.muzzle.matrixWorld); }
  spin(dt, s) { for (const d of this.discs) d.rotation.x -= dt * s; }
  dispose() { scene.remove(this.root, this.shadow); this.mat.dispose(); }
}
const SHADOWGEO = new THREE.CircleGeometry(.75, 24).rotateX(-Math.PI / 2), SHADOWMAT = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;void main(){float r=length(u);gl_FragColor=vec4(0.,0.,0.,.62*(1.-smoothstep(.1,1.,r)));}' });

/* ---------- Render ---------- */
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(68, 16 / 9, .08, 260);
let renderer, RT, postScene, postCam, postMat, RW = 480, RH = 270;
const POST = { uHurt: { value: 0 }, uGrey: { value: 0 }, uFade: { value: 1 }, uFlashP: { value: 0 }, uSmear: { value: 0 }, uGrain: { value: 0 }, uEsp: { value: 0 }, uLum: { value: 1 } };
function initRender(canvas) {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.autoClear = false;
  postScene = new THREE.Scene(); postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  postMat = new THREE.ShaderMaterial({
    uniforms: { t: { value: null }, r: { value: new THREE.Vector2() }, uTime: U.uTime, uBr: { value: 1 }, ...POST }, depthTest: false,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 r;uniform float uHurt,uGrey,uFade,uFlashP,uTime,uSmear,uGrain,uEsp,uBr,uLum;
float ru(vec2 p){return fract(sin(dot(p+fract(uTime*7.3)*91.,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 q=v-.5;float d=length(q*vec2(1.05,1.15));if(uEsp>.5)q.x=-q.x;vec2 u=.5+q;vec3 c=texture2D(t,u).rgb;if(uSmear>0.){c=mix(c,texture2D(t,.5+q*(1.-.05*uSmear)).rgb,.5);c.r=mix(c.r,texture2D(t,.5+q*(1.-.02*uSmear)).r,.6);}
if(uBr>.5){${LEVE ? 'vec3 b=texture2D(t,u,3.6).rgb*.62+texture2D(t,u,5.4).rgb*.38;' : 'vec3 b=texture2D(t,u,3.).rgb*.45+texture2D(t,u,4.6).rgb*.35+texture2D(t,u,6.).rgb*.2;'}c+=max(b-.2,0.)*.75;c=mix(c,b,smoothstep(.45,.85,d)*.35);}
c*=uLum;c=c/(1.+max(c-.75,0.)*.55);c=mix(c,c*c*(3.-2.*c),.42);float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,1.06);c+=vec3(-.006,.0,.012)*(1.-g);c=mix(c,vec3(g)*vec3(1.05,.98,.9),uGrey);c*=1.-smoothstep(.4,.92,d)*.72;
float e=smoothstep(.62-uHurt*.42,.8,d+sin(uTime*7.+q.x*9.)*.012)*uHurt;c=mix(c,vec3(.3,.01,.02),e*.88);c+=uFlashP;c+=(ru(gl_FragCoord.xy)-.5)*(.018+uGrain*.7*(.3+1.2*g));c*=uFade;gl_FragColor=vec4(c,1.);}`
  });
  postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat));
}
/* h = lado corto en puntos. Si el aparato no llega, afloja: primero las sombras, luego la nitidez */
const RIT = { k: 1, t: 0, n: 0, ult: 0, malo: 0, bueno: 0, som: 1 };
function resize(h) {
  const a = innerWidth / innerHeight, m = Math.min(h || 540, Math.min(innerWidth, innerHeight) * Math.min(3, devicePixelRatio || 1)) * RIT.k; if (a < 1) { RW = Math.round(m); RH = Math.round(m / a); } else { RH = Math.round(m); RW = Math.round(m * a); } renderer.setSize(RW, RH, false); RT?.dispose(); RT = new THREE.WebGLRenderTarget(RW, RH, { minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, samples: h > 400 && RIT.k > .7 ? 4 : 0 });
  postMat.uniforms.t.value = RT.texture; postMat.uniforms.r.value.set(RW, RH); U.uSnap.value.set(RW * 4, RH * 4); camera.aspect = a; camera.updateProjectionMatrix();
}
function ritmo() { const t = performance.now(), d = t - RIT.ult; RIT.ult = t; if (d > 250 || document.hidden) { RIT.t = RIT.n = 0; return; } RIT.t += d; if (++RIT.n < 45) return; const m = RIT.t / RIT.n; RIT.t = RIT.n = 0; RIT.ms = m; if (m > 24) { if (++RIT.malo > 1) { RIT.malo = 0; if (RIT.som && m < 45) RIT.som = 0; else if (RIT.k > .5) { RIT.som = 0; RIT.k = Math.max(.5, RIT.k * .82); resize(OPT.res); } } } else RIT.malo = 0; }
let antesDraw = null;
function draw() { if (!window.NOLOOP) ritmo(); antesDraw?.(); renderer.setRenderTarget(RT); renderer.clear(); renderer.render(scene, camera); renderer.setRenderTarget(null); renderer.render(postScene, postCam); }

/* cielo */
const SKY = { a: { value: new V3() }, b: { value: new V3() }, k: { value: .5 }, uInf: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(200, 16, 10), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, uniforms: { ...SKY, uTime: U.uTime, uFogC: U.uFogC }, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 p;uniform vec3 a,b,uFogC;uniform float k,uTime,uInf;float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 d=normalize(p);float y=max(d.y,0.);vec2 q=d.xz/(y+.16)*1.6+uTime*.012;float c=n(q)*.6+n(q*2.3)*.4;${LEVE ? '' : 'c=c*.75+n(q*5.1)*.17+n(q*11.)*.08;'}vec3 s=mix(a,b,pow(y,.55));s=mix(s,s*(.55+c),k*smoothstep(0.,.18,y));if(uInf<.5)s=mix(max(s,uFogC),s,smoothstep(.1,.62,y+(c-.5)*.25));
if(uInf>.5){ s=mix(s*(.35+1.3*c),s,1.-smoothstep(.02,.2,y)); float g=1.-smoothstep(0.,.05,abs(n(q*1.6+n(q*4.)*.5)-.5)); s+=vec3(.75,.13,.02)*g*smoothstep(.45,.75,n(q*.7+uTime*.01))*smoothstep(.1,.35,y)*(.55+.45*sin(uTime*.7+q.x));
 vec3 o=normalize(vec3(.22,.62,-1.)),X=normalize(cross(vec3(0.,1.,0.),o)),Y=cross(o,X); vec2 e=vec2(dot(d,X),dot(d,Y)); if(dot(d,o)>0.){ float r=length(e),R=.17,an=atan(e.y,e.x),ra=n(vec2(an*3.2+7.,uTime*.12))*.6+n(vec2(an*9.,uTime*.2+3.))*.4; float co=exp(-max(r-R,0.)*mix(19.,6.,ra)); float ab=.018+.05*pow(max(0.,sin(uTime*.21)),6.),oj=1.-smoothstep(ab*.55,ab,abs(e.y)+e.x*e.x*1.1); vec3 in_=vec3(.012,.002,.003)+vec3(1.3,.34,.05)*oj*(1.-smoothstep(.006,.016,abs(e.x))*.72)*step(r,R*.86); s=mix(s+vec3(1.5,.36,.07)*co*step(R,r),in_,1.-smoothstep(R-.006,R,r)); } }
gl_FragColor=vec4(s,1.);}`
})); sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);

sky.renderOrder = 5; /* el último de los opacos: así no se calcula el cielo que luego tapan las casas */
/* ---------- Partículas ---------- */
const PMAX = 1500, PT = { i: 0, p: new Float32Array(PMAX * 3), v: new Float32Array(PMAX * 3), c: new Float32Array(PMAX * 3), s: new Float32Array(PMAX), l: new Float32Array(PMAX), g: new Float32Array(PMAX), z: new Float32Array(PMAX) };
const PGEO = new THREE.BufferGeometry(); PGEO.setAttribute('position', new THREE.BufferAttribute(PT.p, 3)); PGEO.setAttribute('color', new THREE.BufferAttribute(PT.c, 3)); PGEO.setAttribute('size', new THREE.BufferAttribute(PT.s, 1));
const PMAT = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, h: { value: 270 } }, vertexShader: `attribute vec3 color;attribute float size;uniform float h;uniform vec2 uFog;varying vec3 c;varying float f,hu;void main(){vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);c=color;hu=smoothstep(.09,.15,size);f=clamp((p.w-uFog.x)/(uFog.y-uFog.x),0.,1.);gl_PointSize=size<=0.?0.:clamp(size*h/p.w,1.5,90.);gl_Position=size<=0.?vec4(9.):p;}`, fragmentShader: 'uniform vec3 uFogC;varying vec3 c;varying float f,hu;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;gl_FragColor=vec4(mix(c*(1.15-.5*r),uFogC,f),mix(smoothstep(1.,.35,r)*.95,(1.-r)*(1.-r)*.13,hu));}' });
const points = new THREE.Points(PGEO, PMAT); points.frustumCulled = false; scene.add(points);
function part(x, y, z, vx, vy, vz, col, size, life, grav = 9) { const i = PT.i = (PT.i + 1) % PMAX, k = i * 3; PT.p[k] = x; PT.p[k + 1] = y; PT.p[k + 2] = z; PT.v[k] = vx; PT.v[k + 1] = vy; PT.v[k + 2] = vz; const s = rnd(.75, 1.15); PT.c[k] = col[0] * s; PT.c[k + 1] = col[1] * s; PT.c[k + 2] = col[2] * s; PT.s[i] = PT.z[i] = size; PT.l[i] = life; PT.g[i] = grav; }
function burst(p, n, col, o = {}) { const sp = o.sp ?? 3, d = o.d; for (let i = 0; i < n; i++) { const a = rnd(TAU), u = rnd(-1, 1), r = Math.sqrt(1 - u * u), s = sp * rnd(.3, 1); part(p.x, p.y, p.z, Math.cos(a) * r * s + (d ? d.x * sp : 0), u * s + (o.up || 0) + (d ? d.y * sp : 0), Math.sin(a) * r * s + (d ? d.z * sp : 0), Array.isArray(col[0]) ? pick(col) : col, (o.size || .06) * rnd(.6, 1.5), (o.life || .7) * rnd(.6, 1.3), o.g ?? 9); } }
function updParts(dt) { let vi = 0;
  for (let i = 0; i < PMAX; i++) { if (PT.l[i] <= 0) { if (PT.s[i]) PT.s[i] = 0; continue; } vi++; PT.l[i] -= dt; const k = i * 3; PT.v[k + 1] -= PT.g[i] * dt; PT.p[k] += PT.v[k] * dt; PT.p[k + 1] += PT.v[k + 1] * dt; PT.p[k + 2] += PT.v[k + 2] * dt; if (PT.p[k + 1] < .03 && PT.g[i] > 0) { PT.p[k + 1] = .03; PT.v[k] *= .5; PT.v[k + 1] *= -.2; PT.v[k + 2] *= .5; } if (PT.g[i] <= 0) PT.s[i] = PT.z[i] * (1 + (1 - Math.min(1, PT.l[i])) * 1.5); if (PT.l[i] < .15 && !(PT.g[i] <= 0 && PT.z[i] > .12)) PT.s[i] = PT.z[i] * .5; }
  points.visible = !!(vi || PT.vi); if (vi || PT.vi) PGEO.attributes.position.needsUpdate = PGEO.attributes.color.needsUpdate = PGEO.attributes.size.needsUpdate = true; PT.vi = vi; PMAT.uniforms.h.value = RH * 1.1;
}
/* ceniza ambiental envolvente */
const ASHN = 420, ASHGEO = new THREE.BufferGeometry(); ASHGEO.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: ASHN * 3 }, () => rnd(24)), 3));
const ASH = { uH: PMAT.uniforms.h, uCol: { value: new V3(.8, .75, .65) }, uC: { value: new V3() }, uOn: { value: 1 }, uDi: { value: 1 } };
const ash = new THREE.Points(ASHGEO, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...ASH, uTime: U.uTime }, vertexShader: `uniform vec3 uC;uniform float uTime,uOn,uH,uDi;void main(){vec3 q=position+vec3(uTime*.7,-uTime*.8*uDi,sin(uTime*.5+position.x)*.8);q=mod(q-uC,24.)-12.+uC;vec4 p=projectionMatrix*viewMatrix*vec4(q,1.);gl_Position=p;gl_PointSize=uOn<.5?0.:clamp(uH*.02/p.w,1.4,uH*.012);}`, fragmentShader: 'uniform vec3 uCol;void main(){float r=length(gl_PointCoord*2.-1.);gl_FragColor=vec4(uCol,smoothstep(1.,.2,r)*.8);}' })); ash.frustumCulled = false; scene.add(ash);

/* calcomanías */
const DMAX = 220, DP = new Float32Array(DMAX * 18), DC = new Float32Array(DMAX * 18), DGEO = new THREE.BufferGeometry(); let di = 0; DGEO.setAttribute('position', new THREE.BufferAttribute(DP, 3)); DGEO.setAttribute('color', new THREE.BufferAttribute(DC, 3));
DGEO.setAttribute('uv', new THREE.Float32BufferAttribute(Array.from({ length: DMAX }, () => [0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1]).flat(), 2)); const decals = new THREE.Mesh(DGEO, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .85, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); decals.frustumCulled = false; scene.add(decals);
function decal(p, n, s, col) { const t = Math.abs(n.y) > .5 ? v3(1, 0, 0) : v3(-n.z, 0, n.x), a = rnd(TAU), b = new V3().crossVectors(n, t), X = t.clone().multiplyScalar(Math.cos(a)).addScaledVector(b, Math.sin(a)).multiplyScalar(s), Y = new V3().crossVectors(n, X).multiplyScalar(rnd(.6, 1)), o = p.clone().addScaledVector(n, .015 + di * .00006); const q = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]; q.forEach(([u, v], i) => { const k = di * 18 + i * 3; DP[k] = o.x + X.x * u + Y.x * v; DP[k + 1] = o.y + X.y * u + Y.y * v; DP[k + 2] = o.z + X.z * u + Y.z * v; DC[k] = col[0]; DC[k + 1] = col[1]; DC[k + 2] = col[2]; }); di = (di + 1) % DMAX; DGEO.attributes.position.needsUpdate = DGEO.attributes.color.needsUpdate = true; }
function clearDecals() { DP.fill(0); DGEO.attributes.position.needsUpdate = true; }

/* trazadoras y fogonazos */
const TRG = new THREE.BoxGeometry(1, 1, 1).translate(0, 0, .5), tracers = Array.from({ length: 40 }, () => { const m = new THREE.Mesh(TRG, new THREE.MeshBasicMaterial({ color: 0xffeebb })); m.visible = false; m.life = 0; scene.add(m); return m; }); let tri = 0;
function tracer(a, b, col = 0xffeebb) { const m = tracers[tri = (tri + 1) % 40], L = a.distanceTo(b), f = Math.min(L, rnd(2, 5)), o = a.clone().lerp(b, rnd(0, Math.max(0, 1 - f / L)) * .6); m.position.copy(o); m.lookAt(b); m.scale.set(.025, .025, f); m.material.color.set(col); m.visible = true; m.life = .05; }
const flashes = Array.from({ length: 12 }, () => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.16, 0), new THREE.MeshBasicMaterial({ color: 0xffdf90 })); m.visible = false; m.life = 0; scene.add(m); return m; }); let fli = 0;
function flash(p, s = 1, col = 0xffdf90) { const m = flashes[fli = (fli + 1) % 12]; m.position.copy(p); m.rotation.set(rnd(6), rnd(6), rnd(6)); m.scale.set(s, s * rnd(.5, 1), s * rnd(1, 1.7)); m.material.color.set(col); m.visible = true; m.life = .045; }

/* luces */
const LIGHTS = { fixed: [], dyn: [] };
function addLight(x, y, z, r, c, o = {}) { const l = { p: v3(x, y, z), r, c, ...o }; LIGHTS.fixed.push(l); return l; }
function popLight(p, r, c, life) { LIGHTS.dyn.push({ p: p.clone(), r, c, life, max: life }); }
function updLights(focus, dt) {
  /* hay 250 farolas: se eligen las cercanas tres veces por segundo y solo esas se ordenan en cada imagen */ LIGHTS.dyn = LIGHTS.dyn.filter(l => (l.life -= dt) > 0); if ((LIGHTS.t = (LIGHTS.t || 0) - dt) <= 0 || LIGHTS.de !== LIGHTS.fixed || LIGHTS.nn != LIGHTS.fixed.length || LIGHTS.fo.distanceToSquared(focus) > 4) { LIGHTS.t = .3; LIGHTS.de = LIGHTS.fixed; LIGHTS.nn = LIGHTS.fixed.length; (LIGHTS.fo ||= v3()).copy(focus); LIGHTS.ce = LIGHTS.fixed.map(l => [l.p.distanceTo(focus) - l.r, l]).sort((x, y) => x[0] - y[0]).filter((q, i) => i < 40 || q[0] < 4).map(q => q[1]); }
  const a = [...LIGHTS.dyn, ...LIGHTS.ce].filter(l => !l.off).map(l => [l.p.distanceTo(focus) - l.r - (l.max ? 20 : 0), l]).sort((x, y) => x[0] - y[0]);
  for (let i = 0; i < NL; i++) { const l = a[i]?.[1], P_ = U.uPL.value[i], C = U.uPC.value[i]; if (!l) { C.set(0, 0, 0); P_.set(0, -99, 0, 1); continue; } const k = l.max ? l.life / l.max : l.fl ? .8 + .2 * Math.sin(U.uTime.value * l.fl + l.p.x) * Math.sin(U.uTime.value * l.fl * 1.7) : 1; P_.set(l.p.x, l.p.y, l.p.z, l.r); C.set(l.c[0] * k, l.c[1] * k, l.c[2] * k); }
}

/* trozos físicos */
let gibs = []; const GIBG = [new GB().tb(0, -.05, 0, .1, .1, .07, .08, .1, 'bone').build(), new GB().tb(0, -.05, 0, .12, .08, .06, .1, .12, 'crack').build(), new GB().tb(0, -.1, 0, .05, .05, .06, .06, .22, 'bone').build()], GIBM = charMat();
function gib(obj, vel, life = 7) { if (!obj) { obj = new THREE.Mesh(pick(GIBG), GIBM); scene.add(obj); } gibs.push({ o: obj, v: vel, w: v3(rnd(-9, 9), rnd(-6, 6), rnd(-9, 9)), l: life }); return obj; }
function detach(rig, j, vel, life = 9) { if (rig.lost[j]) return; rig.lost[j] = 1; const o = rig.j[j]; scene.attach(o); gib(o, vel, life); }
function updGibs(dt) { while (gibs.length > (window.NGIB || 70)) scene.remove(gibs.shift().o); gibs = gibs.filter(g => { g.l -= dt; if (g.l <= 0) { scene.remove(g.o); return false; } const p = g.o.position; if (g.rest) return true; g.v.y -= 14 * dt; p.addScaledVector(g.v, dt); g.o.rotation.x += g.w.x * dt; g.o.rotation.y += g.w.y * dt; g.o.rotation.z += g.w.z * dt; if (p.y < .1) { p.y = .1; if (Math.abs(g.v.y) > 1.5 && GORE()) decal(v3(p.x, 0, p.z), v3(0, 1, 0), rnd(.08, .2), BLOODD); g.v.y *= -.3; g.v.x *= .5; g.v.z *= .5; g.w.multiplyScalar(.4); if (g.v.length() < .5) g.rest = 1; } return true; }); }
let GORE = () => true; const BLOOD = [[.85, .1, .16], [1, .3, .34], [.55, .04, .08]], BLOODD = [.42, .03, .07], DUST = [[.86, .82, .72], [.7, .66, .56]], SPARK = [[1, .85, .4], [1, .6, .2], [1, 1, .8]];
function bleed(p, n, d, sp = 3) { if (GORE()) { burst(p, n, BLOOD, { sp, d, size: .07, life: .8 }); if (n > 5) decal(v3(p.x + rnd(-.5, .5) + (d ? d.x : 0), 0, p.z + rnd(-.5, .5) + (d ? d.z : 0)), v3(0, 1, 0), rnd(.15, .4) + n * .006, BLOODD); } else burst(p, n, DUST, { sp, d, size: .07 }); }

/* ---------- Audio ---------- */
const AU = {
  ctx: null, vol: .8, mus: 0, int: 0,
  init() { if (this.ctx) { this.ctx.resume(); return; } try { const C = this.ctx = new (window.AudioContext || webkitAudioContext)(); this.out = C.createGain(); const cp = C.createDynamicsCompressor(); cp.threshold.value = -14; this.out.connect(cp); cp.connect(C.destination); this.out.gain.value = this.vol; this.mg = C.createGain(); this.mg.gain.value = .5; this.mg.connect(this.out); const b = this.nb = C.createBuffer(1, C.sampleRate, C.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.round(rnd(-1, 1) * 24) / 24; const r = this.rev = C.createConvolver(), rb = C.createBuffer(2, C.sampleRate * 1.6, C.sampleRate); for (let c = 0; c < 2; c++) { const e = rb.getChannelData(c); for (let i = 0; i < e.length; i++) e[i] = rnd(-1, 1) * Math.pow(1 - i / e.length, 3); } r.buffer = rb; const rg = C.createGain(); rg.gain.value = .22; r.connect(rg); rg.connect(this.out); this.next = C.currentTime + .1; this.step = 0; } catch (e) { this.ctx = null; } },
  setVol(v) { this.vol = v; if (this.ctx) this.out.gain.value = v; },
  env(g, t, a, d, v) { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); },
  noise(d, f, v, o = {}) { const C = this.ctx; if (!C) return; const t = o.t || C.currentTime, s = C.createBufferSource(), b = C.createBiquadFilter(), g = C.createGain(); s.buffer = this.nb; s.loop = true; s.playbackRate.value = o.r || 1; b.type = o.ty || 'lowpass'; b.Q.value = o.q || .7; b.frequency.setValueAtTime(f, t); if (o.f2) b.frequency.exponentialRampToValueAtTime(o.f2, t + d); this.env(g, t, o.a || .002, d, v); s.connect(b); b.connect(g); g.connect(o.to || this.out); if (o.rev) g.connect(this.rev); s.start(t, rnd(.8)); s.stop(t + d + .1); },
  tone(ty, f, d, v, o = {}) { const C = this.ctx; if (!C) return; const t = o.t || C.currentTime, s = C.createOscillator(), g = C.createGain(); s.type = ty; s.frequency.setValueAtTime(f, t); if (o.f2) s.frequency.exponentialRampToValueAtTime(o.f2, t + d); this.env(g, t, o.a || .003, d, v); let n = s; if (o.lp) { const b = C.createBiquadFilter(); b.frequency.value = o.lp; s.connect(b); n = b; } n.connect(g); g.connect(o.to || this.out); if (o.rev) g.connect(this.rev); s.start(t); s.stop(t + d + .1); },
  at(p) { return p ? clamp(1 - camera.position.distanceTo(p) / 45, .08, 1) : 1; },
  play(n, p) {
    if (!this.ctx) return; const v = this.at(p), N = (...a) => this.noise(...a), T = (...a) => this.tone(...a);
    ({
      cantera() { N(.13, 2600, .5 * v, { f2: 500, rev: 1 }); T('square', 150, .09, .3 * v, { f2: 45 }); }, tritu() { N(.38, 3400, .95 * v, { f2: 180, rev: 1 }); T('sawtooth', 120, .25, .6 * v, { f2: 30 }); setTimeout(() => { N(.05, 2500, .25, { ty: 'bandpass' }); }, 330); setTimeout(() => N(.06, 1700, .3, { ty: 'bandpass' }), 460); },
      clavo() { N(.3, 5200, .7 * v, { f2: 300, rev: 1 }); T('square', 900, .3, .3 * v, { f2: 60, rev: 1 }); }, fusil() { N(.1, 1700, .4 * v, { f2: 300, rev: 1 }); T('sawtooth', 210, .08, .22 * v, { f2: 70 }); }, gatling() { N(.09, 2000, .42 * v, { f2: 260 }); T('square', 100, .07, .25 * v, { f2: 40 }); },
      boom() { N(1.1, 900, 1.2 * v, { f2: 40, rev: 1 }); T('sine', 90, .8, 1 * v, { f2: 22 }); }, hit() { N(.06, 1500, .28 * v, { ty: 'bandpass' }); }, head() { N(.2, 2400, .6 * v, { f2: 200 }); T('square', 300, .12, .25, { f2: 60 }); }, gore() { N(.35, 900, .7 * v, { f2: 120, r: .6 }); N(.12, 3000, .3 * v, { ty: 'bandpass' }); },
      punch() { N(.12, 600, .8 * v, { f2: 90 }); T('sine', 120, .12, .6 * v, { f2: 40 }); }, whoosh() { N(.22, 900, .25 * v, { ty: 'bandpass', f2: 300, a: .06 }); }, step() { N(.06, 320, .16 * v); }, run() { N(.08, 420, .28 * v); T('sine', 70, .06, .2 * v); }, cover() { N(.16, 700, .5, { f2: 120 }); T('sine', 90, .1, .35, { f2: 40 }); },
      mag() { N(.05, 2600, .3, { ty: 'bandpass', q: 3 }); }, rel() { N(.06, 1800, .4, { ty: 'bandpass', q: 3 }); T('square', 400, .03, .1); }, perfect() { T('triangle', 880, .18, .35); T('triangle', 1320, .3, .3, { t: AU.ctx.currentTime + .06 }); }, jam() { T('square', 130, .22, .3, { f2: 70 }); N(.2, 500, .3); }, empty() { N(.03, 3000, .2, { ty: 'bandpass', q: 4 }); },
      hurt() { N(.12, 500, .5, { f2: 100 }); T('sawtooth', 130, .14, .2, { f2: 80, lp: 700 }); }, down() { T('sawtooth', 90, 1.2, .5, { f2: 30, lp: 500 }); }, growl() { T('sawtooth', rnd(60, 90), .5, .3 * v, { f2: 45, lp: 700, a: .05, rev: 1 }); N(.4, 500, .16 * v, { r: .3, a: .05 }); }, screech() { T('sawtooth', rnd(500, 700), .4, .2 * v, { f2: 180, lp: 1800, rev: 1 }); },
      bell() { [1, 2.02, 2.76, 4.1, 5.4].forEach((k, i) => T('sine', 82 * k, 4.5 / (1 + i * .5), .5 / (1 + i) * Math.max(v, .5), { rev: 1 })); N(.08, 1200, .3 * v); }, bellfar() { [1, 2.02, 2.76, 4.1].forEach((k, i) => T('sine', 70 * k, 4 / (1 + i * .5), .16 / (1 + i), { rev: 1, a: .02 })); }, pulse() { T('sine', 300, .6, .5, { f2: 1200, rev: 1 }); N(.6, 3000, .3, { ty: 'highpass', a: .1, rev: 1 }); },
      brk() { N(.5, 1400, .7 * v, { f2: 150, r: .5 }); }, door() { N(1.6, 260, .8, { a: .2, r: .4 }); T('sawtooth', 48, 1.5, .4, { lp: 300, a: .2 }); }, pick() { T('square', 520, .06, .14); T('square', 780, .1, .14, { t: AU.ctx.currentTime + .06 }); }, ui() { N(.03, 1400, .25, { ty: 'bandpass', q: 2 }); }, uiok() { N(.18, 700, .5, { f2: 90 }); T('square', 110, .15, .25, { f2: 50 }); }, bounce() { T('triangle', 900, .05, .2 * v, { f2: 500 }); }, sting() { T('sawtooth', 55, 2.4, .5, { lp: 420, rev: 1, a: .01 }); T('sawtooth', 58, 2.4, .4, { lp: 420, rev: 1 }); N(.6, 300, .8, { f2: 40, rev: 1 }); }
    })[n]?.();
  },
  saw(on, load = 0) { const C = this.ctx; if (!C) return; if (on && !this.sw) { const o = C.createOscillator(), o2 = C.createOscillator(), n = C.createBufferSource(), b = C.createBiquadFilter(), g = C.createGain(); o.type = 'sawtooth'; o2.type = 'square'; n.buffer = this.nb; n.loop = true; b.type = 'bandpass'; b.frequency.value = 1100; b.Q.value = .6; g.gain.value = .0001; const ng = C.createGain(); ng.gain.value = .8; o.connect(b); o2.connect(b); n.connect(ng); ng.connect(b); b.connect(g); g.connect(this.out); o.start(); o2.start(); n.start(); this.sw = { o, o2, n, g, b }; } if (this.sw) { const s = this.sw, t = C.currentTime; if (on) { s.g.gain.setTargetAtTime(.34 + load * .2, t, .05); const f = 95 + load * -25 + rnd(-6, 6); s.o.frequency.setTargetAtTime(f, t, .08); s.o2.frequency.setTargetAtTime(f * 1.51, t, .08); s.b.frequency.setTargetAtTime(1100 + load * 1200, t, .05); } else { s.g.gain.setTargetAtTime(.0001, t, .08); s.o.stop(t + .5); s.o2.stop(t + .5); s.n.stop(t + .5); this.sw = null; } } },
  blip(who) { const f = { ROA: 92, MAZO: 150, BASE: 330, CAMPANERO: 62, ILÁN: 150, KESSLER: 108, VIDAL: 190, BAROJA: 125, DAHL: 178, SELA: 245, CRISTAL: 78 }[who] || 160; this.tone(who == 'CAMPANERO' ? 'sawtooth' : 'square', f * rnd(.88, 1.14), .05, .055, { lp: who == 'BASE' ? 2500 : 900 }); },
  music(dt) {
    const C = this.ctx; if (!C || !this.mus) return; const bpm = this.mus == 2 ? 104 : 72, st = 60 / bpm / 4;
    while (this.next < C.currentTime + .15) {
      if (this.next < C.currentTime - 1) this.next = C.currentTime; const s = this.step++, t = this.next, b = s % 16, bar = (s >> 4) % 8, I = this.int, to = this.mg; this.next += st; const root = [41.2, 41.2, 49, 38.9, 41.2, 41.2, 55, 51.9][bar];
      if (b == 0) { this.tone('sawtooth', root, st * 15, .2, { t, lp: 260, a: .3, to }); this.tone('sawtooth', root * 1.5, st * 15, .1, { t, lp: 380, a: .5, to, rev: 1 }); this.tone('triangle', root * [4, 4.76, 4, 6, 5.34, 4, 3.56, 4.24][bar], st * 14, .07, { t, a: .8, to, rev: 1 }); }
      if (this.mus == 1) { if (b == 0 && bar % 4 == 0)[1, 2.02, 2.76].forEach((k, i) => this.tone('sine', 82 * k, 3.6, .16 / (1 + i), { t, to, rev: 1 })); continue; }
      if (I > .25) { if (b % 8 == 0 || b == 6 || (I > .7 && b == 11)) { this.tone('sine', 110, .22, .75, { t, f2: 32, to }); this.noise(.05, 900, .2, { t, to }); } if (b % 8 == 4) this.noise(.17, 1500, .4, { t, ty: 'bandpass', to, rev: 1 }); if (b % 2 == 0) this.noise(.03, 7000, .07, { t, ty: 'highpass', to }); }
      if (I > .5 && [0, 3, 6, 8, 11, 14].includes(b)) { const n = root * [2, 2, 2.38, 2, 2.67, 2.38][[0, 3, 6, 8, 11, 14].indexOf(b)]; this.tone('sawtooth', n, st * 1.6, .16, { t, lp: 900, to }); this.tone('sawtooth', n * 1.01, st * 1.6, .12, { t, lp: 700, to }); }
    }
  }
};
