'use strict';
/* OSARIO — mechas, puños en cadena, blindaje y el cristal */
function mechParts(o) {
  const A = o.a, D = A.map(v => v * .55), Y = o.y, K = [.2, .2, .21], L = o.l || [1.2, .95, .5], G = {}, g = k => G[k] = new GB(), base = soldierParts({ armor: A, cloth: [.3, .3, .3], skin: o.skin, acc: Y, light: L, ...o.h });
  g('hips').tb(0, -.16, 0, .36, .32, .5, .4, .28, 'metal', D).tb(0, .02, 0, .58, .42, .54, .4, .1, 'armor', Y).tb(0, -.28, -.2, .18, .06, .28, .08, .28, 'armor', A);
  for (const s of [-1, 1]) G.hips.tb(s * .25, -.14, 0, .12, .26, .14, .3, .2, 'metal', K);
  g('torso').tb(0, 0, 0, .42, .36, .54, .44, .18, 'metal', K).tb(0, .15, -.04, .68, .52, .86, .6, .24, 'armor', A).tb(0, .38, -.02, .86, .6, .6, .48, .14, 'armor', A)
    .tb(0, .17, -.35, .22, .05, .3, .05, .2, 'metal', K).tb(0, .2, -.385, .13, .03, .17, .03, .13, 'glow', L).tb(0, .44, .2, .6, .14, .5, .12, .3, 'armor', D)
    .tb(0, .06, .3, .56, .26, .5, .24, .46, 'metal', D).tb(-.1, .14, .435, .07, .04, .07, .04, .26, 'glow', L.map(v => v * .75)).tb(.1, .14, .435, .07, .04, .07, .04, .26, 'glow', L.map(v => v * .75)).tb(0, .06, .435, .3, .04, .3, .04, .05, 'armor', Y);
  for (const s of [-1, 1]) G.torso.tb(s * .27, .16, -.31, .2, .08, .22, .08, .2, 'armor', Y).tb(s * .24, .34, .42, .13, .13, .11, .11, .42, 'metal', K).tb(s * .24, .74, .42, .15, .15, .15, .15, .05, 'armor', Y).tb(s * .24, .46, -.12, .1, .3, .08, .3, .2, 'armor', A);
  G.head = base.head; if (o.dome) { const h = g('head'); h.tb(0, -.05, 0, .3, .3, .34, .35, .18, 'armor', A).tb(0, .12, 0, .34, .35, .2, .24, .17, 'armor', Y).tb(0, .06, -.175, .27, .03, .27, .03, .06, 'glow', L).tb(0, -.05, -.18, .14, .1, .16, .08, .1, 'metal', D).tb(.17, .1, .04, .04, .1, .03, .04, .26, 'metal', D); }
  for (const s of [-1, 1]) { const u = s < 0 ? 'L' : 'R';
    g('a' + u).tb(s * .13, -.2, 0, .4, .5, .34, .42, .24, 'armor', s < 0 ? Y : A).tb(s * .12, .04, 0, .34, .42, .16, .24, .12, 'armor', s < 0 ? Y : A).tb(s * .13, -.23, 0, .42, .52, .42, .52, .05, 'metal', D).tb(0, -.36, 0, .17, .18, .2, .21, .22, 'metal', K).tb(s * .1, -.34, .1, .06, .06, .06, .06, .22, 'glow', L.map(v => v * .5));
    g('e' + u).tb(s * .02, -.3, 0, .33, .34, .29, .31, .32, 'armor', A).tb(s * .02, -.3, 0, .35, .36, .35, .36, .06, 'armor', Y).tb(s * .16, -.24, 0, .06, .16, .06, .16, .22, 'metal', K).tb(0, -.52, -.01, .27, .28, .3, .3, .22, 'metal', D).tb(0, -.51, -.165, .26, .06, .28, .06, .13, 'armor', Y).tb(-s * .15, -.46, -.05, .09, .12, .09, .12, .12, 'metal', K);
    g('l' + u).tb(0, -.46, 0, .22, .24, .28, .3, .5, 'metal', K).tb(s * .06, -.4, -.03, .29, .36, .33, .4, .34, 'armor', A).tb(s * .2, -.3, 0, .05, .2, .05, .2, .2, 'armor', Y);
    g('k' + u).tb(0, -.48, -.07, .36, .54, .3, .36, .15, 'metal', D).tb(0, -.48, -.27, .34, .14, .28, .1, .11, 'armor', Y).tb(0, -.35, 0, .3, .36, .33, .37, .34, 'armor', A).tb(0, -.06, -.17, .27, .13, .2, .1, .2, 'armor', Y).tb(0, -.32, .2, .1, .06, .1, .06, .28, 'metal', K); } return G;
}
Object.assign(RIGDEF, {
  roa: () => mechParts({ a: [.6, .6, .56], y: [.86, .24, .18], skin: [.98, .72, .55], h: { face: 'roa', hair: [.2, .15, .12], chad: 1 } }),
  mazo: () => mechParts({ a: [.6, .52, .34], y: [.3, .33, .3], skin: [.82, .56, .4], h: { face: 'mazo', beard: [.42, .28, .17] } })
});
for (let i = 0; i < 8; i++) { const v = .4 + (i * 37 % 10) / 30; Object.assign(KIND['s' + i], { sc: [1.14, 1.2, 1.1, 1.16][i % 4], mech: 1 }); RIGDEF['s' + i] = () => mechParts({ a: [v, v * .98, v * .92], y: ACC[i], skin: SKINS[i % 5], l: [[1.2, .95, .5], [.4, 1, 1.3], [.6, 1.3, .5]][i % 3], dome: i % 2, h: { face: ['brother', 'mazo', 'roa'][i % 3], hair: [[.2, .15, .12], [.6, .42, .2], [.3, .3, .3]][i % 3] } }); }
Object.assign(KIND.roa, { sc: 1.17, mech: 1 }); Object.assign(KIND.mazo, { sc: 1.17, hp: 330, mech: 1 });
MODS.blin = { n: 'Chapa doble', b: 14, d: v => `+${Math.round(v)} de blindaje` }; MODS.punos = { n: 'Nudillos de plomo', b: .15, d: v => `+${pc(v)} de daño con los puños` };
MODS.diente.n = 'Sed de sal';

