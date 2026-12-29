'use strict';
/* OSARIO — Sentidos. Nadie adivina dónde estás. Te ven, te oyen o no lo saben; y si te pierden van a donde te vieron por última vez, miran, hurgan y se cansan.
   A oscuras y quieto pasan de largo, salvo que te hayan visto meterte. Un hachazo en la pared los trae. Entre ellos y los vecinos, lo mismo. */
const SEN = { no: null, ru: null, lum: 1, lt: 0, osc: 0, vis: 0, san: 0 }, PASS_ = ['quieta', 'reza', 'come', 'llora'], LOSE = ['caza', 'estatua', 'danza'];
const aptoS = e => viva(e) && !e.viv && !e.eco && !e.inm && !e.acom && !e.gone && (!e.K.jefe || e.K.elit) && e != N.jefe && !e.sue && e.kind != 'emud' && e.kind != 'nest' && !e.K.flo && !e.K.cri && e.ciega == null && !(e.alm && e.id == 'primero');
/* cuánta luz da en Simón: su lámpara, farolas, velas, bidones */
function lumS() { const p = N.p.pos, T = U.uTime.value; if (N.luz) return 1; if (Math.abs(T - SEN.lt) < .3) return SEN.lum; SEN.lt = T; let s = 0; for (const l of LIGHTS.ce || []) { if (l.off || l == W.lfs && 0) continue; const d = Math.hypot(l.p.x - p.x, l.p.z - p.z); if (d >= l.r) continue; const k = 1 - d / l.r, c = (l.c[0] + l.c[1] + l.c[2]) / 3 * k * k; if (c > .05 && W.los(v3(l.p.x, Math.min(l.p.y, 2), l.p.z), v3(p.x, 1.1, p.z))) s += c; } return SEN.lum = Math.min(1, s * 1.6); }
const frenteS = (o, q) => Math.abs(angDiff(o.yaw, yawTo(o.pos, q)));
function veS(e, pas) {
  const p = N.p; if (!viva(p) || sanV() && enSan(p.pos)) return false; const D = dist2(e.pos, p.pos), T = U.uTime.value, s = e.sn, a = frenteS(e, p.pos), l = lumS(), fr = s && T - s.v < 1.4; if (D > 24) return false;
  if (D < (a < 1.9 ? 1.25 : .75) * Math.max(1, e.sc * .9)) return W.los(e.chest(), p.chest());
  const mov = p.vz > 4 ? 1.35 : p.vz > .5 || p.st != 'libre' ? 1 : .34; let r = N.luz ? pas ? 11 : 19 : lerp(3.4 * mov, 13, l); r *= [.8, 1, 1.1, 1.2][OPT.dif] * (1 - .45 * (N.ven || 0)); if (fr) r = Math.max(r * 1.4, 8);
  const f = fr ? a < 2.2 ? 1 : .5 : a < 1 ? 1 : a < 1.65 ? .55 : 0; return D < r * f && W.los(e.chest(), p.chest()); }
/* andar no se oye; correr y pelear, sí */
function oyeS(e) { const p = N.p; if (sanV() && enSan(p.pos)) return false; const r = p.vz > 4 ? 9.5 : ['golpe', 'golpazo', 'giro', 'remate', 'presa'].includes(p.st) ? 6 : 0; if (!r) return false; const D = dist2(e.pos, p.pos); return D < r * .55 || D < r && W.los(e.chest(), p.chest()); }
/* en general: ¿este ve a aquel? */
const vedS = (o, t) => { if (t == N.p) return veS(o); const D = dist2(o.pos, t.pos); if (D < 1.6) return true; const v = Math.hypot(t.vel?.x || 0, t.vel?.z || 0); if (v > 3 && D < 8) return true; return D < (t.vm == 'escond' ? 3.5 : v > .4 ? 14 : 9) && frenteS(o, t.pos) < 1.3 && W.los(o.chest(), t.chest()); };
function sentido(e) { const s = e.sn ||= { v: -99, q: null, d: null, s: 0, t: rnd(.15), ok: 0, u: 0 }, T = U.uTime.value, p = N.p; if (s.v > T + 1) s.v = -99; if (T < s.t && s.t - T < 1) return s; const dt = clamp(T - s.u, 0, .4); s.u = T; s.t = T + (MOV ? .22 : .14);
  const pas = PASS_.includes(e.st), ve = veS(e, pas), oi = !ve && oyeS(e); s.ok = ve || oi ? 1 : 0; s.ve = ve; if (ve || oi) { s.v = T; (s.q ||= v3()).copy(p.pos); s.d = Math.hypot(p.vel.x, p.vel.z) > .6 ? Math.atan2(-p.vel.x, -p.vel.z) : null; const D = dist2(e.pos, p.pos); s.s += dt * (oi ? 1.6 : D < 5 ? 3 : 1.5); }
  else { s.s = Math.max(0, s.s - dt * .5); /* si te acaba de ver meterte por ahí, sabe por dónde */ if (T - s.v < .9 && s.q && !(sanV() && enSan(p.pos))) s.q.copy(p.pos); } return s; }

