'use strict';
/* OSARIO — Lance: golpe cargado, patada, placaje, dónde pega cada golpe y cómo se estira el cuerpo */
Object.assign(NP_, {
  cga0: P({ hy: -.1, t: [.34, -.8, 0], h: [-.12, .62, 0], ar: [2.55, 0, .5], er: .85, al: [2.2, 0, .5], el: 1.35, ll: [.6, -.16], kl: -.55, lr: [-.42, .2], kr: -.45 }),
  cga1: P({ hy: -.4, t: [-.98, .38, 0], h: [.55, -.1, 0], ar: [.72, 0, -.15], er: .05, al: [.68, 0, .36], el: .22, ll: [1.2, -.12], kl: -1.3, lr: [-.6, .14], kr: -.75 }),
  cgn0: P({ hy: -.28, t: [-.35, -1, 0], h: [.25, .85, 0], ar: [-.55, 0, .4], er: 1.95, al: [1.15, 0, .2], el: 1.3, ll: [.8, -.18], kl: -1, lr: [-.3, .2], kr: -.85 }),
  cgn1: P({ hy: -.34, t: [-.5, .9, 0], h: [.35, -.8, 0], ar: [1.6, 0, -.1], er: .03, al: [-.4, 0, -.35], el: .5, ll: [1.2, -.12], kl: -1.15, lr: [-.75, .12], kr: -.3 }),
  cgb0: P({ hy: -.16, t: [-.1, -1.35, .12], h: [.1, 1, 0], ar: [.95, 0, 1.25], er: .75, al: [1.15, 0, .95], el: .8, ll: [.6, -.2], kl: -.65, lr: [-.35, .24], kr: -.6 }),
  pat0: P({ hy: .02, t: [.08, -.28, 0], h: [.02, .2, 0], ar: [.7, 0, .55], er: 1.3, al: [.8, 0, -.35], el: 1.2, ll: [.02, -.08], kl: -.2, lr: [1.5, .04], kr: -2 }),
  pat1: P({ hy: -.06, t: [.44, .2, 0], h: [-.38, -.1, 0], ar: [.1, 0, .8], er: .7, al: [.6, 0, -.75], el: .7, ll: [-.18, -.1], kl: -.3, lr: [1.62, .02], kr: -.05 }),
  placa: P({ hy: -.22, t: [-.62, .85, .1], h: [.5, -.7, 0], ar: [.35, 0, .25], er: 2, al: [.8, 0, .6], el: 2, ll: [.7, -.1], kl: -.9, lr: [-.75, .1], kr: -.5 }),
  estira: P({ hy: .02, t: [.3, 0, .1], h: [.45, 0, .1], ar: [2.85, 0, .22], er: .75, al: [2.7, 0, -.22], el: .85 })
});
const ZN_ = { head: 'head', torso: 'tor', aL: 'bra', aR: 'bra', eL: 'bra', eR: 'bra', lL: 'pie', lR: 'pie', kL: 'pie', kR: 'pie' }, ALT_ = { a: 1.36, b: 1.24, c: 1.68, d: .55, z: 1.3, t: 1.38 };

/* ---------- Movimiento con peso: nada arranca ni frena de golpe ---------- */
{ const t0 = Rig.prototype.to; Rig.prototype.to = function (T, k, dt) {
  if (!N.on || !(dt > 0) || k >= 45) { if (this.vv) this.vv.fill(0); return t0.call(this, T, k, dt); }
  const c = this.cur, v = this.vv ||= new Float32Array(PN), M = this == N.p?.rig ? 9 : 36 * dt, w = 2.1 * k, x = w * dt, e = 1 / (1 + x + .48 * x * x + .235 * x * x * x); for (let i = 0; i < PN; i++) { const h = c[i] - T[i], q = (v[i] + w * h) * dt; v[i] = (v[i] - w * q) * e; const n = T[i] + (h + q) * e, d = n - c[i]; /* un brazo tiene peso: nadie gira un hueso un radián en un solo cuadro */ if (d > M || d < -M) { c[i] += d > 0 ? M : -M; v[i] = clamp(v[i], -36, 36); } else c[i] = n; if (c[i] !== c[i]) { c[i] = T[i] === T[i] ? T[i] : 0; v[i] = 0; } } }; }