/* ---------- Vida y blindaje ---------- */
const SHD = 80;
function regen(p, dt) { if (p.st == 'down') return; const k = [.75, 1, 1.2, 1.4][OPT.dif]; const fi = !!G.hunt?.near; if (p.lh > (fi ? 2.6 : 1.5) * k && p.sh < p.shM) p.sh = Math.min(p.shM, p.sh + dt * (fi ? 18 : 60)); if (p.lh > 2.2 * k && p.hp < p.max && !G.hunt?.near /* ante una bestia la vida se gana esquivando y golpeando */) p.hp = Math.min(p.max, p.hp + dt * 42); }
/* un golpe nunca quita más del 45 %, y el que rompe el blindaje no pasa a la vida */
function takeHit(p, dm, o, d) {
  if (G.run) dm *= 1 + G.run.floor * .12; const fi = !!G.hunt?.near; dm = Math.min(dm, p.max * (fi ? .75 : .45)); p.lh = 0; p.fs = pick([-1, 1]); UI.dirHit(o.by); shake(.1 + dm * .005);
  if (p.sh > 0) { p.sh -= dm; p.flinch = .25; AU.play('hit'); burst(o.p || p.chest(), 5, SPARK, { sp: 4, size: .06 }); if (p.sh <= 0) { const ex = -p.sh; p.sh = 0; if (fi) { p.hp -= ex; /* las bestias atraviesan el blindaje */ if (p.hp <= 0) { downPlayer(); return; } } p.inv = .6; AU.play('brk'); burst(p.chest(), 26, [[.5, .8, 1.2], [.9, 1, 1.2]], { sp: 6, size: .09 }); UI.toast('Sin blindaje'); } return; }
  p.hp -= dm; p.flinch = .5; AU.play('hurt'); if (dm > 12) bleed(p.chest(), 5, d); if (p.hp <= 0) downPlayer();
}
function reactor(p) { if (!p.react) return false; p.react = 0; p.hp = p.max * .5; p.sh = p.shM; p.inv = 2; p.lh = 9; AU.play('boom'); AU.play('perfect'); shake(1); G.hs = .1; popLight(p.chest(), 14, [1, 1.6, 2.4], .5); flash(p.chest(), 6, 0xcceeff); burst(p.chest(), 50, [[.6, .9, 1.3], [1, 1, 1]], { sp: 10, size: .12 }); for (const a of [...G.agents]) if (foe(a) && a.alive && a.st != 'climb' && a.st != 'thrown' && dist2(a.pos, p.pos) < 5) { const d = a.pos.clone().sub(p.pos).setY(0).normalize(); if (a.team == 1 && !a.K.heavy) launch(a, d, 13, p); else { hurt(a, 60, { d, by: p, melee: 1, p: a.chest() }); a.vel.addScaledVector(d, 8); } } UI.toast('Reactor de emergencia'); UI.tip('El mecha te ha salvado una vez. No lo hará de nuevo hasta el siguiente piso u oleada.'); return true; }

