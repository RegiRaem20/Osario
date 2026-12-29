'use strict';
/* OSARIO — Cadáveres: los muertos no siempre están quietos. Casi todos solo inquietan; alguno agarra; muy pocos se levantan, y una sola vez */
Object.assign(NP_, {
  pier0: P({ hy: -.16, t: [-.5, .15, .1], h: [-.45, 0, 0], ar: [.7, 0, .9], er: .9, al: [.9, 0, -.8], el: .8, ll: [-.35, -.2], kl: -.55, lr: [.55, .08], kr: -.25 }),
  pier1: P({ hy: -.1, t: [-.2, -.2, -.12], h: [-.6, 0, 0], ar: [.4, 0, 1.2], er: .5, al: [1.3, 0, -.6], el: 1, ll: [-.5, -.24], kl: -.35, lr: [.95, .1], kr: -.9 })
});
const CAD_ = { ult: -99, ses: 0 }, tCad = () => U.uTime.value;
const cabezaC = e => !e.cor.head && !e.cor.torso && !e.partido, manosC = e => [['L', 6], ['R', 8]].filter(([u]) => !e.cor['a' + u] && !e.cor['e' + u]);
/* cada cuerpo tiene una sola suerte, y se decide al caer */
function suerteC(e, nuevo) {
  const c = e.cd = { k: 'nada', n: 0, w: rnd(2, 7), h: 0 }; if (e.mach || !cabezaC(e) || e.K.jefe || e.K.elit || e.viv || e.eco || e.kind == 'nsac' || e.K.flo) return c;
  const r = rnd(), m = [.6, 1, 1.25, 1.5][OPT.dif]; if (nuevo && !e.rev && r < .055 * m) c.k = 'alza'; else if (nuevo && !e.rev && manosC(e).length && !e.K.cri && r < .19 * m) c.k = 'garra'; else if (rnd() < (nuevo ? .62 : .3)) { c.k = 'mueve'; c.n = 1 + (rnd(3) | 0); } return c;
}
{ const m0 = mata; mata = (e, d, t) => { const v = viva(e); m0(e, d, t); if (v && !viva(e)) { if (t == 'x') e.mach = 1; suerteC(e, 1); } }; }
const despC = e => { if (e.rig.hor) deshornea(e); e.rd.zz = 0; e.rd.still = 0; }, bocaC = e => { const p = e.rd.p; return v3(p[12], p[13] + .08, p[14]); };
const vahoC = (e, n = 5) => { const q = bocaC(e); for (let i = 0; i < n; i++) part(q.x + rnd(-.04, .04), q.y, q.z + rnd(-.04, .04), rnd(-.1, .1), rnd(.15, .4), rnd(-.1, .1), [.6, .62, .66], .07, 1.3, -.2); };
const dedoC = (e, f = 1) => { const M = manosC(e); if (!M.length) return; despC(e); const i = pick(M)[1] * 3, v = e.rd.v; v[i] += rnd(-1, 1) * f; v[i + 1] += rnd(.7, 1.3) * f; v[i + 2] += rnd(-1, 1) * f; };
function cadUpd(e, dt) {
  const c = e.cd || suerteC(e, 0), p = N.p; if (c.k == 'nada' || c.k == 'ya' || N.md != 'juego' || !viva(p) || e.t < 2.5 || e.rd?.pin) return; if (!cabezaC(e) || e.mach) { c.k = 'nada'; return; }
  const D = Math.hypot(e.pos.x - p.pos.x, e.pos.z - p.pos.z); if (D > 11) return; c.w -= dt; const libre = tCad() - CAD_.ult > 22 && !N.jefe;
  if (c.k == 'mueve') { if (c.w > 0 || D > 9) return; c.w = rnd(5, 16); if (--c.n <= 0) c.k = 'ya'; const r = rnd();
    if (r < .4) { despC(e); e.esps = 2 + (rnd(4) | 0); e.espt = .05; NS.play(pick(['crac', 'carne']), e.pos, .6); } else if (r < .7) { NS.play(pick(['gime', 'gorgotea', 'solloza']), e.pos, .45); vahoC(e); } else { dedoC(e); NS.play('raspa', e.pos, .3); } return; }
  if (c.k == 'garra') { /* primero, un dedo */ if (!c.h) { if (D < 5 && libre) { c.h = 1; c.w = .9; dedoC(e, .9); NS.play('raspa', e.pos, .35); } return; } if (c.w < -1.6 && c.h < 4) { c.h++; c.w = .3; dedoC(e, .8); vahoC(e, 3); }
    if (D < 1.25 && c.w < 0 && libre && p.st == 'libre' && !p.gr && p.inv <= 0 && !(p.y > .05)) agarraP(e); return; }
  if (c.k == 'alza') { if (!c.h) { if (D < 7.5 && libre) { c.h = 1; c.w = rnd(3.5, 6.5); c.q = 0; } return; } /* respira: hay tiempo de rematarlo o de irse */ if ((c.q -= dt) <= 0) { c.q = clamp(c.w * .34, .35, 1.5); vahoC(e, 4); if (c.w < 3) dedoC(e, 1.2); NS.play(c.w < 1.6 ? 'gorgotea' : 'gime', e.pos, clamp(.75 - c.w * .08, .25, .75)); }
    if (c.w <= 0 && D < 10) revive(e); }
}
function revive(e) {
  if (e.rev || e.mach || !cabezaC(e)) return; despC(e); CAD_.ult = tCad(); e.rev = 1; e.cd = null; e.id = null; e.qid = null; e.alm = null; e.hp = Math.max(18, e.max * .45); e.st = 'caza'; esI(e); e.es = e.em * .6; e.tiemb = 0; e.y = 0; e.esps = 0; e.rd.tn = null; e.set('tirado'); e.rT = 1.5; e.lev_ = 1.5; e.cool = 1; NS.play('berrido', e.pos); NS.play('crac', e.pos); shake(.4, e.pos); vib([30, 40, 60]); if (dist2(e.pos, N.p.pos) < 6) susto(.45);
  if (!N.S.vis.includes('rev')) { N.S.vis.push('rev'); decir('', 'Ese ya estaba muerto. Los que ejecutas o machacas no se levantan.', 3.6); }
}
/* se retuerce antes de ponerse en pie: es el momento de rematarlo */
{ const u0 = eneUpd; eneUpd = (e, dt) => { if (e.lev_ > 0 && e.st == 'tirado' && e.rd) { e.lev_ -= dt; if (Math.random() < dt * 16) ragHit(e, pick([6, 8, 10, 12, 4]), v3(rnd(-1, 1), .4, rnd(-1, 1)), rnd(1.5, 3.6), rnd(.4, 1.6)); } u0(e, dt); }; }
{ const m0 = muertoUpd; muertoUpd = (e, dt, u) => { if (!e.gone && !e.partido && e.rd) { cadUpd(e, dt); if (e.st != 'dead') return; } m0(e, dt, u); }; }