/* lo que el golpe deja en el cuerpo: cada parte se va por su lado y vuelve */
const REA_ = Array.from({ length: PN }, (_, i) => i < 3 ? [150, 15] : i < 6 ? [105, 12] : i < 9 ? [130, 11] : i < 17 ? [95, 10] : [140, 15]), REM_ = Array.from({ length: PN }, (_, i) => i < 3 ? .22 : i == 7 ? 1 : i < 6 ? .62 : i < 9 ? .8 : i < 17 ? .95 : .7);
function reacc(e, z, d, f) { /* z: articulación; d: hacia dónde empuja el golpe; f: fuerza */
  const v = (e.rv ||= { x: new Float32Array(PN), v: new Float32Array(PN) }).v, g = dirOf(e.yaw), a = d.x * g.x + d.z * g.z, s = d.x * -g.z + d.z * g.x, k = f * 7, t = rnd() < .5 ? 1 : -1, q = ZN_[z] || 'tor';
  if (q == 'head') { v[6] -= a * k * 1.5; v[8] -= s * k * 1.4; v[7] += (s || t * .4) * k * 1.6; v[3] -= a * k * .4; v[5] -= s * k * .35; v[0] -= f * .6; }
  else if (q == 'tor') { v[3] -= a * k * .95; v[5] -= s * k * .8; v[4] += s * k * .9; v[6] += a * k * .8; v[9] -= a * k * .7; v[13] -= a * k * .7; v[0] -= f * .8; v[1] += a * k * .16; }
  else if (q == 'bra') { const L = z[1] == 'L', i = L ? 9 : 13; v[i] += a * k * 1.7; v[i + 2] -= s * k * 1.3 + (L ? -1 : 1) * -k * .5; v[i + 3] += k * .6; v[4] += (L ? -1 : 1) * a * k * -.8; v[3] -= a * k * .3; }
  else { const L = z[1] == 'L', i = L ? 17 : 20; v[i] += a * k * 1.3; v[i + 2] -= k * 1.5; v[0] -= f * 1.5; v[5] += (L ? 1 : -1) * k * .6; v[3] -= k * .5; }
}
{ const v0 = vida; vida = (e, c) => { const T0 = e.vt_; v0(e, c); const A = AD_, yo = e == N.p, dt = clamp(U.uTime.value - (T0 ?? U.uTime.value), 0, .05), M = e.mu_, h = e.rv;
  if (h) { let m = 0; for (let i = 0; i < PN; i++) { let R = dt; const [K, D] = REA_[i]; while (R > 0) { const q = Math.min(R, .017); h.v[i] += (-K * h.x[i] - D * h.v[i]) * q; h.x[i] += h.v[i] * q; R -= q; } const l = REM_[i]; if (Math.abs(h.x[i]) > l) { h.x[i] = Math.sign(h.x[i]) * l; h.v[i] *= .3; } A[i] += h.x[i]; m = Math.max(m, Math.abs(h.x[i]), Math.abs(h.v[i]) * .1); } if (m < .004) e.rv = null; }
  if (M && !e.K.gat && !e.arr) { /* la cadera va delante, el tronco la sigue y el brazo llega el último, bien estirado */
    const tw = clamp(c[4] - M.y[4], -.7, .7), fo = clamp(c[3] - M.y[3], -.6, .6), g = yo ? .5 : .32; A[23] += tw * g; A[2] += clamp((c[5] - M.y[5]) * .4, -.12, .12); A[1] += fo * .1; A[12] -= Math.abs(clamp(c[9] - M.y[9], -.5, .5)) * .3; A[16] -= Math.abs(clamp(c[13] - M.y[13], -.5, .5)) * .3; A[8] -= tw * .2;
    if (c[12] + A[12] < .02) A[12] = .02 - c[12]; if (c[16] + A[16] < .02) A[16] = .02 - c[16]; }
  if (yo && (p => (p.qt || 0) % 41 > 24 && p.qt % 41 < 26.6 && p.st == 'libre' && !p.cp)(e)) { e.cw = Math.max(e.cw || 0, 0); e.cp = NP_.estira; e.cu = .9; e.ck = 3; e.cl = e.cp; } }; }
