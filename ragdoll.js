'use strict';
/* OSARIO — ragdolls: trece masas unidas por varillas que mueven el esqueleto.
   0 cadera izq, 1 cadera der, 2 hombro izq, 3 hombro der, 4 cabeza, 5-6 codo y mano izq, 7-8 der, 9-10 rodilla y pie izq, 11-12 der */
const RN = 13, RSTP = 1 / 90, RRAD = [.15, .15, .17, .17, .15, .09, .09, .09, .09, .1, .07, .1, .07], RW8 = [.45, .45, .45, .45, 1, 1, 1.2, 1, 1.2, .8, 1, .8, 1];
const RCON = [[0, 1, .28], [2, 3, .74], [0, 2, .624], [1, 3, .624], [0, 3, .772], [1, 2, .772], [4, 2, .441], [4, 3, .441], [2, 5, .31], [5, 6, .4], [3, 7, .31], [7, 8, .4], [0, 9, LEG], [9, 10, LEG], [1, 11, LEG], [11, 12, LEG],
  /* separación mínima: evita que se plieguen por dentro */ [4, 0, .7, 1], [4, 1, .7, 1], [2, 6, .3, 1], [3, 8, .3, 1], [0, 10, .42, 1], [1, 12, .42, 1], [10, 12, .18, 1], [9, 11, .18, 1], [9, 2, .4, 1], [11, 3, .4, 1], [6, 0, .22, 1], [8, 1, .22, 1], [5, 0, .24, 1], [7, 1, .24, 1]];
const RJ = { 4: 'head', 5: 'aL', 6: 'aL', 7: 'aR', 8: 'aR' };
const rA = v3(), rB = v3(), rC = v3(), rD = v3(), rM = new THREE.Matrix4(), rQh = new THREE.Quaternion(), rQt = new THREE.Quaternion(), rQ1 = new THREE.Quaternion(), rQ2 = new THREE.Quaternion(), rQi = new THREE.Quaternion();
const rp = (r, i, o = v3()) => o.set(r.p[i * 3], r.p[i * 3 + 1], r.p[i * 3 + 2]);
const ragMid = (a, o = v3()) => { const p = a.rd.p; return o.set((p[0] + p[3] + p[6] + p[9]) / 4, (p[1] + p[4] + p[7] + p[10]) / 4, (p[2] + p[5] + p[8] + p[11]) / 4); };
const RAGST = { rag: 1, dead: 1, thrown: 1 };

/* convierte la pose actual en cuerpo suelto con velocidad v */
function startRag(a, v) {
  if (a.rd) { if (v) ragAdd(a, v); return a.rd; } const R = a.rig, L = R.lost, s = a.sc; R.gu = null; R.apply(); R.root.updateMatrixWorld(true); const J = R.j, H = J.hips.matrixWorld, r = a.rd = { p: new Float64Array(RN * 3), q: new Float64Array(RN * 3), v: new Float64Array(RN * 3), acc: 0, still: 0, wall: 0, snd: 0, dm: {}, pin: null, thr: null }, set = (i, m, x, y, z) => { rA.set(x, y, z).applyMatrix4(m); r.p[i * 3] = rA.x; r.p[i * 3 + 1] = Math.max(.05, rA.y); r.p[i * 3 + 2] = rA.z; };
  const hw = R.hw ?? .37, hl = R.hl ?? .14, T = L.torso ? H : J.torso.matrixWorld, ty = L.torso ? .08 : 0; set(0, H, -hl, -.02, 0); set(1, H, hl, -.02, 0); set(2, T, -hw, .48 + ty, 0); set(3, T, hw, .48 + ty, 0); if (L.head || L.torso) set(4, T, 0, .72 + ty, 0); else set(4, J.head.matrixWorld, 0, .12, 0);
  for (const [u, e, h, x] of [['L', 5, 6, -hw], ['R', 7, 8, hw]]) if (L['a' + u] || L.torso) { set(e, T, x, .17 + ty, 0); set(h, T, x, -.23 + ty, 0); } else { const m = J['e' + u].matrixWorld; set(e, m, 0, 0, 0); set(h, m, 0, -.4, 0); }
  for (const [u, k, f] of [['L', 9, 10], ['R', 11, 12]]) { const m = J['k' + u].matrixWorld; set(k, m, 0, 0, 0); set(f, m, 0, -LEG, 0); }
  const HY = Math.hypot, LG = R.hw ? { .28: 2 * hl, .74: 2 * hw, .624: HY(hw - hl, .58), .772: HY(hw + hl, .58), .441: HY(hw, .24) } : {}; r.con = RCON.map(c => [c[0] * 3, c[1] * 3, ((LG[c[2]] ?? c[2]) * (c[3] && R.hw ? .8 : 1) + (a.kind == 'roa' && c[2] == .441 ? .05 : 0)) * s, c[3] || 0, RW8[c[0]], RW8[c[1]]]); r.rad = RRAD.map(x => x * s * (a.K.mech || a.K.heavy ? 1.35 : 1));
  const b = a.vel; for (let i = 0; i < RN; i++) { r.v[i * 3] = clamp(b.x, -6, 6) + rnd(-.5, .5); r.v[i * 3 + 1] = rnd(-.3, .3); r.v[i * 3 + 2] = clamp(b.z, -6, 6) + rnd(-.5, .5); } a.y = 0; r.ini = 1; if (v) ragAdd(a, v); return r;
}
/* empujón general; k reparte más arriba que abajo para que voltee */
function ragAdd(a, v, k = .35) { const r = a.rd; r.still = 0; r.zz = 0; r.ed = 0; for (let i = 0; i < RN; i++) { const m = i == 4 || i == 2 || i == 3 ? 1 + k : i > 8 ? 1 - k : 1; r.v[i * 3] += v.x * m; r.v[i * 3 + 1] += v.y * (2 - m); r.v[i * 3 + 2] += v.z * m; } }
/* golpe en una parte concreta */
function ragHit(a, i, d, f, up = 0) { const r = a.rd; if (!r) return; r.still = 0; r.zz = 0; r.ed = 0; for (let j = 0; j < RN; j++) { const m = j == i ? 1 : .22; r.v[j * 3] += d.x * f * m; r.v[j * 3 + 1] += (d.y * f + up) * m; r.v[j * 3 + 2] += d.z * f * m; } }
function ragNear(a, p) { let b = 2, m = 1e9; for (let i = 0; i < RN; i++) { const d = rp(a.rd, i, rA).distanceToSquared(p); if (d < m) { m = d; b = i; } } return b; }
function ragSpeed(a) { const v = a.rd.v; let s = 0; for (let i = 0; i < 12; i++) s += v[i] * v[i]; return Math.sqrt(s / 4); }