/* ---------- Te coge la pierna ---------- */
function agarraP(e) { const p = N.p, M = manosC(e), k = p.pos, q = e.rd.p, m = M.sort((a, b) => Math.hypot(q[a[1] * 3] - k.x, q[a[1] * 3 + 2] - k.z) - Math.hypot(q[b[1] * 3] - k.x, q[b[1] * 3 + 2] - k.z))[0]; if (!m) return; despC(e); CAD_.ult = tCad(); e.cd = { k: 'ya' }; e.esps = 0; p.set('pierna'); p.pe = e; p.pm = m[1] * 3; p.fz = 0; p.pk = 0; p.mor = .7; NT.man = 0; NT.atq = 0; NS.play('gime', e.pos); NS.play('garra', e.pos); shake(.5); vib([50, 30, 50]); susto(.25); if (!N.S.vis.includes('pier')) { N.S.vis.push('pier'); tip('Te ha cogido la pierna: pulsa atacar deprisa para soltarte.'); } }
RAGST.pierna = 1;
{ const j0 = jugUpd, w = v3(); jugUpd = (p, dt) => {
  const e = p.pe; if (p.st != 'pierna') { if (e) { p.pe = null; } return j0(p, dt); } if (!viva(p) || !e || e.gone || !e.rd || e.st != 'dead') { p.pe = null; p.set('libre'); return j0(p, dt); }
  cuerpoA(p, dt); if (p.st != 'pierna') return; const i = N.in.p; p.pk -= dt; p.vz = 0; p.turn(yawTo(p.pos, e.pos), dt, 5); p.go(0, 0, 0, dt); p.vel.set(0, 0, 0);
  if (i.atq || i.esq || i.uso) { i.atq = i.esq = i.uso = 0; p.fz++; p.pk = .16; shake(.14); NS.play('golpe', e.pos, .5); sangra(bocaC(e), 6, null, 2); }
  p.rig.to(NP_[p.pk > 0 ? 'pier1' : 'pier0'], p.pk > 0 ? 26 : 11, dt); p.rig.cur[3] += Math.sin(tCad() * 17) * .012; p.rig.cur[5] += Math.sin(tCad() * 11) * .012; p.sync();
  /* la mano va al tobillo y el cuerpo se arrastra detrás */ p.rig.root.updateMatrixWorld(true); w.copy(p.rig.wpos('kR')); const d = dirOf(p.yaw); w.y = Math.max(.12, w.y - .24); const r = e.rd, k = p.pm; r.zz = 0; r.still = 0; r.p[k] = w.x + d.x * .05; r.p[k + 1] = w.y; r.p[k + 2] = w.z + d.z * .05; r.v[k] = r.v[k + 1] = r.v[k + 2] = 0; { const h = (p.pm == 18 ? 2 : 3) * 3, x = r.p[k] - r.p[h], z = r.p[k + 2] - r.p[h + 2], l = Math.hypot(x, z), g = l - .5 * e.sc; if (g > 0) { const m = Math.min(1, dt * 7) * g / l; for (let n = 0; n < 9; n++) if (n * 3 != k) { const c = n < 2 ? .45 : 1; r.p[n * 3] += x * m * c; r.p[n * 3 + 2] += z * m * c; } } } /* y las piernas se quedan atrás: la cara queda hacia ti */ for (const [n, L, c] of [[0, .95, 5], [1, .95, 5], [9, 1.35, 2.5], [11, 1.35, 2.5]]) { const m = Math.min(1, dt * c), i = n * 3; r.p[i] += (w.x + d.x * L * e.sc - r.p[i]) * m; r.p[i + 2] += (w.z + d.z * L * e.sc - r.p[i + 2]) * m; } CAM.pitch = lerp(CAM.pitch, -.5, damp(3, dt)); r.v[13] += dt * 9; r.v[12] -= d.x * dt * 3; r.v[14] -= d.z * dt * 3;
  if ((p.mor -= dt) <= 0) { p.mor = 1; p.inv = 0; danoJ(3, e, 0); if (p.st != 'pierna') return; NS.play('carne', e.pos); }
  if (p.fz >= 5 + OPT.dif || p.t > 7) { p.pe = null; p.set('libre'); p.inv = .5; NS.play('crac', e.pos); NS.play('golpe', e.pos); sangra(bocaC(e), 16, null, 3); ragAdd(e, v3(d.x * 2.6, 1.1, d.z * 2.6)); } }; }