/* el hombro sale hacia donde va la mano; el cuello y la cintura ceden un poco */
{ const s0 = Agent.prototype.sync; Agent.prototype.sync = function () { s0.call(this); const R = this.rig, J = R.j, c = R.cur; if (!N.on || this.rd || this.st == 'dead') return; const B = R.hb ||= {}; for (const [n, i, s] of [['aL', 9, -1], ['aR', 13, 1]]) { const o = J[n]; if (!o || R.lost[n]) continue; const b = B[n]?.o == o ? B[n] : (B[n] = { o, x: o.position.x, y: o.position.y, z: o.position.z }), a = clamp(c[i], -1.2, 3), e = clamp(1 - c[i + 3] / 1.6, 0, 1), f = Math.sin(clamp(a, -1.2, Math.PI)) * (.5 + e * .5); o.position.set(b.x - s * Math.max(0, f) * .02, b.y + Math.max(0, a - 1.2) * .034, b.z - f * .052); } }; }

/* ---------- Dónde da cada golpe ---------- */
const zW = v3();
function zona(e, t, d) { /* la altura del arma, a dónde miras y qué parte está ahí de verdad */
  const p = N.p, L = [], y0 = N.lz?.y ?? ALT_[t] ?? 1.3, y = clamp(y0 + clamp((CAM.pitch + .06) * 1.7, -.75, .7) + rnd(-.26, .26), .15, 2.6), lx = Math.cos(yawTo(p.pos, e.pos)), lz = -Math.sin(yawTo(p.pos, e.pos)), la = t == 'a' ? -.16 : t == 'b' ? .16 : 0; e.rig.root.updateMatrixWorld(true);
  for (const j in ZN_) { if (!e.rig.j[j] || e.cor?.[j] || e.cor?.[JP[j]?.[0]]) continue; zW.setFromMatrixPosition(e.rig.j[j].matrixWorld); let jy = zW.y + (j == 'head' ? .13 : j == 'torso' ? .28 : j[0] == 'e' ? -.12 : -.15) * e.sc; const s = (zW.x - e.pos.x) * lx + (zW.z - e.pos.z) * lz; L.push([j, Math.abs(jy - y) + Math.abs(s - la) * .55 + (j == 'torso' ? .05 : j[0] == 'e' || j[0] == 'k' ? .04 : 0) + rnd(.12)]); }
  L.sort((a, b) => a[1] - b[1]); return L[0]?.[0] || 'torso'; }
/* cuánto impulso lleva: tu carrera, la suya y si le das con el filo o con el mango */
function impetu(e, t) { const p = N.p, f = dirOf(yawTo(p.pos, e.pos)), r = (p.vel.x - e.vel.x) * f.x + (p.vel.z - e.vel.z) * f.z, D = dist2(p.pos, e.pos) - Math.max(0, e.sc - 1) * .5; return t == 't' ? 1 : clamp(.88 + r * .05 + (D < .75 ? -.2 : D > 1.2 ? .1 : 0), .6, 1.5); }
const DMZ = { head: 1.32, tor: .96, bra: .84, pie: .88 };
{ const h0 = herir; herir = (e, dm, t, d, o = {}) => {
  const L = N.lz, p = N.p; if (!viva(e) || !p || !(N.gol || L || t == 't') || o.fin || o.zn === 0 || ['falsa', 'cola', 'victima'].includes(e.st) || e.viv && e.st != 'caza') return h0(e, dm, t, d, o);
  const j = o.j && o.j != 'nada' ? o.j : zona(e, t, d), z = ZN_[j] || 'tor', v = impetu(e, t), T = U.uTime.value, q = { ...o }; if (o.j != 'nada') q.j = j; esI(e); if (j in (e.lim || {})) { if (L?.cg > .8 && !e.K.jefe && (L.per || rnd() < .4)) e.lim[j] = Math.min(e.lim[j], 1); else if (!L) e.lim[j] += dm * (j == 'head' ? .95 : .5); }
  const a = e.st; dm *= DMZ[z] * v; N.zh = j; reacc(e, j, d, clamp(dm / 34, .35, 1.7) * (L ? 1.25 : 1)); h0(e, dm, t, d, q); if (!viva(e)) return; const ex = ['roto', 'tirado', 'victima'].includes(e.st), g = grande(e);
  if (z == 'head') { e.es -= dm * .22; if ((v > 1.18 || L) && !ex && !g && !e.arr && e.ciega == null) { e.set('tamb'); e.t = -.35; } }
  else if (z == 'tor') e.es -= dm * .12;
  else if (z == 'bra') e.bz = T + 7;
  else { e.coj = T + 6; e.zpi = (e.zpi || 0) + dm; if (!ex && !g && (v > 1.2 || L?.cg > .5) && rnd() < .55) derriba(e, v3(d.x * 2.6 * v, 1.2, d.z * 2.6 * v), 1.2); if (e.K.jefe && e.zpi > e.max * .13 && !ex) { e.zpi = 0; rompe(e, 2.4); } }
  if (e.es <= 0 && !['roto', 'rod', 'tirado', 'victima'].includes(e.st)) rompe(e);
}; }
/* el brazo tocado pega menos; la pierna tocada cojea */
{ const g0 = golpeaJ, go0 = Agent.prototype.go; golpeaJ = (e, dm, r, kb) => g0(e, e.bz > U.uTime.value ? dm * .6 : dm, r, kb); Agent.prototype.go = function (x, z, s, dt) { return go0.call(this, x, z, N.on && (this.coj > U.uTime.value) ? s * (this == N.p ? .8 : .62) : s, dt); }; }