/* barrido: de dónde venía a dónde va. Una pared fina no se cruza por ir deprisa ni porque tire de él el resto del cuerpo */
function barre(P, k, ox, oz, R, cols) {
  let m = -1; for (const c of cols) { const x0 = c.x0 - R, x1 = c.x1 + R, z0 = c.z0 - R, z1 = c.z1 + R; if (ox > x0 && ox < x1 && oz > z0 && oz < z1 || P[k + 1] >= c.y1 + R || P[k + 1] <= c.y0 - R) continue; const dx = P[k] - ox, dz = P[k + 2] - oz; let t0 = 0, t1 = 1, ax = -1;
    if (Math.abs(dx) < 1e-7) { if (ox <= x0 || ox >= x1) continue; } else { const u = ((dx > 0 ? x0 : x1) - ox) / dx, w = ((dx > 0 ? x1 : x0) - ox) / dx; if (u >= t0) { t0 = u; ax = 0; } if (w < t1) t1 = w; }
    if (Math.abs(dz) < 1e-7) { if (oz <= z0 || oz >= z1) continue; } else { const u = ((dz > 0 ? z0 : z1) - oz) / dz, w = ((dz > 0 ? z1 : z0) - oz) / dz; if (u >= t0) { t0 = u; ax = 2; } if (w < t1) t1 = w; }
    if (ax < 0 || t0 >= t1) continue; P[k + ax] = ax ? dz > 0 ? z0 : z1 : dx > 0 ? x0 : x1; m = ax; }
  return m;
}
function ragSim(a, cols) {
  const r = a.rd, { p, q, v, con, rad } = r, h = RSTP; let hit = 0; /* pasado el golpe, el cuerpo se va apagando: nada de temblores eternos */ const cal = r.pin || r.cu ? 1 : 1 - clamp(((r.ed || 0) - 1.7) * .09, 0, .16); if (r.ini) { r.ini = 0; for (let i = 0; i < RN; i++) barre(p, i * 3, a.pos.x, a.pos.z, rad[i], cols); }
  for (let i = 0; i < RN * 3; i += 3) { v[i + 1] -= 15 * h; const s = Math.hypot(v[i], v[i + 1], v[i + 2]); if (s > 26) { const k = 26 / s; v[i] *= k; v[i + 1] *= k; v[i + 2] *= k; } for (let c = 0; c < 3; c++) { q[i + c] = p[i + c]; p[i + c] += v[i + c] * h; } }
  /* colgado: el peso tira de la cadera y el balanceo se frena */ if (r.pin && !r.cu && !r.nc) { const cx = (p[6] + p[9]) / 2, cz = (p[8] + p[11]) / 2, bx = (p[0] + p[3]) / 2, bz = (p[2] + p[5]) / 2; for (const i of [0, 1, 9, 10, 11, 12]) { const k = i * 3; p[k] += (cx - bx) * .03; p[k + 2] += (cz - bz) * .03; if (i < 2) p[k + 1] -= .004; } }
  /* rodillas hacia delante, codos hacia atrás */
  rA.set(p[3] - p[0], p[4] - p[1], p[5] - p[2]); rB.set(p[6] + p[9] - p[0] - p[3], p[7] + p[10] - p[1] - p[4], p[8] + p[11] - p[2] - p[5]); rC.crossVectors(rB, rA).normalize();
  for (const [t, m, b, s] of [[0, 9, 10, 1], [1, 11, 12, 1], [2, 5, 6, -1], [3, 7, 8, -1]]) { const T = t * 3, M = m * 3, B = b * 3; const k = s * ((p[M] - (p[T] + p[B]) / 2) * rC.x + (p[M + 1] - (p[T + 1] + p[B + 1]) / 2) * rC.y + (p[M + 2] - (p[T + 2] + p[B + 2]) / 2) * rC.z); if (k < 0) { const o = -k * s * .3; p[M] += rC.x * o; p[M + 1] += rC.y * o; p[M + 2] += rC.z * o; p[B] -= rC.x * o; p[B + 1] -= rC.y * o; p[B + 2] -= rC.z * o; } }
  for (let n = 0; n < 6; n++) {
    if (r.pin) for (const [i, x, y, z] of r.pin) { p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z; }
    if (r.cu) { const A = r.cu.a; for (const i of r.cu.i) { const k = i * 3, x = p[k] - A.x, y = p[k + 1] - A.y, z = p[k + 2] - A.z, d = Math.sqrt(x * x + y * y + z * z), L = r.cu.L; if (d > L) { const f = L / d; p[k] = A.x + x * f; p[k + 1] = A.y + y * f; p[k + 2] = A.z + z * f; } } }
    for (const [i, j, L, mn, wi, wj] of con) { const x = p[j] - p[i], y = p[j + 1] - p[i + 1], z = p[j + 2] - p[i + 2], d = Math.sqrt(x * x + y * y + z * z) || 1e-4; if (mn && d >= L) continue; const k = (d - L) / d / (wi + wj), a_ = k * wi, b_ = k * wj; p[i] += x * a_; p[i + 1] += y * a_; p[i + 2] += z * a_; p[j] -= x * b_; p[j + 1] -= y * b_; p[j + 2] -= z * b_; }
    for (let i = 0; i < RN; i++) if (p[i * 3 + 1] < rad[i]) p[i * 3 + 1] = rad[i];
  }
  for (let i = 0; i < RN; i++) {
    const k = i * 3, R = rad[i]; let g = p[k + 1] <= R + .002 ? 1 : 0; if (g && v[k + 1] < -hit) hit = -v[k + 1];
    if (cols.length) { const m = barre(p, k, q[k], q[k + 2], R, cols); if (m >= 0) { const w = Math.abs(v[k + m]); if (w > r.wall) r.wall = w; g = 1; } }
    for (const c of cols) { const x0 = c.x0 - R, x1 = c.x1 + R, z0 = c.z0 - R, z1 = c.z1 + R; if (p[k] <= x0 || p[k] >= x1 || p[k + 2] <= z0 || p[k + 2] >= z1 || p[k + 1] >= c.y1 + R || p[k + 1] <= c.y0 - R) continue; const e = [p[k] - x0, x1 - p[k], p[k + 2] - z0, z1 - p[k + 2], q[k + 1] > c.y1 - .12 ? c.y1 + R - p[k + 1] : 9]; let m = 0; for (let n = 1; n < 5; n++) if (e[n] < e[m]) m = n; if (m < 4) { const w = Math.abs(v[m < 2 ? k : k + 2]); if (w > r.wall) r.wall = w; } if (m == 0) p[k] = x0; else if (m == 1) p[k] = x1; else if (m == 2) p[k + 2] = z0; else if (m == 3) p[k + 2] = z1; else p[k + 1] = c.y1 + R; g = 1; }
    p[k] = clamp(p[k], W.x0 + R, W.x1 - R); p[k + 2] = clamp(p[k + 2], W.z0 + R, W.z1 - R);
    const f = (g ? .9 : r.cu ? .9955 : r.pin ? .965 : .997) * cal; v[k] = (p[k] - q[k]) / h * f; v[k + 1] = (p[k + 1] - q[k + 1]) / h * (g ? .8 : .997) * (g ? cal : 1); v[k + 2] = (p[k + 2] - q[k + 2]) / h * f;
  } return hit;
}
function ragStep(a, dt) {
  const r = a.rd; r.snd -= dt; ragPush(a); if (r.zz && !r.pin) { r.ed = 0; ragDrive(a); return; } r.acc = Math.min(.1, r.acc + dt); if (r.acc >= RSTP) { const x = r.p[0], z = r.p[2], cols = r.nc ? [] : W.cols.filter(c => !c.dead && x > c.x0 - 2.6 * a.sc && x < c.x1 + 2.6 * a.sc && z > c.z0 - 2.6 * a.sc && z < c.z1 + 2.6 * a.sc); let hit = 0; while (r.acc >= RSTP) { r.acc -= RSTP; hit = Math.max(hit, ragSim(a, cols)); }
    if (hit > 3.2 && r.snd <= 0) { r.snd = .22; const m = ragMid(a); AU.play(hit > 7 ? 'punch' : 'step', m); if (hit > 5) { burst(m.setY(.1), 8, DUST, { sp: 3, size: .11 }); shake(Math.min(.35, hit * .03), m); } }
    r.ed = (r.ed || 0) + dt; r.still = ragSpeed(a) < .22 + clamp(r.ed - 2.5, 0, 2.5) * .5 ? r.still + dt : 0; if (r.still > .8 && !r.pin) r.zz = 1; }
  const m = ragMid(a, rD); a.pos.set(m.x, 0, m.z); ragDrive(a);
}
/* quien pasa por encima aparta los cuerpos */
function ragPush(a) { const r = a.rd; if (r.pin || a.st != 'dead') return; const P = r.p; for (const o of G.agents) { if (o == a || !o.alive || o.rd || o.st == 'climb') continue; const V = Math.hypot(o.vel.x, o.vel.z); if (V < 1 || Math.abs(o.pos.x - a.pos.x) > 1.6 || Math.abs(o.pos.z - a.pos.z) > 1.6) continue; const R = .36 * o.sc; for (let i = 0; i < RN; i++) { const k = i * 3, x = P[k] - o.pos.x, z = P[k + 2] - o.pos.z, d = Math.hypot(x, z); if (d > R || P[k + 1] > .7) continue; r.zz = 0; r.still = 0; const f = Math.min(3.5, V * .5); r.v[k] += (x / (d || 1) * .5 + o.vel.x / V * .5) * f; r.v[k + 2] += (z / (d || 1) * .5 + o.vel.z / V * .5) * f; r.v[k + 1] += .4; } } }