/* ---------- Buscar ---------- */
const VOZB = e => e.K.gat ? ['castan', 'garra', 'grune'] : { risa: ['rie', 'susurro'], pena: ['solloza', 'gime'], furia: ['grune', 'gime'], ausente: ['murmura', 'susurro'] }[e.an] || ['gime', 'murmura', 'susurro'];
function limpiaS(e) { e.tiemb = 0; e.y = 0; e.cp = null; e.av = 0; e.dep = 0; e.path = null; e.rp = 0; e.pq = null; e.pqo = null; e.riv = null; e.did = 0; }
function buscaS(e, q, cur) { const s = e.sn; limpiaS(e); if (!q) { e.set('quieta'); e.mk = 4; return; } if (e.ace) { e.ac0 = 1; e.ace = 0; e.ocu = 0; } s.s = 0; e.ra = { f: 0, q: q.clone(), n: 0, N: (e.K.elit ? 4 : 2) + (rnd(3) | 0), cur: cur ? 1 : 0, so: rnd(.3, 1.4), ya: [], T: rnd(1.4, 2.6) }; e.set('rastrea'); NS.play(pick(VOZB(e)), e.pos, .9); }
function acabaS(e) { const s = e.sn; e.ra = null; s.q = null; s.s = 0; limpiaS(e); if (e.ac0 && !e.arr) { e.ac0 = 0; e.ace = 1; e.nh = 0; e.vio = 0; e.set('observa'); return; } e.set('quieta'); e.hab = e.K.gat ? 'sigue' : pick(['vaga', 'mece', 'llora', 'vaga']); }
/* dónde mirar luego: hacia donde corrías, y los rincones de alrededor */
function rinconS(e, R) { const s = e.sn, r = e.ra, L = region(r.q, 11); let m = null, b = -1e9; for (let i = 0; i < 16 && L.length; i++) { const q = pick(L), d = dist2(q, e.pos); if (d < 2.2 || r.ya.some(o => dist2(o, q) < 2.6)) continue; let v = rnd(3) - Math.abs(d - 5) * .35; if (s.d != null) v += Math.cos(angDiff(s.d, yawTo(r.q, q))) * 3; for (const [x, z] of [[1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]]) if (W.blocked(q.x + x, q.z + z)) v += .7; if (v > b) { b = v; m = q; } } void R; return m; }
function rastreaUpd(e, dt) {
  const p = N.p, r = e.ra, s = e.sn, D = dist2(e.pos, p.pos), g = e.K.gat && !e.arr; e.base(dt); if (e.gone) return; const v = ve(e); if (!r || D > 60) return acabaS(e);
  if (s.ok && s.s > (r.f < 2 ? .16 : .28)) { e.ra = null; e.tiemb = 0; if (e.K.elit) { e.set('caza'); e.cool = Math.max(e.cool || 0, .5); } else { e.set('alerta'); e.wt = .22; } NS.play(e.K.gat ? 'chilla' : 'berrido', e.pos); return; }
  let ps = e.arr ? NP_.arr : g ? gt(e) : NP_.acecha, k = 8, m = 0; const V = Math.max(1.5, e.K.v) * (e.arr ? .6 : 1); r.t = (r.t || 0) + dt; if ((r.so -= dt) <= 0) { r.so = rnd(2.2, 4.8); if (r.f < 3) NS.play(pick(VOZB(e)), e.pos, .85); }
  const va = (q, sp, tope) => { if (dist2(e.pos, q) < .9 || r.t > tope) return 1; if (!W.walk(e.pos, q) && (r.pp = (r.pp ?? .2) - dt) <= 0) { r.pp = 1.6; if (!W.path(e.pos, q)) { const d = r.f == 0 && sabeP(e) && puertaEntre(e.pos, q); if (d && !(sanV() && enSan(q)) && !r.pu) { r.pu = 1; const R = r; if (aPuerta(e, d, null)) { e.ra = null; e.raP = { ...R, t: 0 }; return 2; } } return 1; } } hacia(e, q, sp, dt, 6); return 0; };
  if (r.f == 0) { const a = va(r.q, r.cur ? V * .75 : V * 1.15, 12); if (a == 2) return; m = Math.sin(r.t * 2.4 + e.seed) * .5; if (a) { r.f = 1; r.t = 0; r.T = rnd(1.5, 2.8); r.y = e.yaw; } }
  else if (r.f == 1) { e.go(0, 0, 0, dt); const w = Math.sin(r.t / r.T * TAU); e.turn(r.y + w * 1.5, dt, 3); m = clamp(w * 1.4, -1.3, 1.3); if (!g && !e.arr) ps = r.t < r.T * .5 ? NP_.oye : NP_.asoma; k = 5; if (r.t > r.T) { r.t = 0; r.n++; const q = r.n <= r.N ? rinconS(e) : null; if (q) { r.g = q; r.ya.push(q); r.f = 2; } else { r.f = 3; NS.play(pick(e.K.gat ? ['gime'] : ['solloza', 'gime', 'rie']), e.pos, .9); } } }
  else if (r.f == 2) { m = Math.sin(r.t * 1.9 + e.seed) * .9; if (va(r.g, V * .7, 7)) { r.f = 1; r.t = 0; r.T = rnd(1, 2.2); r.y = e.yaw; } }
  else if (r.f == 3) { /* se rinde: se le caen los brazos y se le va la cabeza */ e.go(0, 0, 0, dt); ps = e.arr ? NP_.arr : g ? gt(e) : NP_.quie; k = 4; if (r.t > 1.7) { r.f = 4; r.t = 0; r.n = 0; r.N = rnd() < .3 ? 0 : 2 + (rnd(3) | 0); const L = region(e.pos, 20); r.pt = []; for (let i = 0; i < r.N && L.length; i++) r.pt.push(pick(L)); } }
  else { /* y vuelve a rondar, sin buscar a nadie */ const q = r.pt[r.n]; if (!q) return acabaS(e); if (r.es > 0) { r.es -= dt; r.t = 0; e.go(0, 0, 0, dt); m = Math.sin(U.uTime.value * .9 + e.seed) * .8; ps = e.arr ? NP_.arr : g ? gt(e) : NP_.esp; if (r.es <= 0) r.n++; } else { ps = e.arr ? NP_.arr : g ? gt(e) : NP_.esp; if (va(q, V * .5, 22)) r.es = rnd(1.5, 4); } }
  mira_(e, m); if (v) mueve(e, ps, k, dt); else e.sync(); }