/* ---------- Dónde te dan a ti ---------- */
const DOL_ = { head: 'Te han dado en la cabeza. Todo da vueltas un momento.', tor: 'Golpe en el pecho: te deja sin aire.', bra: 'Te han dado en el brazo: un rato pegas más flojo. Vendarse lo arregla.', pie: 'Te han dado en la pierna: cojeas un rato. Vendarse lo arregla.' };
{ const d0 = danoJ; danoJ = (dm, e, kb = 3) => {
  const p = N.p; if (!viva(p) || p.inv > 0 || !kb || !e?.pos) return d0(dm, e, kb); const h = p.hp; let y = 1.25, m = 1;
  if (e.rig) { y = e.arr ? .35 : e.K.gat ? (e.y > .25 ? 1.3 : .6) : e.rig.wpos('eR').y * .5 + e.rig.wpos('eL').y * .5 - .12; const f = dirOf(yawTo(e.pos, p.pos)); m = clamp(.94 + ((e.vel.x - p.vel.x) * f.x + (e.vel.z - p.vel.z) * f.z) * .035, .78, 1.35); } y += rnd(-.45, .62);
  const z = y > 1.5 ? 'head' : y < .72 ? pick(['lL', 'lR']) : rnd() < .42 ? pick(['aL', 'aR']) : 'torso', q = ZN_[z]; d0(dm * m * { head: 1.22, tor: 1, bra: .88, pie: .88 }[q], e, kb); if (p.hp >= h) return;
  const d = e.pos ? p.pos.clone().sub(e.pos).setY(0).normalize() : v3(); reacc(p, z, d, clamp(dm / 20, .4, 1.5)); if (!viva(p)) return; const T = U.uTime.value;
  if (q == 'head') { N.mar = 1.5; POST.uSmear.value = Math.max(POST.uSmear.value, 1.7); } else if (q == 'tor') { p.ag -= 13; p.agt = Math.max(p.agt || 0, .8); } else if (q == 'bra') p.bz = T + 7; else p.coj = T + 7;
  const S = N.S, k = 'zp' + q; if (S && !S.vis.includes(k)) { S.vis.push(k); tip(DOL_[q]); } }; }