const rBasis = (X, U, q) => { rC.crossVectors(X, U).normalize(); rB.copy(U).normalize(); rA.crossVectors(rB, rC); return q.setFromRotationMatrix(rM.makeBasis(rA, rB, rC)); };
const rSwing = (P, i, j, r, out) => { rA.set(0, -1, 0).applyQuaternion(P); rB.set(r.p[j * 3] - r.p[i * 3], r.p[j * 3 + 1] - r.p[i * 3 + 1], r.p[j * 3 + 2] - r.p[i * 3 + 2]).normalize(); return out.setFromUnitVectors(rA, rB).multiply(P); };
const rSet = (o, P, q) => o.quaternion.copy(rQi.copy(P).invert().multiply(q));
/* masas -> articulaciones */
function ragDrive(a) {
  const r = a.rd, p = r.p, R = a.rig, J = R.j, L = R.lost, s = a.sc, U = v3((p[6] + p[9] - p[0] - p[3]) / 2, (p[7] + p[10] - p[1] - p[4]) / 2, (p[8] + p[11] - p[2] - p[5]) / 2), cx = (p[0] + p[3]) / 2, cy = (p[1] + p[4]) / 2, cz = (p[2] + p[5]) / 2;
  R.root.position.set(cx, -(r.sink || 0), cz); R.root.rotation.set(0, 0, 0); J.hips.position.y = cy / s + .02; rBasis(v3(p[3] - p[0], p[4] - p[1], p[5] - p[2]), U, rQh); rBasis(v3(p[9] - p[6], p[10] - p[7], p[11] - p[8]), U, rQt); r.up = U; J.hips.quaternion.copy(rQh); if (!L.torso) rSet(J.torso, rQh, rQt);
  if (!L.torso) { if (!L.head) { rA.set(0, 1, 0).applyQuaternion(rQt); rB.set(p[12] - (p[6] + p[9]) / 2, p[13] - (p[7] + p[10]) / 2, p[14] - (p[8] + p[11]) / 2).addScaledVector(rA, -.12 * s).normalize(); rQ1.setFromUnitVectors(rA, rB).multiply(rQt); rSet(J.head, rQt, rQ1); } for (const [u, i, e, h] of [['L', 2, 5, 6], ['R', 3, 7, 8]]) if (!L['a' + u]) { rSwing(rQt, i, e, r, rQ1); rSet(J['a' + u], rQt, rQ1); rSwing(rQ1, e, h, r, rQ2); rSet(J['e' + u], rQ1, rQ2); } }
  for (const [u, i, k, f] of [['L', 0, 9, 10], ['R', 1, 11, 12]]) { rSwing(rQh, i, k, r, rQ1); rSet(J['l' + u], rQh, rQ1); rSwing(rQ1, k, f, r, rQ2); rSet(J['k' + u], rQ1, rQ2); }
  R.shadow.position.set(a.pos.x, .025, a.pos.z); R.shadow.visible = R.root.visible && !r.sink; R.mat.uniforms.uFlash.value = a.hitF > 0 ? .45 : 0;
}
/* de suelo a pie: mezcla la postura caída con la animación */
function ragUp(a) {
  const r = a.rd, R = a.rig, U = r.up || v3(0, 1, 0); rA.set(0, 0, -1).applyQuaternion(R.j.hips.quaternion); const g = rA.y < 0 ? 1 : -1; if (Math.hypot(U.x, U.z) > .15) a.yaw = Math.atan2(-U.x * g, -U.z * g); else a.yaw = Math.atan2(-rA.x, -rA.z); const Y = new THREE.Quaternion().setFromAxisAngle(UP, -a.yaw), q = {}; for (const n of JN) q[n] = R.j[n].quaternion.clone(); q.hips.premultiply(Y); R.gu = { t: 0, d: a.st == 'victim' ? .16 : .5, q, y: R.j.hips.position.y }; R.cur.set(a.st == 'down' ? POSE.down : POSE.cover); a.rd = null; a.y = 0; a.vel.set(0, 0, 0); W.push(a.pos, .4 * a.sc);
}
{ const ap = Rig.prototype.apply; Rig.prototype.apply = function () { ap.call(this); const g = this.gu; if (!g) return; const f = smooth(clamp(g.t / g.d, 0, 1)); if (f >= 1) { this.gu = null; return; } for (const n of JN) if (!this.lost[n] && !(this.lost.torso && 'torso head aL aR eL eR'.includes(n))) this.j[n].quaternion.slerpQuaternions(g.q[n], rQ1.copy(this.j[n].quaternion), f); this.j.hips.position.y = lerp(g.y, this.j.hips.position.y, f); };
  const sy = Agent.prototype.sync; Agent.prototype.sync = function () { if (this.rd) { if (RAGST[this.st] || this.rd.pin) return; ragUp(this); } sy.call(this); };
  const ba = Agent.prototype.base; Agent.prototype.base = function (dt) { ba.call(this, dt); this.kdi = (this.kdi || 0) - dt; if (this.rig.gu) this.rig.gu.t += dt; };
  const ch = Agent.prototype.chest; Agent.prototype.chest = function () { return this.rd ? ragMid(this) : ch.call(this); }; }