/* ---------- Oír ---------- */
{ const r0 = ruido, d0 = despiertaN; ruido = (p, r) => { SEN.ru = p; try { r0(p, r); } finally { SEN.ru = null; } };
  despiertaN = e => { if (SEN.no == e) return; const q = SEN.ru; if (q && aptoS(e) && !N.jefe && !N.fila && N.md == 'juego') { if (!['quieta', 'reza', 'come', 'rastrea', 'observa'].includes(e.st) || e.nac) return; const s = sentido(e), d = dist2(e.pos, q); if (s.ok && s.s > .5) { if (e.st != 'rastrea') d0(e); return; } const j = Math.min(2, d * .1), t = v3(q.x + rnd(-j, j), 0, q.z + rnd(-j, j)); W.push(t, .4); if (sanV() && enSan(t)) return; s.q = t.clone(); s.d = null; if (e.st == 'rastrea' && e.ra?.f == 0 && dist2(e.ra.q, t) < 2) return; buscaS(e, t, 1); return; } d0(e); }; }
{ const h0 = herir; herir = (e, dm, t, d, o) => { if (viva(e) && aptoS(e) && N.p) { const s = e.sn ||= { v: -99, q: null, s: 0, t: 0, u: 0 }; if (e.st == 'rastrea') { e.ra = null; e.tiemb = 0; e.st = 'caza'; } if (N.md == 'juego' && dist2(e.pos, N.p.pos) < 26) { s.v = U.uTime.value; s.s = 1; (s.q ||= v3()).copy(N.p.pos); } } return h0(e, dm, t, d, o); }; }
{ const m0 = mata; mata = (e, d, t) => { e.ra = null; return m0(e, d, t); }; }