/* ---------- Atacar: tocar es un tajo; mantener carga el golpe ---------- */
{ const a0 = pulsaA; pulsaA = on => { NT.man = on ? performance.now() : 0; a0(on); }; const n0 = nPausa, s0 = sigue; nPausa = () => { NT.man = 0; n0(); }; sigue = () => { NT.man = 0; s0(); }; }
const manda = () => NT.man && performance.now() - NT.man > 260 && N.md == 'juego';
const CARG = () => { const w = N.S.hacha ? N.S.arma : ''; return w == 'navaja' ? ['cgn0', 'cgn1', 'c', 74] : !w ? ['pun0', 'pun1', 'z', 30] : w == 'guadana' ? ['cgb0', 'r1', 'd', 78] : ['cga0', 'cga1', 'c', arma().t[2].dm]; };
const cuerpoA = (p, dt) => { p.base(dt); aliento(p, dt); p.inv -= dt; p.lh += dt; N.crit = Math.max(0, (N.crit || 0) - dt); if (p.arma) { p.arma = 0; p.rig.setGun(N.S.hacha ? 'n' + N.S.arma : null); } mira_(p, 0); p.cp = null; p.qt = 0; const i = N.in, cy = CAM.yaw, mv = Math.hypot(i.x, i.z); N.mv = mv; const dx = i.x * Math.cos(cy) + i.z * Math.sin(cy), dz = -i.x * Math.sin(cy) + i.z * Math.cos(cy); if (mv > .2) N.my = Math.atan2(-dx, -dz); return [dx / (mv || 1), dz / (mv || 1), mv]; };
const cerca_ = (r, o) => N.ene.filter(e => e != o && viva(e) && !e.ocu && !['falsa', 'victima', 'npc'].includes(e.st) && dist2(e.pos, N.p.pos) < r + (e.sc - 1));
const ponle = (p, ps, k, dt) => { const [a, b] = p.local(); p.vz = Math.hypot(a, b); p.rig.to(pasos(p, ps, a, b, dt), k, dt); p.sync(); };
function sueltaG(p) { const c = p.cg, per = c >= 1 && p.cgT < .3 ? 1 : 0, b = blanco(4.6, 1.4); const n = cerca_(2.7).length; p.gz = { cg: c, per, giro: n > 1 && c > .8 && N.S.arma != 'navaja' && N.S.hacha ? 1 : 0, b }; p.ty = b ? yawTo(p.pos, b.pos) : N.mv > .2 ? N.my : p.yaw; p.did = 0; gasta((N.S.hacha ? arma().ag : 11) * (.8 + c * .6)); NS.play('silba'); if (per) { NS.play('metal'); vib(30); } p.set('golpazo'); }
function impacta(p) { /* el momento del golpe */
  const G_ = p.gz, C = CARG(), D = C[3] * (.55 + Math.pow(G_.cg, 1.5) * 1.22) * (G_.per ? 1.2 : 1) * (p.bz > U.uTime.value ? .75 : 1); N.lz = { cg: G_.cg, per: G_.per, y: G_.giro ? .95 : undefined }; const V = N.ene.map(e => [e, e.hp]); try { tajo(p, { k: G_.giro ? 'd' : C[2], dm: D }, G_.giro); } finally { N.lz = null; } const f = dirOf(p.yaw); let fx = null;
  for (const [e, h] of V) { if (e.hp >= h) continue; if (viva(e)) { if (G_.per && !grande(e)) { if (!['tirado', 'arr'].includes(e.st) && !e.arr) rompe(e, 3.2); if (e == G_.b || !fx) fx = e; } else if (G_.cg >= .95 && !grande(e) && e.hp < e.max * .5 && !G_.giro && rnd() < .6) { rompe(e, 3); fx ||= e; } else if (grande(e)) { esI(e); e.es -= e.em * (.08 + G_.cg * .2 + G_.per * .12); if (e.es <= 0) rompe(e); else if (G_.cg > .7 && e.st != 'roto') { e.set('tamb'); e.kn.copy(f).multiplyScalar(2); } } else if (G_.cg > .8 && !['roto', 'tirado'].includes(e.st)) { if (!derriba(e, v3(f.x * (4 + G_.cg * 4), 1.6 + G_.cg * 1.4, f.z * (4 + G_.cg * 4)), 1.3 + G_.cg) && e.st != 'roto') { e.set('tamb'); e.kn.copy(f).multiplyScalar(6); } } } G.hs = Math.max(G.hs, .06 + G_.cg * .08); shake(.4 + G_.cg * .6); vib(20 + G_.cg * 50 | 0); }
  if (G_.cg > .6) { polvo(p.pos.clone().addScaledVector(f, 1.2), [.55, .52, .47]); burst(p.pos.clone().addScaledVector(f, 1.2).setY(.1), 10, DUST, { sp: 3, size: .08 }); ruido(p.pos, 11); }
  p.fx = fx && viva(fx) && ['roto', 'rod'].includes(fx.st) && dist2(fx.pos, p.pos) < 2.8 ? fx : null; }