/* ---------- Derribos, muertes y cuerpos ---------- */
const KNO = { rag: 1, climb: 1, victim: 1, thrown: 1, exec: 1, clash: 1, down: 1, dead: 1, fin: 1 };
function knock(a, v, by) {
  if (!a.alive || KNO[a.st] || a.K.boss || a.K.heavy || a.kdi > 0 || a.ghost) return false; if (a == PL) { if (G.mode != 'play' || a.inv > .7) return false; if (a.hos) dropHostage(); if (a.gr) grabDrop(a); leaveCover(a); a.running = 0; a.sawing = 0; a.aiming = 0; a.rel = null; a.lock = null; if (a.rig.gun) a.rig.gun.visible = true; CAM.kick += .03; shake(.8); }
  if (a.claim) { a.claim.by = null; a.claim = null; } a.cov = null; a.ducked = 0; a.set('rag'); a.kdi = a == PL ? 4.5 : 2.6; startRag(a, v); if (by && by != a) a.rd.by = by; return true;
}
function ragUpdate(a, dt, pr) { ragStep(a, dt); if (a.rd.thr) thrHits(a, dt); const s = ragSpeed(a), me = a == PL; if (me && pr?.cover && a.t > .4) { a.inv = Math.max(a.inv, .6); a.set('free'); AU.play('whoosh'); return; } if (a.t > .75 && s < .7 || a.t > (me ? 1.5 : 2.3)) { a.set('free'); if (me) a.inv = Math.max(a.inv, .5); else a.cool = Math.max(a.cool, .5); } }
function ragKill(a, o) { if (a.K.boss) return; const d = o.d || v3(), f = o.boom ? 9 : o.melee ? 6.5 : 3.4, had = !!a.rd; startRag(a, had && !o.d ? null : v3(d.x * f, o.boom ? 5.5 : o.melee ? 2.4 : .7, d.z * f)); if (o.d && o.p) ragHit(a, o.part == 'head' ? 4 : ragNear(a, o.p), d, o.melee ? 4 : 5, .6); }
const RMAX = 12;
function corpse(a, dt) { const r = a.rd; if (r.pin) return; ragStep(a, dt); if (r.thr) thrHits(a, dt); if (a == PL) return; if (a.t > 26) { r.sink = (a.t - 26) * .5; if (a.t > 28) { a.gone = 1; a.rig.dispose(); } } }
/* un cuerpo lanzado se lleva por delante a los demás */
function thrHits(a, dt) {
  const r = a.rd, T = r.thr, by = T.by || PL, sp = ragSpeed(a); T.t += dt; if (Math.random() < .5) bleed(ragMid(a), 1); const m = ragMid(a, v3()), d = v3(r.v[0] + r.v[9], 0, r.v[2] + r.v[11]).normalize();
  for (const e of [...G.agents]) { if (e == a || T.hits.includes(e) || !(by == PL ? foe(e) : hostile(by, e)) || e.st == 'climb' || e.st == 'victim') { continue; } if (Math.hypot(e.pos.x - m.x, e.pos.z - m.z) > .95 * e.sc + .3 || m.y > 2.3 * e.sc) continue; T.hits.push(e); if (!e.alive) { if (e.rd) ragAdd(e, d.clone().multiplyScalar(sp * .35).setY(1.5)); continue; } const c = e.chest(); hurt(e, e.K.boss ? 260 : T.dm, { d, by, melee: 1, p: c, part: 'torso' }); knock(e, d.clone().multiplyScalar(sp * .5).setY(3), by); burst(c, 18, DUST, { sp: 5, size: .12 }); AU.play('punch', e.pos); shake(.6); G.hs = .06; const k = e.K.heavy ? .15 : .72; for (let i = 0; i < RN * 3; i++) r.v[i] *= k; if (by == PL) { const n = T.hits.filter(x => x.K).length; UI.toast(n > 1 ? 'Bolos ×' + n : 'Bolos'); } }
  if (r.wall > 8 && !T.w) { T.w = 1; AU.play('punch', m); AU.play('gore', m); shake(.5, m); bleed(m, 24, d.clone().multiplyScalar(-.3), 4); } r.wall = 0; if (T.t > .25 && sp < 2.6 || T.t > 2.2) { r.thr = null; return true; }
}
/* lanza a alguien, vivo o muerto */
function throwBody(V, v, by, dm = 120) { V.tb = by; if (V.claim) { V.claim.by = null; V.claim = null; } V.ducked = 0; if (V.rd) { V.rd.pin = null; V.rd.v.fill(0); } startRag(V, v); V.rd.thr = { by, hits: [], t: 0, dm }; if (V.alive) { V.set('thrown'); V.ghost = 1; AU.play('growl', V.pos); } }
launch = function (V, f, sp, by) { const d = f.clone().setY(0).normalize().multiplyScalar(sp); d.y = 3.4 + sp * .08; throwBody(V, d, by); };
thrownUpdate = function (a, dt) { ragStep(a, dt); const d = v3(a.rd.v[0], 0, a.rd.v[2]).normalize(); if (thrHits(a, dt) || !a.rd.thr) { a.ghost = 0; const by = a.tb || PL; if (a.sol) { a.st = 'rag'; a.t = .3; hurt(a, 85, { d, by, melee: 1, p: a.chest() }); } else kill(a, { by }); } };
/* bala contra cuerpos del suelo */
function castBody(o, d, max) { let b = null, t = max; for (const a of G.agents) { if (a.st != 'dead' || !a.rd || a.rd.sink) continue; const m = ragMid(a, rD).sub(o), pr = m.dot(d); if (pr < 0 || m.lengthSq() - pr * pr > 2.2 * a.sc * a.sc) continue; for (let i = -1; i < RN; i++) { const L = a.rig.lost; if (i >= 2 && L.torso && i < 9 || i > 0 && L[RJ[i]]) continue; const R = i < 0 ? .3 * a.sc : a.rd.rad[i] * 1.35, c = (i < 0 ? ragMid(a, rA) : rp(a.rd, i, rA)).sub(o), k = c.dot(d), q = c.lengthSq() - k * k; if (k < 0 || q > R * R) continue; const h = k - Math.sqrt(R * R - q); if (h < t) { t = h; b = { a, i: Math.max(0, i), t: h, p: o.clone().addScaledVector(d, h) }; } } } return b; }
function shootBody(h, d, dm, k) { const { a, i } = h, r = a.rd; ragHit(a, i, d, k == 'clavo' ? 13 : k == 'tritu' ? 5.5 : 3.6, k == 'cantera' ? 1.3 : 1.8); bleed(h.p, 3, d.clone().multiplyScalar(.4), 2.4); AU.play('hit', h.p); const j = RJ[i]; if (!j || a.rig.lost[j] || !OPT.gore) return; r.dm[j] = (r.dm[j] || 0) + dm; if (r.dm[j] > 62) { if (j == 'head') { const p = rp(r, 4); a.rig.j.head.visible = false; a.rig.lost.head = 1; for (let n = 0; n < 4; n++) gib(null, v3(d.x * 4 + rnd(-2, 2), rnd(2, 5), d.z * 4 + rnd(-2, 2))).position.copy(p); bleed(p, 22, v3(d.x * .4, .5, d.z * .4), 4); AU.play('head', p); } else { bleed(h.p, 14, d, 3); detach(a.rig, j, v3(d.x * 5 + rnd(-1, 1), rnd(3, 5), d.z * 5 + rnd(-1, 1))); AU.play('gore', h.p); } } }
/* onda expansiva: derriba a los vivos y hace volar a los muertos */
function blast(p, r, by, team) { for (const a of [...G.agents]) { const c = a.chest(), d = c.distanceTo(p); if (d > r * 1.15) continue; const k = clamp(1.3 - d / r, .25, 1), q = v3(c.x - p.x, 0, c.z - p.z); if (q.lengthSq() < .01) q.set(rnd(-1, 1), 0, rnd(-1, 1)); q.normalize().multiplyScalar(11 * k).setY(6.5 * k); if (a.st == 'dead') { if (a.rd && !a.rd.pin) { ragAdd(a, q); if (d < 1.7 && OPT.gore) for (const j of ['aL', 'aR', 'head']) if (!a.rig.lost[j] && !a.rig.lost.torso && Math.random() < .5) detach(a.rig, j, q.clone().multiplyScalar(.6).add(v3(rnd(-2, 2), rnd(1, 3), rnd(-2, 2)))); } continue; } if (a.rd) { if (!a.rd.pin) ragAdd(a, q.multiplyScalar(.6)); continue; } if (d < r * .85 && (a.team != team || a == PL && d < r * .6) && W.los(v3(p.x, Math.max(p.y, 1.25), p.z), v3(c.x, 1.3, c.z))) knock(a, q, by); } }