/* ---------- Mandar ---------- */
{ const u0 = eneUpd; eneUpd = (e, dt) => {
  const p = N.p; if (!p || N.md != 'juego' || !viva(p) || N.jefe || N.fila) { if (e.st == 'rastrea') { if (!viva(p || e) || N.md != 'juego') { e.base(dt); return; } e.ra = null; e.st = 'caza'; } return u0(e, dt); }
  if (e.kind == 'emud') { if (viva(e)) ellaS(e, dt); return u0(e, dt); }
  if (!aptoS(e)) { if (e.st == 'rastrea') { e.ra = null; e.st = 'caza'; } return u0(e, dt); }
  const T = U.uTime.value;
  if (e.st == 'bronca' && e.riv?.vm) { const r = e.riv; if ((e.brt = (e.brt ?? 0) - dt) <= 0) { e.brt = .25; if (vedS(e, r) && !(sanV() && enSan(r.pos))) { e.brT = T; (e.brQ ||= v3()).copy(r.pos); } else if (!(e.brT > T - 20)) { e.brT = T; (e.brQ ||= v3()).copy(r.pos); } } if (T - e.brT > 2.4) { sentido(e); e.sn.q = e.brQ.clone(); e.sn.d = null; e.brT = -99; if (r.vm == 'templo' || sanV() && enSan(r.pos)) { e.riv = null; e.sn.q = null; } return buscaS(e, e.sn.q); } return u0(e, dt); }
  if (dist2(e.pos, p.pos) > 46 && e.st != 'rastrea' && !LOSE.includes(e.st)) return u0(e, dt);
  const nue = !e.sn, s = sentido(e), a = e.st; if (nue && !PASS_.includes(a) && dist2(e.pos, p.pos) < 24 && !(sanV() && enSan(p.pos))) { /* si nace cazando, algo sabe */ s.v = T; (s.q ||= v3()).copy(p.pos); }
  if (a == 'rastrea') return rastreaUpd(e, dt);
  /* al salir de una puerta sigue con lo que hacía */
  const pac = e.K.elit ? 2.2 : a == 'caza' ? 1.3 : 2; if (LOSE.includes(a) && T - s.v > pac) { const R = e.raP; e.raP = null; if (R && s.q) { buscaS(e, s.q); if (e.ra) { e.ra.pu = 1; } return; } return buscaS(e, s.q); }
  if (e.ace && ['escondido', 'rodea'].includes(a) && T - s.v > 9) return buscaS(e, s.q);
  if (PASS_.includes(a)) { if (s.ok && s.s > .42 && !(e.olv > T)) { if (e.K.elit) { SEN.no = null; return u0(e, dt); } despiertaN(e); return u0(e, dt); }
    SEN.no = e; try { u0(e, dt); } finally { SEN.no = null; } /* los grandes no preguntan: si no te ha visto, no te ha visto */ if (e.st == 'caza' && !s.ok) { e.st = a; e.t = 1; } return; }
  u0(e, dt); }; }
/* Ella tarda más en rendirse. Y a veces no se ha rendido */
function ellaS(e, dt) { const M = e.mu; if (!M || !M.t && M.t !== 0) return; const s = sentido(e), T = U.uTime.value, D = dist2(e.pos, N.p.pos); if (e.st == 'muCaza') { if (T - s.v > 7 && M.t > 5 && s.v > 0) { NS.play('mudaR', e.pos, .8); mudaHuye(e); M.fin = rnd() < .55 ? T + rnd(8, 18) : 0; s.v = T; } } else if (e.st == 'muHuye' || e.st == 'muEspera') { if (M.fin && T > M.fin && T < M.fin + 30 && D < 45 && D > 6 && !(sanV() && enSan(N.p.pos))) { M.fin = 0; M.obj = null; M.vis = 0; M.lado = rnd() < .5 ? -1 : 1; e.set('muAcecha'); M.t = 0; } } }

