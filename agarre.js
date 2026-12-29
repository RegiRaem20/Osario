'use strict';
/* OSARIO — Agarre: el puño se cierra sobre el mango, la muñeca lo mueve y la mano izquierda ayuda en los golpes a dos manos.
   También el golpe cargado: solo sube mientras se mantiene el botón, sale al soltarlo y pega según lo que hayas aguantado. */

/* ---------- Armas con el mango a lo largo de -z, como siempre, pero con forma ---------- */
{ const EJE = [-Math.PI / 2, 0, 0], mango = (R, c) => new GB().lo(R, 'wood', c, { r: EJE, n: 8, e: 2.6, ao: [1, 1] });
  GUNGEO.nhacha = mango([[-.17, .012, .016, 0, -.012], [-.165, .019, .028, 0, -.014], [-.13, .018, .025, 0, -.008], [-.08, .015, .02], [.1, .015, .021, 0, .006], [.35, .015, .022, 0, .008], [.58, .016, .025], [.7, .015, .024], [.705, .003, .004]], [.36, .29, .2])
    .tb(0, -.115, -.63, .02, .125, .036, .085, .1, 'metal', [.3, .3, .32]).tb(0, -.185, -.63, .009, .2, .02, .125, .07, 'metal', [.36, .36, .38]).tb(0, -.21, -.63, .002, .225, .009, .2, .026, 'metal', [.66, .67, .7]).tb(0, -.015, -.63, .044, .085, .04, .075, .075, 'metal', [.26, .26, .28], { bottom: 1 }).tb(0, -.012, .1, .038, .05, .038, .05, .026, 'leather', [.34, .24, .17], { r: [Math.PI / 2, 0, 0] }).build(); }
const TH_ = THREE.MathUtils.degToRad(1), MELE = { nhacha: 1, npico: 1, nmazo: 1, ngancho: 1, nguadana: 1, nnavaja: .3, ncuchillon: .75 }, AGA = { nhacha: [.03, -.03], npico: [-.02, -.03], nmazo: [0, -.03], ngancho: [-.02, -.03], nguadana: [.02, -.03], nnavaja: [-.02, -.03], ncuchillon: [.02, -.03] }, PUNTA = { nhacha: -.63, npico: -.7, nmazo: -.74, ngancho: -.8, nguadana: -.95, nnavaja: -.3, ncuchillon: -.9 };

/* ---------- La mano cerrada ---------- */
/* el mango pasa por x=0 z=-.078 a lo largo de y (el pulgar mira a la cabeza del arma); s: 1 derecha, -1 izquierda */
function puno(s, cel, S, k = 1) { const g = new GB(), D = S.map(v => v * .84), seg = (y, a, b, r, h, c) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); g.lo([[-.004, r * .75, h * .8], [l * .25, r, h], [l * .8, r, h], [l + .004, r * .7, h * .75]], cel, c, { x: a[0] * s, y, z: a[1], r: [Math.PI / 2, 0, -Math.atan2(dx * s, dz)], n: 6, ao: [.95, 1] }); };
  g.lo([[-.03, .024, .03], [0, .024, .036 * k], [.045, .019, .043 * k, s * .016], [.085, .017, .045 * k, s * .03], [.112, .013, .042 * k, s * .03]], cel, S, { r: [-Math.PI / 2, 0, 0], n: 10, ao: [.92, 1] });
  for (let i = 0; i < 4; i++) { const y = .034 - i * .0225, e = [0, .004, .003, -.004][i]; seg(y, [.031, -.106], [.004, -.124 - e], .0125, .0118, S); seg(y, [.004, -.124 - e], [-.027, -.104 - e], .0118, .0114, S); seg(y, [-.027, -.104], [-.026, -.066], .0108, .0108, D); }
  seg(.03, [.012, -.028], [-.022, -.05], .0145, .0135, S); seg(.048, [-.02, -.05], [-.024, -.092], .0118, .0118, S); return g.build(); }

/* brazos sin la mano abierta, una vez por tipo de cuerpo */
let MANO_ = null; { const m0 = mano; mano = function (e, s, cel, S, k, garra) { if (MANO_) { MANO_[s] = garra ? null : [cel, S, k]; if (!garra) return; } return m0(e, s, cel, S, k, garra); }; }
const PUNOS = {}; function punos(k) { if (k in PUNOS) return PUNOS[k]; let r = null; const A = ANCH; MANO_ = {}; try { const G_ = RIGDEF[k](), M = MANO_; if (M[1] && M[-1] && G_.eR && G_.eL) { const abre = s => { const b = new GB(); b.red = 0; const q = MANO_; MANO_ = null; mano(b, s, ...M[s]); MANO_ = q; return b.build(); }; r = { eR: G_.eR.build(), eL: G_.eL.build(), pR: puno(1, ...M[1]), pL: puno(-1, ...M[-1]), aL: abre(-1) }; } } catch (e) { console.warn('puño', k, e); } MANO_ = null; ANCH = A; return PUNOS[k] = r; }