/* ---------- Patadas y agarre ---------- */
function nearBody(p, m = 1.9, cone = 1.2) { let b = null; for (const a of G.agents) if (a.st == 'dead' && a.rd && !a.rd.sink && !a.rd.pin && !a.K.boss) { const d = dist2(a.pos, p.pos); if (d < m && (d < .8 || Math.abs(angDiff(CAM.yaw, yawTo(p.pos, a.pos))) < cone)) { m = d; b = a; } } return b; }
function startBoot(p, a) { leaveCover(p); p.running = 0; p.set('boot'); p.did = 0; p.bo = a; p.pq = 0; AU.play('whoosh'); }
function bootUpdate(p, dt) { const a = p.bo, y = dist2(a.pos, p.pos) > .5 ? yawTo(p.pos, a.pos) : CAM.yaw, d = p.t < .13 && dist2(a.pos, p.pos) > 1 ? dirOf(y) : v3(); p.go(d.x, d.z, 7, dt); p.turn(y, dt, 24); if (!p.did && p.t > .15) { p.did = 1; if (a.rd && !a.gone) { const f = dirOf(CAM.yaw); throwBody(a, v3(f.x * 13, 5.2, f.z * 13), p, 70); ragHit(a, ragNear(a, v3(p.pos.x, .3, p.pos.z)), f, 5, 2); AU.play('punch', a.pos); bleed(ragMid(a), 8, f, 2); shake(.45); G.hs = .05; } } if (p.t > .46) p.set('free'); return p.t < .11 ? E0.up : p.t < .34 ? E0.kick : POSE.ready; }