/* ---------- Puños ---------- */
SV.push([P({ hy: -.38, t: [-.35, -.7, 0], h: [.2, .5, 0], ar: [-.3, 0, .35], er: 1.7, al: [.9, 0, .4], el: 1.6 }), P({ hy: .02, t: [.28, .75, 0], h: [-.3, -.4, 0], ar: [2.75, 0, -.15], er: .55, al: [-.2, 0, -.5], el: 1.4, ll: [.1, -.1], kl: -.2, lr: [.5, .1], kr: -.9 })],
  [P({ hy: -.3, t: [-.3, -1, 0], h: [.2, .8, 0], ar: [-.6, 0, .6], er: 1.9, al: [1.2, 0, .3], el: 1, ll: [.9, -.1], kl: -.9, lr: [-.1, .1], kr: -.7 }), P({ hy: -.26, t: [-.55, .95, 0], h: [.35, -.7, 0], ar: [1.75, 0, -.15], er: .05, al: [-.5, 0, -.5], el: 1.6, ll: [1.15, -.05], kl: -1, lr: [-.5, .1], kr: -.35 })]);
/* directo, cruzado, gancho hacia arriba y embiste cargado: [pose, golpe, final, daño, lanzamiento] */
const PUN = [[1, .13, .33, 60, 13], [0, .13, .33, 72, 14], [2, .2, .52, 135, 15], [3, .16, .5, 150, 19]];
/* distancia y rumbo hasta un cuerpo; en las bestias, hasta la parte más cercana a mano */
function cerca(a, p) { if (!a.beast) return [dist2(a.pos, p.pos) - (a.sc - 1) * .6, yawTo(p.pos, a.pos)]; let m = 99, b = a.pos; for (const [, q, r] of spheres(a)) if (q.y - r < 3) { const d = dist2(q, p.pos) - r * .7; if (d < m) { m = d; b = q; } } return [m, yawTo(p.pos, b)]; }
function punchAim(p, r, cone) { let b = null, m = r; for (const a of G.agents) { if (!(foe(a) || p.lock?.a == a) || !a.alive || ['climb', 'thrown', 'victim'].includes(a.st) || a.ghost) continue; const [d, y_] = cerca(a, p), q = Math.abs(angDiff(CAM.yaw, y_)); if (q > cone && d > 1.3) continue; const s = d + q * .8; if (s < m) { m = s; b = a; } } return b; }
function startPunch(p, n) { leaveCover(p); p.running = 0; p.set('bash'); p.did = 0; p.pq = 0; p.ext = 0; p.rel = null; p.cb = n; p.pun = PUN[n]; p.bt = punchAim(p, n == 3 ? 8 : 5, n == 3 ? .7 : 1.15); AU.play('whoosh'); if (n == 3) { p.inv = Math.max(p.inv, .25); burst(v3(p.pos.x, .3, p.pos.z), 14, DUST, { sp: 4, size: .14 }); } }
function punchUpdate(p, dt, pr, cy) {
  const [ps, hit, end, dm, sp] = p.pun, T = p.bt?.alive && p.bt.st != 'thrown' ? p.bt : null, [g_, y_] = T ? cerca(T, p) : [9, cy], y = y_, d = dirOf(y), gap = g_; if (pr.melee && p.t > .08) p.pq = 1; p.turn(y, dt, 24); if (T) CAM.yaw += angDiff(CAM.yaw, y) * damp(5, dt);
  if (p.cb == 3 && !p.did && gap > 1.55 && p.t > hit - .02 && (p.ext = (p.ext || 0) + dt) < .34) p.t = hit - .02;
  const v = p.t < hit + .06 ? (gap < 1.45 ? 0 : p.cb == 3 ? 15 : T ? 9 : 4.5) : 0; p.go(d.x, d.z, v, dt); if (v) { p.vel.x = d.x * v; p.vel.z = d.z * v; }
  if (!p.did && p.t > hit) { p.did = 1; const n = servoHit(p, dirOf(p.yaw), dm * (1 + modv('punos')), sp); if (p.st != 'bash') return null; if (n) { p.hits_ = (p.hits_ || 0) + n; CAM.kick += .012; if (p.cb > 1) { shake(1); popLight(p.chest(), 8, [1.8, 1.3, .7], .12); } } }
  const pose = SV[ps][p.t < hit - .02 ? 0 : p.t < end - .1 ? 1 : 0]; if (p.rig.gun) p.rig.gun.visible = false;
  if (p.t > end) { if (p.pq && p.cb < 2) startPunch(p, p.cb + 1); else { p.cbt = p.cb < 2 ? .45 : 0; p.cbn = p.cb + 1; p.set('free'); p.cool = .12; } if (p.rig.gun && p.st == 'free') p.rig.gun.visible = true; } return pose;
}
const execOK = a => a.alive && !a.K.boss && !['climb', 'thrown', 'victim', 'clash'].includes(a.st);
/* mantener el puño: agarra al que tengas delante y lo ejecuta; sin nadie, carga un embiste */
function meleeInput(p, dt, pr) {
  p.cbt = (p.cbt || 0) - dt; if (p.mwait) { if (I.meleeH) return; p.mwait = 0; } if (pr.melee) { const nb = !p.running && !punchAim(p, 4, 1.15) && nearBody(p); if (nb) { startBoot(p, nb); return; } startPunch(p, p.running ? 3 : p.cbt > 0 && p.cbn < 3 ? p.cbn : 0); return; }
  if (I.meleeH > .28) { const a = punchAim(p, 3.3, 1.35) || !(p.chg > .1) && nearBody(p, 2.3); if (!p.sawing) { p.sawing = 1; p.chg = 0; leaveCover(p); p.rel = null; } p.chg += dt; if (a && a.st == 'dead') { I.meleeH = 0; startGrab(p, a); return; } if (a && execOK(a)) { p.sawing = 0; I.meleeH = 0; if (a.K.elite || a.K.heavy && a.hp > a.max * .5) startClash(p, a); else if (!a.K.heavy && a.st != 'down') startGrab(p, a); else startExec(fistExec(p, a), p, a); } }
  else if (p.sawing && !I.meleeH) { p.sawing = 0; startPunch(p, 3); }
}
Object.assign(E0, { pw0: SV[0][0], pr: SV[0][1], pl: SV[1][1], uw: SV[2][0], uu: SV[2][1], ch: SV[3][0], cp: SV[3][1], gr: P({ hy: -.3, t: [-.6, 0, 0], h: [.3, 0, 0], ar: [1.25, 0, -.25], er: .5, al: [1.25, 0, .25], el: .5 }), ov: P({ hy: -.02, t: [.2, 0, 0], h: [-.4, 0, 0], ar: [2.9, 0, .15], er: .25, al: [2.9, 0, -.15], el: .25 }), rip: P({ hy: -.12, t: [.25, 0, 0], h: [-.5, 0, 0], ar: [2, 0, 1.2], er: .2, al: [2, 0, -1.2], el: .2 }), ham: P({ hy: -.48, t: [-.95, 0, 0], h: [.3, 0, 0], ar: [1.35, 0, -.2], er: .1, al: [1.35, 0, .2], el: .1 }) });
V0.air = P({ hy: 0, t: [.5, 0, 0], h: [.7, 0, 0], ar: [.5, 0, 1.3], er: .6, al: [.5, 0, -1.3], el: .6, ll: [.5, -.25], kl: -.9, lr: [.2, .25], kr: -.6 });
const thud = (x, n = 16, s = .5) => { const p = x.V.rig.wpos('head').lerp(x.V.chest(), .5); AU.play('punch', p); bleed(p, n, x.f, 4); burst(p, 10, SPARK, { sp: 5, size: .06 }); shake(s); G.hs = .05; x.V.rig.cur[3] += .5; x.V.rig.cur[4] += rnd(-.6, .6); x.V.rig.cur[7] += rnd(-1, 1); };
Object.assign(EXE, {
  paliza: { n: 'Paliza', d: 2.75, dist: 1.25, stand: 1, nogun: 1, w: [.1, .5], shots: [[0, 1.1, 3, 1.3, 1.3, 54], [.62, .5, 2.3, 1.6, 1.4, 48], [1.12, 1.5, 3.5, .5, 1.4, 58]], a: [[0, 'ready'], [.18, 'pw0'], [.3, 'pw0'], [.4, 'pr'], [.55, 'pr'], [.68, 'pl'], [.82, 'pl'], [.94, 'pr'], [1.05, 'pr'], [1.25, 'uw'], [1.55, 'uw'], [1.66, 'uu'], [2.25, 'uu'], [2.75, 'ready']], v: [[0, 'stg'], [1.6, 'stg'], [1.72, 'air'], [2.2, 'back']], y: t => t > 1.63 ? Math.sin(clamp((t - 1.63) / .7, 0, 1) * Math.PI) * 1.1 : 0, ev: [[.38, x => thud(x)], [.66, x => thud(x)], [.92, x => thud(x, 24, .7)], [1.3, () => AU.play('whoosh')], [1.64, x => { thud(x, 40, 1); popHead(x.V, x.f, 50); G.hs = .14; UI.blood(); }]] },
  partir: { n: 'Partido en dos', d: 2.6, dist: 1, stand: 1, nogun: 1, w: [.1, .7], shots: [[0, .9, 2.8, 1.2, 1.2, 54], [.75, .55, 3.3, .45, 2.1, 60], [1.62, 1.3, 3.8, .8, 1.8, 60]], a: [[0, 'ready'], [.25, 'gr'], [.5, 'gr'], [.85, 'ov'], [1.45, 'ov'], [1.6, 'rip'], [2.1, 'rip'], [2.6, 'ready']], v: [[0, 'stg'], [.45, 'held'], [.85, 'air'], [1.5, 'air'], [1.7, 'flail'], [2.3, 'flat']], y: t => t < .5 ? 0 : t < 1.62 ? smooth((t - .5) / .4) * 1.55 : Math.max(0, 1.55 - (t - 1.62) * 5), jit: [.95, 1.5], ev: [[.28, x => { AU.play('cover'); AU.play('growl', x.V.pos); shake(.3); }], [1, x => AU.play('screech', x.V.pos)], [1.55, x => { split(x.V, x.f); G.slo = .6; }]] },
  martillo: { n: 'Martillo', d: 1.95, dist: 1.2, nogun: 1, stand: 1, shots: [[0, 1, 3, .7, 1.3, 58], [.6, .6, 3.2, 1.9, .8, 56]], a: [[0, 'ready'], [.3, 'ov'], [.62, 'ov'], [.74, 'ham'], [1.35, 'ham'], [1.95, 'ready']], v: [[0, 'stg'], [.7, 'stg'], [.78, 'flat']], ev: [[.55, () => AU.play('whoosh')], [.73, x => { thud(x, 50, 1.2); AU.play('boom', x.V.pos); popHead(x.V, x.f, 40); decal(v3(x.V.pos.x, 0, x.V.pos.z), UP, 1.3, [.1, .08, .07]); burst(v3(x.V.pos.x, .2, x.V.pos.z), 40, DUST, { sp: 7, up: 2, size: .16 }); UI.blood(); G.hs = .13; }]] },
  aplaste: { n: 'Aplastado', d: 1.75, dist: 1.1, nogun: 1, a: [[0, 'ready'], [.3, 'ov'], [.6, 'ov'], [.72, 'ham'], [1.2, 'ham'], [1.75, 'ready']], v: [[0, 'down'], [.45, 'look'], [.68, 'look'], [.75, 'flat']], ev: [[.05, x => AU.play('growl', x.V.pos)], [.7, x => { AU.play('boom', x.V.pos); popHead(x.V, x.f, 45); burst(v3(x.V.pos.x, .2, x.V.pos.z), 30, DUST, { sp: 6, up: 2, size: .15 }); UI.blood(); }]] }
});
let fxI = 0; const FXS = ['paliza', 'partir', 'martillo', 'cabezazo'], FXD = ['aplaste', 'arm', 'stomp'];
function fistExec(p, a) { if (a.st == 'down') return FXD[fxI++ % 3]; if (a.K.heavy) return pick(['paliza', 'cabezazo']); if (a.kind == 'rata') return 'martillo'; return FXS[fxI++ % 4]; }