/* ---------- Patada y placaje ---------- */
let puertaP = () => null, rompeP = () => 0;
/* se sube en el banco: cuánto aguante quita y cuántos metros de más llega, mitad por la zancada y mitad por la pierna */
NIV.push(['pa', 'Patada', () => Math.round(17 * patM())]); Object.defineProperty(NIVT, 'pa', { get: () => `aguante que quita. Llega a ${(2.3 + patR()).toFixed(1).replace('.', ',')}\u00a0m` });
function patM() { return 1 + .15 * nv('pa'); } function patR() { return Math.min(1.2, .12 * nv('pa')); }
function patea(p, k = 1) { const f = dirOf(p.yaw); let n = 0; const d = puertaP(p, 1.75); if (d) { rompeP(d, p, 11 * k); n++; }
  for (const e of [...N.ene]) { if (!viva(e) || e.st == 'victima' || d && e.st == 'tirado' || dist2(e.pos, p.pos) < 3 + e.sc && dist2(e.pos, p.pos) > .5 && tapado(e)) continue; const D = dist2(e.pos, p.pos); if (D > 1.8 + patR() * .5 + (e.sc - 1) || D > .6 && Math.abs(angDiff(p.yaw, yawTo(p.pos, e.pos))) > .85) continue; if (e.st == 'falsa') { e.toc?.(); continue; } n++; e.ocu = 0; esI(e); const at = ['atq', 'gol', 'salto', 'agarra', 'brinco'].includes(e.st); NS.play('golpe', e.pos); herir(e, 8 * fuerza(), 'z', f, { j: 'nada', zn: 0 }); reacc(e, 'torso', f, 1.5); if (!viva(e)) continue; { const T = U.uTime.value; e.es -= (grande(e) ? 11 : 17) * patM() * (T - (e.patT ?? -9) < 1.5 ? .6 : 1); e.esT = 2; e.patT = T; } if (e.y > 0 && !e.K.flo) e.y = 0;
    const w = W.ray(e.chest(), f, 1.5); if (w.n && w.t < 1.35 && !grande(e)) { NS.play('crac', e.pos); herir(e, 24 * fuerza(), 'z', f, { j: 'nada', zn: 0 }); sangra(e.chest().addScaledVector(f, w.t * .8), 24, f, 4); shake(.6); if (viva(e)) derriba(e, v3(-f.x * 1.5, .6, -f.z * 1.5), 1.6) || rompe(e); }
    else if (e.es <= 0) rompe(e); else if (!grande(e) && (at || rnd() < .35)) { if (!derriba(e, v3(f.x * 6 * k, 2, f.z * 6 * k), 1.4)) { e.set('tamb'); e.kn.copy(f).multiplyScalar(7); } } else if (e.st != 'roto') { e.set('tamb'); e.kn.copy(f).multiplyScalar(grande(e) ? 1.5 : 7.5); } }
  for (const t of [...TRAS]) { const x = t.x - p.pos.x, z = t.zc - p.pos.z, D = Math.hypot(x, z); if (D < 1.8 && !hayMuro(p.pos, { x: t.x, z: t.zc }, 1.7) && (D < .5 || Math.abs(angDiff(p.yaw, Math.atan2(-x, -z))) < .9)) { empujaT(t, f.x * 5.5, 2.6, f.z * 5.5, p.pos); n++; } } if (n) { shake(.45); vib(35); G.hs = .05; } else ruido(p.pos, 4); return n; }