const GRT = 1.7, GRN = 4;
E0.gh = P({ hy: -.12, t: [-.12, -.35, 0], h: [0, .3, 0], ar: [-.5, 0, .5], er: 1.9, al: [1.62, 0, .62], el: .08, ll: [.35, -.12], kl: -.4, lr: [-.2, .12], kr: -.35 });
E0.gp = P({ hy: -.2, t: [-.35, .7, 0], h: [.2, -.5, 0], ar: [1.6, 0, -.3], er: .1, al: [1.45, 0, .85], el: .4, ll: [.6, -.1], kl: -.7, lr: [-.4, .1], kr: -.3 });
function startGrab(p, a) {
  leaveCover(p); p.running = 0; p.sawing = 0; p.rel = null; p.set('grab'); const T = a.alive ? GRT + (a.sol ? 0 : .5) : 5; if (a.alive) { a.set('victim'); a.ducked = 0; if (a.claim) { a.claim.by = null; a.claim = null; } a.cov = null; a.stT = 0; if (a.sol) { a.mad = 1; a.fr = 0; } AU.play('growl', a.pos); } startRag(a); a.rd.thr = null; a.rd.zz = 0; const c = rp(a.rd, 2).add(rp(a.rd, 3)).multiplyScalar(.5);
  p.gr = { a, t: T, T, n: 0, pu: 0, c, jx: 0, sl: 0, o: (a.rd.p[9] - a.rd.p[6]) * Math.cos(p.yaw) - (a.rd.p[11] - a.rd.p[8]) * Math.sin(p.yaw) > 0 ? -1 : 1 }; if (p.rig.gun) p.rig.gun.visible = false; grabPin(p, 0); AU.play('cover'); shake(.3); G.hs = .04; document.body.classList.add('grab'); if (!G.tipGr) { G.tipGr = 1; UI.tip(I.touch ? '<b>Agarrado.</b> Los botones cambian un momento: golpéalo, lánzalo, estámpalo o ejecútalo antes de que se suelte.' : `<b>Agarrado.</b> Los botones cambian un momento: <b>${key('F', 'Puño', 'B')}</b> golpea, <b>${key('clic', 'Disparar', 'RT')}</b> lanza, <b>${key('Mayús', 'Correr', 'A')}</b> estampa y <b>${key('E', 'el botón amarillo', 'X')}</b> ejecuta.`); }
}
/* el agarrado cuelga de los hombros; el resto del cuerpo va suelto */
function grabPin(p, dt) { const g = p.gr, a = g.a, y = p.yaw, f = dirOf(y), rx = Math.cos(y), rz = -Math.sin(y), s = a.sc, D = v3(p.pos.x + f.x * (1.05 + g.jx) + rx * .42, 1.52 * p.sc, p.pos.z + f.z * (1.05 + g.jx) + rz * .42); if (g.sl) { const t = g.sl; D.y = t < .22 ? lerp(D.y, 2.5, t / .22) : lerp(2.5, .3, clamp((t - .22) / .1, 0, 1)); D.addScaledVector(f, t < .22 ? -.15 : .35); } g.c.lerp(D, g.sl ? 1 : damp(12, dt || .016)); const w = W.ray(v3(p.pos.x, 1.4, p.pos.z), f, 1.3).t; if (w < 1.25) g.c.addScaledVector(f, w - 1.25); const h = .37 * s * g.o; a.rd.pin = [[2, g.c.x + rx * h, g.c.y, g.c.z + rz * h], [3, g.c.x - rx * h, g.c.y, g.c.z - rz * h]]; }
function grabEnd(p) { const g = p.gr; p.gr = null; if (g.a.rd) g.a.rd.pin = null; document.body.classList.remove('grab'); if (p.rig.gun) p.rig.gun.visible = true; if (p.st == 'grab') p.set('free'); p.mwait = 1; p.cool = .45; p.fh = 1; p.nofire = 1; return g.a; }
function grabDrop(p) { const a = grabEnd(p); if (a.alive && a.st == 'victim') { a.set('rag'); a.kdi = 1.5; } return a; }
function grabHurt(p, V, dm, f) { if (!V.alive) return; V.hp -= dm; V.hitF = .06; if (V.sol) { V.lh = 0; V.ang = 99; if (G.run?.f.cr?.by == V) crDrop(f); } if (V.hp <= 0) kill(V, { by: p }); UI.hit(!V.alive); p.sh = Math.min(p.shM, p.sh + 10); }
function grabUpdate(p, dt, mx, mz, pr, cy) {
  const g = p.gr; if (!g || g.a.gone) { if (g) grabEnd(p); p.set('free'); return POSE.ready; } const V = g.a, f = dirOf(p.yaw); p.go(mx, mz, g.sl ? 0 : 3.2, dt); p.turn(p.lock ? p.ay : cy, dt, 16); g.t -= dt; g.jx *= Math.exp(-14 * dt); const [vf, vs] = p.local(); let pose = null;
  if (g.sl) { g.sl += dt; if (g.sl > .32 && !g.did) { g.did = 1; const q = v3(g.c.x, .1, g.c.z); AU.play('boom', q); AU.play('punch', q); shake(1); G.hs = .09; decal(v3(q.x, 0, q.z), UP, 1.2, [.1, .08, .07]); burst(q, 36, DUST, { sp: 7, up: 2, size: .16 }); G.rings.push({ p: v3(q.x, .2, q.z), r: 0, s: 14, m: 3.4, c: [1, .9, .75] }); bleed(q.clone().setY(.4), 20, f, 4); grabEnd(p); p.set('free'); p.cool = .3; if (V.alive) { V.set('rag'); V.st = 'rag'; hurt(V, 150, { d: v3(), by: p, melee: 1, p: V.chest() }); } if (V.rd) ragAdd(V, v3(f.x * 1.5, 2.5, f.z * 1.5)); for (const e of [...G.agents]) if (e != V && foe(e) && e.alive && dist2(e.pos, q) < 2.8 * e.sc) { const d = v3(e.pos.x - q.x, 0, e.pos.z - q.z).normalize(); hurt(e, 45, { d, by: p, melee: 1, p: e.chest() }); knock(e, d.multiplyScalar(5).setY(3.5), p); } UI.toast('Estampado'); return E0.ham; } grabPin(p, dt); ragStep(V, dt); TMP.set(g.sl < .22 ? E0.ov : E0.ham); return TMP; }
  if (g.pu > 0) { g.pu -= dt; if (!g.did && g.pu < .2) { g.did = 1; g.n++; const last = g.n >= GRN && V.alive || g.n >= GRN; grabHurt(p, V, 48 * (1 + modv('punos')), f); AU.play('punch', V.pos); bleed(rp(V.rd, 4), last ? 20 : 10, f, 3.5); burst(rp(V.rd, 4), 8, SPARK, { sp: 5, size: .06 }); shake(last ? .8 : .4); G.hs = last ? .1 : .05; CAM.kick += .01; g.jx = .32; ragHit(V, 4, v3(f.x + rnd(-.5, .5), .2, f.z + rnd(-.5, .5)), 12); for (const i of [10, 12]) { V.rd.v[i * 3] += f.x * 7; V.rd.v[i * 3 + 1] += 3; V.rd.v[i * 3 + 2] += f.z * 7; } g.t = Math.min(g.T, g.t + .55); if (last) { grabEnd(p); throwBody(V, v3(f.x * 9, 8.5, f.z * 9), p, 90); UI.toast('A volar'); return E0.uu; } } pose = g.pu > .22 ? E0.gh : E0.gp; }
  else if (pr.melee) { g.pu = .3; g.did = 0; AU.play('whoosh'); }
  else if (pr.click && g.T - g.t > .12) { grabEnd(p); const d = dirOf(p.ay, clamp(p.ap, -.35, .6)); throwBody(V, v3(d.x * 18, d.y * 14 + 4.2, d.z * 18), p); AU.play('whoosh'); shake(.5); G.hs = .04; UI.toast('Lanzado'); return SV[1][1]; }
  else if (pr.cover || pr.stick) { g.sl = .001; g.did = 0; AU.play('whoosh'); }
  else if (pr.use) { grabEnd(p); if (!V.alive) return POSE.ready; V.st = 'free'; if (V.sol && V.hp > V.max * .5) startClash(p, V); else startExec(fistExec(p, V), p, V); return null; }
  else if (g.t <= 0) { if (V.alive) UI.toast('Se ha soltado'); grabDrop(p); return POSE.ready; }
  grabPin(p, dt); ragStep(V, dt); return p.loco(pose || E0.gh, vf, vs, dt);
}