/* ---------- El cristal ---------- */
function mkCrystal(q) { const C = [1.35, .3, 1.05], D = [.9, .16, .8], b = new GB(); b.tb(0, .55, 0, .62, .52, .05, .05, .85, 'glow', C).tb(0, .04, 0, .06, .06, .62, .52, .52, 'glow', D).tb(0, .3, 0, .3, .66, .26, .5, .55, 'glow', C.map(v => v * 1.15)); const g = new THREE.Group(), m = new THREE.Mesh(b.build(), GIBM), r = new THREE.Mesh(new GB().tb(0, .02, 0, .9, .9, .7, .7, .04, 'glow', D).tb(0, .05, 0, .1, .1, .05, .05, 16, 'glow', C.map(v => v * .6)).build(), GIBM); g.add(m, r); W.g.add(g); g.position.copy(q); return { g, m, r, p: q.clone(), by: null, light: addLight(q.x, 1.6, q.z, 9, [2, .5, 1.6]), t: 0, cd: 0 }; }
function crTake(a) { const f = G.run.f, c = f.cr; c.by = a; c.r.visible = false; AU.play('perfect', c.p); burst(c.p.clone().setY(1.2), 40, [[1.3, .35, 1.1], [1, .8, 1]], { sp: 6, size: .1, up: 2 }); const fst = f.door == null; if (fst) { f.door = 11; f.ringOn = 0; AU.play('bellfar'); }
  if (a == PL) { UI.toast('Tienes el cristal'); shake(.4); for (const o of G.agents) if (o.sol && o.mean && !o.fr) o.mad = 1; if (!f.mem) { f.mem = 1; memoria(G.run.floor); } else bark('MAZO', '¡Lo tienes! A la puerta norte.'); } else { a.mad = 1; UI.toast('Te lo han quitado'); feed(`${a.name} tiene el cristal`, 'm'); if (a.D.say?.take) bark(a.name.toUpperCase(), a.D.say.take); bark('ROA', `${a.name} lleva el cristal. A puñetazos lo suelta.`); } }