/* nada atraviesa una puerta cerrada: ni el tajo ni la puntería */
const tapado = e => !W.los(N.p.chest(), e.chest());
const blancoV = r => { const b = blanco(r); return b && !tapado(b) ? b : null; };
{ const t0 = tajo; tajo = (p, T, g) => { const L = N.ene.filter(e => viva(e) && dist2(e.pos, p.pos) < 4.5 && dist2(e.pos, p.pos) > .5 && tapado(e)); for (const e of L) e.tpG = 1; try { t0(p, T, g); } finally { for (const e of L) e.tpG = 0; } }; }
{ const j0 = jugUpd, LP = ['carga', 'golpazo', 'patea', 'placa']; jugUpd = (p, dt) => {
  const i = N.in, pr = i.p, T = U.uTime.value; if (!viva(p)) return j0(p, dt); p.rar ||= rareza(p); { const c = p.coj > T; p.rar.pata = c ? .5 : 1; p.rar.rod = c ? .45 : 1; p.rar.co = c ? .35 : 0; } if (p.st == 'venda' && p.did) { p.bz = p.coj = 0; N.mar = 0; }
  if (pr.atq && p.st == 'rueda') p.qa = T + .4; if (pr.fuerte) pr.fuerte = 0; if (p.st == 'libre' && p.qa > T) { p.qa = 0; pr.atq = 1; }
  if (['libre', 'bloqueo'].includes(p.st) && N.md == 'juego') { const bl = p.st == 'bloqueo', d = pr.atq && !bl && !blancoV(3) ? puertaP(p, 1.5) : null;
    if (pr.atq && d && 0) { pr.atq = 0; NT.man = 0; NT.atq = 0; gasta(15); p.did = 0; const b = d ? null : blanco(3.2); p.ty = d ? d.ca : b ? yawTo(p.pos, b.pos) : p.yaw; p.set('patea'); NS.play('silba'); }
    else if (pr.atq && !bl && i.cor && p.vz > 4 && p.ag > 0) { pr.atq = 0; NT.man = 0; NT.atq = 0; gasta(24); p.did = 0; p.hit_ = []; const b = blanco(5, .8); p.ty = b ? yawTo(p.pos, b.pos) : p.yaw; p.set('placa'); NS.play('rueda'); p.jad = 1; }
    else if (!bl && manda() && p.ag > 0 && !pr.esq && !pr.uso && !pr.venda && !pr.tiro) { NT.atq = 0; p.cg = 0; p.cgT = 0; p.cgS = 0; p.set('carga'); } }
  if (!LP.includes(p.st)) return j0(p, dt);
  const [dx, dz, mv] = cuerpoA(p, dt);
  if (p.st == 'carga') { const w = N.S.hacha ? arma().ag : 11, b = blanco(6, 3.2), C = CARG(); if (pr.esq || pr.tiro || pr.venda) { p.set('libre'); NT.man = 0; return j0(p, dt); } p.agt = Math.max(p.agt, .2);
    if (p.cg < 1) { p.cg = Math.min(1, p.cg + dt / (.45 + w * .026) * (p.bz > T ? .7 : 1)); if (p.cg >= 1) { p.cgT = 0; NS.play('esquiva'); vib(45); const m = p.rig.muz(); flash(m, 1.7, 0xffe2a8); popLight(m, 9, [2.4, 1.8, 1], .2); } } else { p.cgT += dt; if (p.cgT > .9) p.ag = Math.max(0, p.ag - dt * 22); }
    if ((p.cgS -= dt) <= 0) { p.cgS = .55; if (p.cg < 1) NS.play('raspa', p.pos, .35); } p.turn(b ? yawTo(p.pos, b.pos) : mv > .2 ? N.my : CAM.yaw, dt, 10); p.go(dx, dz, mv < .15 ? 0 : 1.6 * Math.min(1, mv * 1.2), dt); W.push(p.pos, .4); TMPG.set(NP_[C[0]]); TMPG.mq = NP_[C[0]].mq; { const q = p.cg * (p.cgT > .9 ? .05 : .022); TMPG[4] += Math.sin(T * 43) * q; TMPG[13] += Math.sin(T * 51) * q; TMPG[9] += Math.sin(T * 47) * q; TMPG[3] += p.cg * .08; TMPG[0] -= p.cg * .05; } ponle(p, TMPG, 11, dt);
    if (!NT.man) { NT.atq = 0; if (p.cg < .16) { p.cg = 0; p.set('libre'); pr.atq = 1; } else sueltaG(p); } return; }
  if (p.st == 'golpazo') { const G_ = p.gz, C = CARG(), w = .13, e = .56 + G_.cg * .16; p.turn(p.ty, dt, 24); let sp = 0; if (p.t < w + .05) { const d = G_.b ? dist2(G_.b.pos, p.pos) : 2.2; sp = d > 1.2 ? Math.min(7 + G_.cg * 3, (d - 1.05) * 11) : 0; } const f = dirOf(p.ty); if (G_.giro && p.t > .08 && p.t < .34) p.yaw += dt * 24.2; p.go(f.x, f.z, sp, dt); W.push(p.pos, .4); ponle(p, NP_[G_.giro ? (p.t < .08 ? 'd0' : 'd1') : p.t < .05 ? C[0] : C[1]], 30, dt); if (p.t > w && !p.did) { p.did = 1; impacta(p); if (p.fx) { const q = p.fx; p.fx = null; p.st = 'libre'; if (q.st == 'rod' || q.st == 'roto') { remata(q); return; } } } if (p.t > w + .16 && pr.esq) { p.set('libre'); return j0(p, dt); } if (p.t > e) p.set('libre'); return; }
  if (p.st == 'patea') { p.turn(p.ty, dt, 20); const f = dirOf(p.ty); p.go(f.x, f.z, p.t < .22 ? 2.6 + patR() * 2.5 : 0, dt); W.push(p.pos, .34); p.rig.to(NP_[p.t < .15 ? 'pat0' : p.t < .34 ? 'pat1' : 'guardia'], p.t < .15 ? 20 : p.t < .34 ? 34 : 12, dt); p.sync(); if (p.t > .2 && !p.did) { p.did = 1; patea(p); } if (p.t > .56) p.set('libre'); return; }
  /* placaje */ { p.turn(p.ty, dt, 14); const f = dirOf(p.yaw); p.go(f.x, f.z, p.t < .38 ? 7.6 : 1.5, dt); const an = p.pos.clone(); W.push(p.pos, .4); ponle(p, NP_.placa, 20, dt); if (p.t < .42) { const d = puertaP(p, 1.15); if (d) { rompeP(d, p, 13); p.t = .36; }
    for (const e of cerca_(1.15)) { if (p.hit_.includes(e) || tapado(e) || Math.abs(angDiff(p.yaw, yawTo(p.pos, e.pos))) > 1.1) continue; p.hit_.push(e); NS.play('golpe', e.pos); shake(.7); vib(50); G.hs = .07; esI(e); herir(e, 11 * fuerza(), 'z', f, { j: 'nada', zn: 0 }); reacc(e, 'torso', f, 1.6); if (!viva(e)) continue; if (grande(e)) { e.es -= 22; if (e.es <= 0) rompe(e); p.vel.multiplyScalar(-.4); p.t = .4; } else if (!derriba(e, v3(f.x * 7.5, 2.6, f.z * 7.5), 1.7)) { e.es -= 26; if (e.es <= 0) rompe(e); else { e.set('tamb'); e.kn.copy(f).multiplyScalar(6); } } }
    if (an.distanceTo(p.pos) > .06 && p.t > .12 && p.t < .34 && W.ray(p.chest(), f, .8).t < .6) { NS.play('golpe'); shake(.6); reacc(p, 'torso', f.clone().negate(), 1); p.t = .4; } } if (p.t > .6) p.set('libre'); }
}; }
const TMPG = new Float32Array(PN);
/* un cuerpo lanzado se lleva por delante a los demás */
{ const u0 = eneUpd; eneUpd = (e, dt) => { u0(e, dt); if (e.st == 'tirado' && viva(e) && e.rd && e.t < .8 && !e.K.cri) { const s = ragSpeed(e); if (s > 2.6) for (const q of N.ene) { if (q == e || !viva(q) || q.ocu || grande(q) || ['tirado', 'falsa', 'victima'].includes(q.st) || q.viv || dist2(q.pos, e.pos) > .85) continue; const v = v3(e.rd.v[0], 0, e.rd.v[2]).multiplyScalar(.75); NS.play('golpe', q.pos); q.hp -= s * 1.6; if (q.hp <= 0) mata(q, v.normalize(), 'z'); else if (!derriba(q, v.setY(1.4), 1.2)) { q.set('tamb'); q.kn.copy(v.setY(0)); } } } }; }