/* ---------- La Olvidada: cruzas la raya y no has existido ---------- */
function olvidanS() { for (const e of [...N.ene, ...LIM.L]) { if (!aptoS(e)) { if (e.kind == 'emud' && viva(e) && ['muCaza', 'muAcecha', 'muMira'].includes(e.st)) { mudaHuye(e); if (e.mu) e.mu.fin = 0; } continue; } const s = e.sn; if (s) { s.v = -99; s.q = null; s.s = 0; s.ok = 0; } e.raP = null; if (PASS_.includes(e.st) || e.st == 'observa' || e.rd || e.st == 'bronca' && e.riv && !enSan(e.riv.pos)) continue; if (['tirado', 'roto', 'rod', 'tamb', 'victima', 'falsa', 'cola', 'nace'].includes(e.st)) continue; e.ra = null; limpiaS(e); e.ocu = 0; if (e.ace) { e.ace = 0; e.ac0 = 0; } if (delira(e)) { empieza(e, 'olvida'); e.dur = rnd(7, 11); } else e.set('quieta'); e.olv = U.uTime.value + rnd(9, 14); } }
{ const d0 = dir; let t = 0; dir = dt => { d0(dt); const p = N.p; if (N.md != 'juego' || !p || !N.S) return; const d = sanV() && enSan(p.pos) ? 1 : 0; if (d && !SEN.san) olvidanS(); SEN.san = d;
  /* la cara del colgante se apaga cuando nadie puede verte: es lo único que te lo dice */ if ((t -= dt) > 0) return; t = .2; const q = !d && !N.luz && lumS() < .2 && p.vz < 4 && !N.ene.some(e => viva(e) && !e.viv && (e.sn?.ok || e.K.jefe && !e.K.elit && !PASS_.includes(e.st)) && dist2(e.pos, p.pos) < 24) ? 1 : 0; if (q != SEN.osc) { SEN.osc = q; const i = $('njau'); if (i) { i.style.transition = 'filter .6s'; i.style.filter = q ? 'brightness(.32) saturate(.4)' : ''; } } }; }
{ const e0 = entra; entra = () => { SEN.osc = SEN.san = 0; SEN.lt = 0; const i = $('njau'); if (i) i.style.filter = ''; e0(); }; }

/* ---------- Los vecinos tampoco tienen ojos en la nuca ---------- */
{ const m0 = mira_V; mira_V = e => m0(e).filter(a => { const o = a[0]; if (a[1] < 2.6) return true; const T = U.uTime.value, M = e.oj ||= new Map(), oi = Math.hypot(o.vel?.x || 0, o.vel?.z || 0) > 2.6 || o != N.p && ['bronca', 'atq', 'pasa', 'berrea'].includes(o.st); if (frenteS(e, o.pos) < 1.25 || oi && a[1] < 9 || o.riv == e && a[1] < 6) { M.set(o, T); return true; } return T - (M.get(o) ?? -99) < 3; }); }

/* ---------- La sangre se queda en la hoja ---------- */
const SANGP = []; { const c0 = decal; decal = (p, n, s, col) => { if (Math.abs(n.y) < .5 && W?.puertas && N.on) for (const d of W.puertas) { if (!d.B || d.rota || Math.abs(d.p.x - p.x) + Math.abs(d.p.z - p.z) > d.wd + 1) continue; const c = d.c; if (d.open ? 1 : p.x < c.x0 - .2 || p.x > c.x1 + .2 || p.z < c.z0 - .2 || p.z > c.z1 + .2 || p.y > d.H) continue; let h = d.B[0], b = 1e9; for (const q of d.B) { const [ux, uz] = hojaV(d, q), m = Math.hypot(q.x + ux * d.W1 / 2 - p.x, q.z + uz * d.W1 / 2 - p.z); if (m < b) { b = m; h = q; } } return manchaP(h, p, n, s, col); } return c0(p, n, s, col); }; }
function manchaP(h, p, n, s, col) { const g = new THREE.BufferGeometry(), a = rnd(TAU), t = v3(-n.z, 0, n.x), b = v3(0, 1, 0), X = t.clone().multiplyScalar(Math.cos(a)).addScaledVector(b, Math.sin(a)).multiplyScalar(s), Y = t.clone().multiplyScalar(-Math.sin(a)).addScaledVector(b, Math.cos(a)).multiplyScalar(s * rnd(.6, 1)), P = [], C = []; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { P.push(X.x * u + Y.x * v, X.y * u + Y.y * v, X.z * u + Y.z * v); C.push(...col); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); const m = new THREE.Mesh(g, decals.material); m.position.copy(p).addScaledVector(n, .012 + SANGP.length % 9 * .0008); m.renderOrder = 1; scene.add(m); h.g.updateWorldMatrix(true, false); h.g.attach(m); SANGP.push(m); while (SANGP.length > 70) { const q = SANGP.shift(); q.parent?.remove(q); q.geometry.dispose(); } }
