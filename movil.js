'use strict';
/* OSARIO — Rendimiento: dibujar solo lo cercano, calidad que se ajusta sola, tiempo real aunque falten imágenes y sonido sin cortes */
const MOV = !!window.APP || matchMedia('(pointer:coarse)').matches;

/* ---------- Dibujar solo lo que puede verse ----------
   En el pueblo hay más de 6000 piezas. Antes se recalculaban todas en cada imagen, dos veces con sombras. */
const LIG = { n: 0, off: 0, v: [0, 0] }, FRU = new THREE.Frustum(), FRM = new THREE.Matrix4(), ESF = new THREE.Sphere();
function ligero(orig, cam) {
  const g = W?.g, S = scene.children, H = g?.children, c = cam.position, far = N.on ? (NU.uNF.value.y || 40) + 4 : 1e9, L = [], K = []; cam.updateMatrixWorld(); FRU.setFromProjectionMatrix(FRM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  const cabe = (o, r) => { const p = o.position, dx = p.x - c.x, dz = p.z - c.z, R = far + r; if (dx * dx + dz * dz > R * R) return false; ESF.center.copy(p); ESF.radius = r * Math.max(1, o.scale.x); return FRU.intersectsSphere(ESF); };
  const pon = o => { if (o._im !== LIG.n) { o._im = LIG.n; o.updateMatrixWorld(); } };
  for (const o of S) { if (!o.visible || o === g) continue; if (N.on && o.isGroup && !cabe(o, 5)) continue; pon(o); L.push(o); }
  if (g && g.parent === scene) { if (g._im !== LIG.n) { g._im = LIG.n; g.updateMatrix(); g.matrixWorld.copy(g.matrix); } for (const o of H) { if (!o.visible) continue; if (N.on && (o.isGroup || o.geometry?.type == 'OctahedronGeometry') && !cabe(o, 3)) continue; pon(o); K.push(o); } if (g.visible) L.push(g); }
  LIG.v = [L.length, K.length]; const a = scene.matrixWorldAutoUpdate; scene.children = L; if (g) g.children = K; scene.matrixWorldAutoUpdate = false;
  try { orig(scene, cam); } finally { scene.children = S; if (g) g.children = H; scene.matrixWorldAutoUpdate = a; }
}
{ const i0 = initRender; initRender = c => { i0(c); const r0 = renderer.render.bind(renderer); renderer.render = (s, cam) => s === scene && !LIG.off ? ligero(r0, cam) : r0(s, cam); }; const d0 = draw; draw = () => { LIG.n++; d0(); }; }

/* ---------- Calidad automática ----------
   Mide cada imagen. Si no llega, baja en menos de un segundo; si va sobrado, sube un escalón. Recuerda lo que aguanta este aparato. */
const NIVEL = [[.5, 0, 0], [.62, 0, 0], [.76, 0, 0], [.88, 2, 0], [1, 4, 0], [1, 4, 1]], CAL = { n: MOV ? clamp(store.get('cal3', 1), 0, 4) : 5, tope: MOV ? 4 : 5, buena: 0, t: 0, k: 0, lentas: 0, cpu: 0, gt: 0, fps: 0, sim: 0 };
SOMB.uBar.value = CAL.n < 2 ? 1 : 0; RIT.som = NIVEL[CAL.n][2]; RIT.k = NIVEL[CAL.n][0];
function calidad(n) { n = clamp(n, 0, 5); if (n == CAL.n) return; const r = NIVEL[n][0] != NIVEL[CAL.n][0] || NIVEL[n][1] != NIVEL[CAL.n][1]; CAL.n = n; CAL.buena = 0; SOMB.uBar.value = n < 2 ? 1 : 0; RIT.k = NIVEL[n][0]; RIT.som = NIVEL[n][2]; if (r) resize(OPT.res); if (MOV) store.set('cal3', n); CAL.gt = performance.now() + 700; }
resize = h => {
  const a = innerWidth / innerHeight, m = Math.max(200, Math.min(h || 540, Math.min(innerWidth, innerHeight) * Math.min(3, devicePixelRatio || 1)) * RIT.k), w = Math.round(a < 1 ? m : m * a), q = Math.round(a < 1 ? m / a : m), s = h > 400 ? NIVEL[CAL.n][1] : 0;
  camera.aspect = a; camera.updateProjectionMatrix(); if (RT && RW == w && RH == q && RT.samples == s) return; RW = w; RH = q; renderer.setSize(RW, RH, false); RT?.dispose(); RT = new THREE.WebGLRenderTarget(RW, RH, { minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, samples: s }); postMat.uniforms.t.value = RT.texture; postMat.uniforms.r.value.set(RW, RH); U.uSnap.value.set(RW * 4, RH * 4); };
ritmo = () => { const t = performance.now(), d = t - RIT.ult, P = HZ.obj; RIT.ult = t; if (d > 1500 || document.hidden || t < CAL.gt || G.mode == 'load') { CAL.t = CAL.k = CAL.lentas = CAL.cpu = 0; return; }
  CAL.t += Math.min(d, 300); CAL.k++; CAL.cpu += CAL.ult || 0; if (d > P * 2) CAL.lentas++; if (CAL.k < 40 && CAL.t < 900) return; const m = CAL.t / CAL.k, cpu = CAL.cpu / CAL.k, le = CAL.lentas / CAL.k; CAL.t = CAL.k = CAL.lentas = CAL.cpu = 0; RIT.ms = m; CAL.pro = cpu; if (N.md != 'juego' && N.md != 'cine' && G.mode != 'play') return;
  if (m > P * 1.38) { CAL.buena = 0; if (CAL.sub && t - CAL.sub < 60000) CAL.tope = Math.max(0, CAL.n - 1); CAL.sub = 0; CAL.sim = cpu > 14 ? 1 : CAL.sim; /* si lo que pesa es el dibujo, menos puntos; si es el cálculo, no arregla nada bajarlos más */ if (CAL.n > 0 && !(cpu > m * .8 && CAL.n <= 2)) calidad(CAL.n - (m > P * 2.7 ? 3 : m > P * 1.9 ? 2 : 1)); }
  else if (m < P * 1.12 && le < .04) { if (++CAL.buena > (MOV ? 9 : 5) && CAL.n < CAL.tope) { CAL.sub = t; calidad(CAL.n + 1); } } else CAL.buena = 0; };

/* ---------- El reloj ----------
   Con menos de 20 imágenes por segundo el juego iba a cámara lenta. Ahora da varios pasos por imagen y Simón anda siempre a su velocidad. */
/* cada cuánto refresca de verdad la pantalla: con 90 Hz se dibujaba una de cada dos y la calidad bajaba sola sin motivo */
const HZ = { per: 16.7, obj: 16.7, cada: 1, u: 0, L: [] };
function mideHz(now) { const d = now - HZ.u; HZ.u = now; if (d < 4 || d > 40) return; HZ.L.push(d); if (HZ.L.length < 60) return; HZ.L.sort((a, b) => a - b); HZ.per = Math.min(HZ.per, HZ.L[12]); HZ.L = []; HZ.cada = Math.max(1, Math.round((HZ.obj > 20 ? 32 : 15) / HZ.per)); }
/* Si el móvil no llega a 60 ni con lo mínimo, mejor 30 clavadas y más nitidez que ir dando saltos entre 25 y 50 */
{ const r0 = ritmo; let mal = 0, u = 0; ritmo = () => { const a = CAL.n; r0(); if (!MOV || HZ.obj > 20 || RIT.ms === u) return; u = RIT.ms; if (N.md != 'juego') return; mal = (a <= 1 || CAL.pro > 13) && RIT.ms > 21 ? mal + 1 : 0; if (mal > 2) { HZ.obj = 33.4; HZ.cada = Math.max(1, Math.round(32 / HZ.per)); CAL.buena = 0; CAL.gt = performance.now() + 700; store.set('t303', 1); } }; }
/* en el móvil se empieza a 30 fijas; si va muy sobrado, prueba 60 una vez por sesión y vuelve si no las aguanta */
if (MOV) { HZ.obj = 33.4; const r0 = ritmo; let b = 0, u = 0, ya = store.get('t303', 0); ritmo = () => { r0(); if (ya || RIT.ms === u || N.md != 'juego') return; u = RIT.ms; b = RIT.ms < 35 && CAL.pro < 7 ? b + 1 : 0; if (b > 8) { ya = 1; HZ.obj = 16.7; HZ.cada = Math.max(1, Math.round(15 / HZ.per)); CAL.gt = performance.now() + 700; } }; }
/* lo que falla queda apuntado para el panel de rendimiento */
const FALLOS = []; { const f = m => { m = String(m || '').slice(0, 140); const v = FALLOS.find(q => q[0] == m); v ? v[1]++ : FALLOS.length < 6 && FALLOS.push([m, 1]); }; addEventListener('error', e => e.message && f(e.message + ' ' + (e.filename || '').split('/').pop() + ':' + e.lineno)); addEventListener('unhandledrejection', e => f(e.reason?.message || e.reason)); const c = console.error; console.error = (...a) => { f(a.map(q => q?.message || q).join(' ')); c.apply(console, a); }; }
/* ---------- Si el navegador le quita la gráfica al juego ----------
   Los móviles con poca memoria la quitan y la pantalla se queda en negro. Se pide de vuelta, con menos peso, y el mundo espera. */
const GLP = { on: 0, n: 0 };
{ const v = $('view'), av = () => { let d = $('glp'); if (!d) { d = document.createElement('div'); d.id = 'glp'; d.style.cssText = 'position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:#0b0a0a;color:#e4e0d6;font:20px var(--f);text-align:center;padding:20px'; document.body.append(d); } return d; };
  v.addEventListener('webglcontextlost', e => { e.preventDefault(); GLP.on = 1; GLP.n++; const d = av(); d.textContent = 'El móvil se ha quedado sin memoria para la imagen. Recuperándola.'; d.style.display = 'grid'; try { guarda(); } catch (e) { } });
  v.addEventListener('webglcontextrestored', () => { CAL.tope = Math.max(0, Math.min(CAL.tope, CAL.n - 1)); CAL.n = Math.min(CAL.n, CAL.tope); RIT.k = NIVEL[CAL.n][0]; RIT.som = NIVEL[CAL.n][2]; if (MOV) store.set('cal3', CAL.n); setTimeout(() => { try { RT = null; resize(OPT.res); } finally { GLP.on = 0; av().style.display = 'none'; } }, 60); }); }

{ let ul = 0; frame = now => { requestAnimationFrame(frame); mideHz(now); if (MOV && now - ul < HZ.per * (HZ.cada - .5)) return; if (GLP.on) { ul = now; return; } if (window.RESZ && now - RESZ > (MOV ? 220 : 60)) { window.RESZ = 0; if (innerWidth > 40 && innerHeight > 40) resize(OPT.res); } let raw = ul ? (now - ul) / 1000 : .016; ul = now; if (raw > .6) raw = .016; raw = Math.min(raw, MOV ? .15 : .2); last = now; const t = performance.now(), n = MOV ? raw > .095 ? 2 : 1 : Math.max(1, Math.ceil(raw / .051)); for (let i = 0; i < n; i++) step(raw / n); const t1 = performance.now(); draw(); const t2 = performance.now(); CAL.ult = t2 - t; window.mideImg?.(now, t1 - t, t2 - t1); }; }

/* ---------- Texturas: que no entren de golpe al doblar una esquina ---------- */
function precarga() { if (!MOV) return; const L = [MAPA.value, ...Object.values(NTEX).flat()].filter(t => t?.image); const una = () => { const t = L.shift(); if (!t) return; const f = () => { try { renderer.initTexture(t); } catch (e) { } setTimeout(una, 30); }; t.image.decode ? t.image.decode().then(f, f) : f(); }; una(); }

/* ---------- Sonido ---------- */
if (MOV) {
  const C0 = window.AudioContext || window.webkitAudioContext; if (C0) window.AudioContext = function () { try { return new C0({ latencyHint: 'playback', sampleRate: 24000 }); } catch (e) { try { return new C0({ latencyHint: 'playback' }); } catch (e) { return new C0(); } } };
  const V = []; /* cuándo acaba cada voz */ const cabe = (d, v, o) => { if (!isFinite(d + v)) return false; const t = AU.ctx.currentTime; for (let i = V.length; i--;) if (V[i] < t) { V[i] = V[V.length - 1]; V.pop(); } if (v < .012 || V.length > 22 || V.length > 12 && v < .12) return false; V.push((o.t || t) + d); return true; };
  const n0 = AU.noise, t0 = AU.tone, i0 = AU.init; AU.noise = function (d, f, v, o = {}) { if (this.ctx && cabe(d, v, o)) n0.call(this, d, f, v, o); }; AU.tone = function (ty, f, d, v, o = {}) { if (this.ctx && cabe(d, v, o)) t0.call(this, ty, f, d, v, o); };
  /* el eco era lo más caro del sonido: más corto y en una sola pista */ AU.init = function () { const nu = !this.ctx; i0.call(this); if (nu && this.ctx) { const C = this.ctx, b = C.createBuffer(1, C.sampleRate * .8 | 0, C.sampleRate), e = b.getChannelData(0); for (let i = 0; i < e.length; i++) e[i] = rnd(-1, 1) * Math.pow(1 - i / e.length, 3); this.rev.buffer = b; } };
}

/* ---------- Los que están lejos piensan menos a menudo ---------- */
{ const u0 = eneUpd; let k = 0; eneUpd = (e, dt) => { const p = N.p; if (!p || e.tur || N.md != 'juego' || e.K?.jefe || e.K?.elit || e.st == 'agarra' || p.gr == e || e.rd && !e.rd.zz && e.st != 'dead') { e.dtA = 0; return u0(e, dt); } const dx = e.pos.x - p.pos.x, dz = e.pos.z - p.pos.z, D = dx * dx + dz * dz, F = Math.max(30, NU.uNF.value.y + 7); if (D < F * F) { const a = e.dtA || 0; e.dtA = 0; return u0(e, Math.min(.1, dt + a)); } e.dtA = (e.dtA || 0) + dt; if (e.tuU === undefined) e.tuU = k++ % 6; if (e.dtA > .16 + e.tuU * .01) { const a = Math.min(.25, e.dtA); e.dtA = 0; u0(e, a); } }; }