/* ---------- Pantalla ---------- */
{ const h0 = hud; hud = f => { h0(f); const p = N.p, b = document.querySelector('.nb[data-k=atq]'); if (N.md != 'juego' || !p || !N.S || !b) return; let a = N.S.hacha ? 'Atacar' : 'Golpear', t = 'mantén: cargar', g = 0;
  if (p.st == 'presa' || p.st == 'pierna') { a = '¡Suéltate!'; t = 'pulsa rápido'; } else if (p.st == 'carga') { g = p.cg; a = g >= 1 && p.cgT < .3 ? '¡Suelta!' : g >= 1 ? 'A tope' : 'Cargando'; t = g >= 1 ? 'suelta para pegar' : 'aguanta'; } else if (p.st == 'libre' && (N.pq = (N.pq || 0) - 1) <= 0) { N.pq = 5; N.ptl = N.in.cor && p.vz > 4 ? 1 : !blancoV(3) && puertaP(p, 1.5) ? 2 : 0; } if (p.st == 'libre') { if (N.ptl == 1) { a = 'Embestir'; t = 'empuja'; }  }
  const h = `<b>${a}</b><small>${t}</small>`; if (b._h != h) { b._h = h; b.innerHTML = h; } const s = g ? `0 0 0 ${(2 + g * 9).toFixed(1)}px ${g >= 1 ? '#ffe2a8' : '#e0503c'}` : ''; if (b._s != s) { b._s = s; b.style.boxShadow = s; b.style.opacity = g ? 1 : ''; } }; }
/* mareo de un golpe en la cabeza */
{ const n0 = nPaso; nPaso = raw => { n0(raw); if (N.mar > 0 && N.md == 'juego') { N.mar -= raw; const k = Math.min(1, N.mar) * .06, T = U.uTime.value; camera.rotateZ(Math.sin(T * 2.6) * k); camera.rotateX(Math.sin(T * 1.9) * k * .4); camera.updateMatrixWorld(); } }; }