function crDrop(d) { const c = G.run.f.cr, a = c.by; if (!a) return; c.by = null; c.cd = .9; c.p = v3(a.pos.x + (d ? d.x * 2.2 : 0), 0, a.pos.z + (d ? d.z * 2.2 : 0)); W.push(c.p, .7); c.r.visible = true; AU.play('jam', c.p); feed(a == PL ? 'Has soltado el cristal' : `${a.name} suelta el cristal`, a == PL ? 'm' : 'f'); }
const RUSH = [60, 38, 24, 14], EXIT = v3(0, 0, -39.5);
const rival = a => a.sol && a.mean && !a.fr;
function crUpd(dt, live) {
  const f = G.run.f, c = f.cr; if (!c) return; c.t += dt; c.cd -= dt; f.tm = (f.tm || 0) + dt; c.m.rotation.y += dt * 2.2; if (c.by && (!c.by.alive || ['down', 'thrown', 'victim', 'rag'].includes(c.by.st) || c.by.gone)) crDrop(); if (c.by) c.p.set(c.by.pos.x, 0, c.by.pos.z);
  c.g.position.set(c.p.x, c.by ? 2.2 * c.by.sc + c.by.y : 0, c.p.z); c.m.scale.setScalar(c.by ? .4 : 1); c.m.position.y = Math.sin(c.t * 2.4) * .12 + (c.by ? 0 : .25); c.light.p.set(c.p.x, 1.8, c.p.z);
  if (!c.by && c.cd <= 0) for (const a of G.agents) if (a.up && dist2(a.pos, c.p) < 1.6 && (a == PL && live && PL.st != 'down' || rival(a) && f.tm > RUSH[OPT.dif])) { crTake(a); break; }
  if (f.door > 0) { f.door -= dt; if (f.door <= 0) { for (const d of W.doors) if (d.m.position.z < 0) { d.open = 1; d.c.dead = 1; } W.regrid(); AU.play('door'); if (live) UI.toast('Puerta abierta'); } }
  if (live) { if (c.by == PL) { G.goal = EXIT; G.goalL = f.door > 0 ? 'Abre en ' + Math.ceil(f.door) : 'Salida'; UI.obj(f.door > 0 ? `La puerta se abre en ${Math.ceil(f.door)}: aguanta` : 'Saca el cristal por la puerta norte'); } else { G.goal = c.p; G.goalL = c.by ? c.by.name : 'Cristal'; UI.obj(c.by ? `Quítale el cristal a ${c.by.name}` : `Cristal ${G.run.floor + 1} de ${MAXF}: cógelo`); } }
  if (c.by && f.door <= 0 && c.by.pos.z < -38.2) { if (c.by == PL) { if (live) { AU.play('perfect'); raidDoor(); } } else if (live) raidEnd(false, c.by); else c.by = null; }
}
/* rivales: buscan el cristal, lo llevan a la salida y persiguen a quien lo tenga */
function crSol(a, T, dt) {
  const f = G.run.f, c = f.cr; if (!c || a.st == 'punch') return null; const near = T && dist2(T.pos, a.pos) < (c.by == a ? 2.2 : 6.5);
  if (c.by == a) { if (near && a.cd2 <= 0) return null; const w = f.door > 0; return walkTo(a, w ? v3(0, 0, -31) : EXIT, w ? 3.6 : 4.1, dt, w ? 2 : .4); }
  if (near) return null; if (c.by) { if (c.by != PL && !rival(c.by) || c.by == PL && !rival(a) || c.by.sol && !a.fr && !rival(a)) return null; if (c.by == PL) a.mad = 1; else a.foe = c.by; return dist2(c.p, a.pos) > (a.brawl ? 3 : 13) ? walkTo(a, c.p, 5.6, dt, 1.5) : null; }
  if (rival(a) && f.tm > RUSH[OPT.dif]) return walkTo(a, c.p, 4.7, dt, .6); return null;
}