/* ---------- Machacar: cuesta aliento y se oye ---------- */
const MACH = { g: 28, r: 10 };
function cadCerca() { const p = N.p; let m = null, b = 1.35; for (const e of N.ene) { if (e.st != 'dead' || e.gone || e.mach || e.t < .9 || !e.rd || e.rd.pin || !cabezaC(e) || e.eco || e.K.jefe) continue; const q = e.rd.p, x = q[12] - p.pos.x, z = q[14] - p.pos.z, d = Math.min(Math.hypot(x, z), Math.hypot(e.pos.x - p.pos.x, e.pos.z - p.pos.z) + .15); if (d < b && (d < .6 || Math.abs(angDiff(p.yaw, Math.atan2(-x, -z))) < 1.3)) { b = d; m = e; } } return m; }
function machacaC(e) { const p = N.p; if (p.ag < MACH.g * .6) { sinAliento(); return; } gasta(MACH.g); p.set('machaca'); p.mc = e; p.did = 0; p.mw = N.S.hacha && rnd() < .5 ? 1 : 0; NS.play('silba'); }
{ const j0 = jugUpd; jugUpd = (p, dt) => {
  if (p.st != 'machaca') return j0(p, dt); const e = p.mc; if (!viva(p) || !e || e.gone || !e.rd) { p.set('libre'); return j0(p, dt); } cuerpoA(p, dt); if (p.st != 'machaca') return; p.vz = 0; const a = p.mw ? .5 : .4;
  const q = bocaC(e), y = yawTo(p.pos, q), f = dirOf(y), r = p.mw ? .95 : .5; p.turn(y, dt, 16); p.go(0, 0, 0, dt); if (!p.did) { const x = q.x - f.x * r, z = q.z - f.z * r; if (!W.blocked(x, z)) { p.pos.x = lerp(p.pos.x, x, damp(9, dt)); p.pos.z = lerp(p.pos.z, z, damp(9, dt)); } } W.push(p.pos, .3);
  p.rig.to(NP_[p.t < a ? (p.mw ? 'pal0' : 'pisa0') : p.t < a + .22 ? (p.mw ? 'd1' : 'pisa1') : 'guardia'], p.t < a ? 11 : p.t < a + .22 ? 38 : 8, dt); p.sync();
  if (p.t > a + .05 && !p.did) { p.did = 1; e.mach = 1; e.esps = 0; e.cd = { k: 'nada' }; if (cabezaC(e)) { despC(e); ragDrive(e); e.rig.root.updateMatrixWorld(true); const h = bocaC(e); machaca(e, f); charco(v3(h.x, 0, h.z), .8); sang(p, .06); } NS.play('golpe', e.pos); vib(45); ruido(p.pos, MACH.r); }
  if (p.t > a + .42) p.set('libre'); }; }
{ const d0 = dir; dir = dt => { d0(dt); const p = N.p; if (N.md != 'juego' || N.ctx || !p || p.st != 'libre' || rematable()) return; const e = cadCerca(); if (!e) return; N.ctx = { id: 'mach', l: ['Machacar', 'el cadáver'], on: () => machacaC(e) }; if (!N.S.vis.includes('mach')) { N.S.vis.push('mach'); tip('Puedes machacar los cadáveres para asegurarte. Cansa y hace ruido.'); } if (N.in.p.uso) { N.in.p.uso = 0; machacaC(e); } }; }