/* ---------- El arma en el puño ---------- */
const qA = new THREE.Quaternion(), qB = new THREE.Quaternion(), mA = new THREE.Matrix4(), mB = new THREE.Matrix4(), mC = new THREE.Matrix4(), vH = v3(), vT = v3(), vX = v3(), vY = v3(), vZ = v3(), vO = v3(), vF = v3(), vS = v3();
{ const s0 = Rig.prototype.setGun; Rig.prototype.setGun = function (k) {
  const g = this.ag_ || (this.ag_ = {}); if (g.m) { this.hand.remove(g.m); g.m = null; if (this.muzzle.parent != this.hand) { this.muzzle.position.set(0, .04, -.86); this.hand.add(this.muzzle); } if (this.gun) { this.gun = null; } }
  const P_ = MELE[k] && punos(this.kind), brazo = (n, geo) => { const o = this.j[n].children.find(c => c.isMesh && !c.puno); if (o) o.geometry = geo; };
  if (!P_) { if (g.on) { g.on = 0; const o = rigGeo(this.kind); brazo('eR', o.eR); brazo('eL', o.eL); g.iz.visible = false; } return s0.call(this, k); }
  s0.call(this, null); this.gunK = k; const M = g.m = new THREE.Group(), F = new THREE.Group(), W_ = new THREE.Group(); M.position.set(0, 0, .085); M.rotation.order = 'ZXY'; M.add(F); this.hand.add(M);
  const f = new THREE.Mesh(P_.pR, this.mat); f.puno = 1; F.add(f, W_); W_.position.set(0, 0, -.078); const a = new THREE.Mesh(gunGeo(k), this.mat), q = AGA[k]; a.rotation.x = Math.PI / 2; const c = k == 'nhacha' ? 0 : q[1]; a.position.set(0, q[0], c); W_.add(a); this.gun = W_; g.f = F; g.w = W_; g.k = MELE[k];
  W_.add(this.muzzle); this.muzzle.position.set(0, q[0] - PUNTA[k], 0); g.mq ||= new Float32Array([60, 0, 0]); g.ob = null;
  if (!g.on) { g.on = 1; brazo('eR', P_.eR); brazo('eL', P_.eL); if (!g.iz) { g.iz = new THREE.Group(); g.iz.position.set(0, -.275, 0); const ab = new THREE.Mesh(P_.aL, this.mat), ce = new THREE.Mesh(P_.pL, this.mat); ab.position.y = .275; ab.puno = ce.puno = 1; g.ab = ab; g.ce = ce; g.iz.add(ab, ce); this.j.eL.add(g.iz); } g.iz.visible = true; }
}; }

/* cada postura dice cuánto dobla la muñeca, cuánto gira el antebrazo y si la izquierda va al mango (1 debajo, 2 arriba) */
const MQ = { calma: [58, 0, 0], corre: [42, 0, 0], guardia: [72, 0, 1], bloq: [92, 62, 2], bloq1: [92, 62, 2], a0: [104, -45, 0], a1: [42, -84, 0], b0: [98, 62, 0], b1: [42, 84, 0], c0: [104, 0, 1], c1: [44, 0, 1], d0: [96, -60, 0], d1: [42, -86, 0], cga0: [104, 0, 1], cga1: [46, 0, 1], cgn0: [60, 0, 0], cgn1: [10, 0, 0], cgb0: [96, -60, 0], r0: [96, -60, 0], r1: [42, -86, 0], pal0: [104, 0, 1], pal1: [46, 0, 1], gol0: [100, -50, 0], gol1: [42, -84, 0], s0: [40, 0, 0], s1: [8, 0, 0], deg0: [90, -60, 0], deg1: [70, -80, 0], pun0: [50, 0, 0], pun1: [15, 0, 0], esqA: [64, 0, 0], rueda: [62, 0, 0], herido: [70, 0, 0] }, MQ0 = [62, 0, 0];
for (const k in MQ) if (NP_[k]) NP_[k].mq = MQ[k];
/* arriba, los codos se cierran para que las dos manos lleguen al mango */
for (const k of ['cga0', 'c0', 'pal0']) { const a = NP_[k]; a[13] = 2.45; a[15] = -.12; a[16] = 1.3; }
/* con arma, el brazo cuelga relajado y la guardia la cruza delante del pecho */
const mas = (k, o) => { const a = NP_[k].slice(); for (const i in o) a[i] = o[i]; a.mq = MQ[k]; return a; }, CON_ = { calma: mas('calma', { 13: .1, 15: .1, 16: .3 }), guardia: mas('guardia', { 13: .5, 15: .02, 16: 1.35, 9: .55, 11: .1, 12: 1.3 }), corre: mas('corre', { 13: .35, 15: .22, 16: 1.35 }) };
{ const p0 = pasos; pasos = (p, ps, a, b, dt) => { const g = p.rig.ag_; let mq = ps.mq; if (g?.on) { if (ps == NP_.calma) ps = CON_.calma; else if (ps == NP_.guardia) ps = CON_.guardia; else if (ps == NP_.corre) ps = CON_.corre; } const r = p0(p, ps, a, b, dt); r.mq = mq || MQ0; return r; }; }
{ const t0 = Rig.prototype.to; Rig.prototype.to = function (T, k, dt) { const g = this.ag_; if (g?.on) { g.ob = T.mq || MQ0; g.kk = k; g.dt = dt; const a = 1 - Math.exp(-Math.min(k, 26) * .8 * dt); for (let i = 0; i < 2; i++) g.mq[i] += (g.ob[i] - g.mq[i]) * a; const z = g.ob[2] && !this.lost.aL && !this.lost.aR && g.k > .5 ? 1 : 0; if (z) g.lado = g.ob[2]; g.mq[2] += clamp(z - g.mq[2], -dt * 7, dt * 9); } return t0.call(this, T, k, dt); }; }
{ const a0 = Rig.prototype.apply; Rig.prototype.apply = function () { a0.call(this); const g = this.ag_; if (!g?.on || !g.m) return; const th = (g.mq[0] * g.k - 90) * TH_, d2 = smooth(clamp(g.mq[2], 0, 1)); g.m.rotation.set(th * .62, 0, g.mq[1] * TH_); g.w.rotation.x = th * .38;
  const ab = d2 < .5; g.ab.scale.setScalar(ab ? 1 : .001); g.ce.scale.setScalar(ab ? .001 : 1); g.ab.position.y = ab ? .275 : 0; if (d2 > .001) dosManos(this, g, d2); }; }
/* la izquierda busca el mango: hombro, codo y muñeca */
function dosManos(R, g, k) { const { torso: t, aL, eL, aR, eR } = R.j; for (const o of [aR, eR, R.hand, g.m, g.f, g.w]) o.updateMatrix(); mA.multiplyMatrices(aR.matrix, eR.matrix).multiply(R.hand.matrix).multiply(g.m.matrix).multiply(g.f.matrix).multiply(g.w.matrix); /* en el torso */
  vH.setFromMatrixColumn(mA, 1).normalize(); const y = g.lado == 2 ? .34 : -.105; vT.set(0, y, 0).applyMatrix4(mA).sub(aL.position); /* punto del mango */
  const a = .31, b = .275; vF.copy(vT).normalize(); let e = 0; for (let n = 0; n < 3; n++) { /* z de la mano: contra el antebrazo, recta con el mango */ vZ.copy(vF).addScaledVector(vH, -vF.dot(vH)); if (vZ.lengthSq() < .02) vZ.set(-1, 0, 0).addScaledVector(vH, vH.x); vZ.normalize().negate(); vS.copy(vT).addScaledVector(vZ, .078);
    g.falta = vS.length() - a - b; const d = clamp(vS.length(), .12, a + b - .004); e = Math.acos(clamp((d * d - a * a - b * b) / (2 * a * b), -1, 1)); vS.normalize(); vO.set(-.55, -1, .35); vO.addScaledVector(vS, -vO.dot(vS)).normalize(); vX.crossVectors(vO, vS); /* base destino: x, o, w */
    const wy = -(a + b * Math.cos(e)) / d, wz = -b * Math.sin(e) / d; mB.makeBasis(vX, vO, vS); mC.set(1, 0, 0, 0, 0, wz, -wy, 0, 0, wy, wz, 0, 0, 0, 0, 1); /* filas: x, o=(0,wz,-wy), w=(0,wy,wz) */ mB.multiply(mC); qB.setFromRotationMatrix(mB); vF.set(0, -Math.cos(e), -Math.sin(e)).applyQuaternion(qB); }
  aL.quaternion.slerp(qB, k); eL.rotation.x = lerp(eL.rotation.x, e, k);
  vY.crossVectors(vH, vZ); mB.makeBasis(vY, vH, vZ); qB.setFromRotationMatrix(mB); qA.copy(aL.quaternion).multiply(eL.quaternion).invert().multiply(qB); g.iz.quaternion.identity().slerp(qA, k); }

/* ---------- Golpe cargado ---------- */
/* perder el foco o el dedo no es soltar: se cancela y no sale ningún golpe */
const sueltaTodo = () => { NT.man = 0; NT.atq = 0; if (N.on && N.p?.st == 'carga') { N.p.cg = 0; N.p.set('libre'); } }; addEventListener('blur', sueltaTodo); document.querySelector('.nb[data-k=atq]')?.addEventListener('pointercancel', sueltaTodo);
/* el texto del botón cambia mientras lo aprietas; si el dedo se había apoyado en ese texto, el móvil perdía el aviso de que lo sueltas y se quedaba cargando solo */
{ const s = document.createElement('style'); s.textContent = '.nb *{pointer-events:none}'; document.head.appendChild(s); const D = {}; document.querySelectorAll('.nb').forEach(b => { const k = b.dataset.k; if (k != 'atq' && k != 'esq') return; b.addEventListener('pointerdown', e => { D[e.pointerId] = k; try { b.setPointerCapture(e.pointerId); } catch { } }); });
  const fin = e => { const k = D[e.pointerId]; if (!k) return; delete D[e.pointerId]; if (k == 'atq' && NT.man) pulsaA(0); if (k == 'esq') pulsaE(0); }; addEventListener('pointerup', fin); addEventListener('pointercancel', fin); }
