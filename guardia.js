'use strict';
/* OSARIO — Los que no se dejan pegar. Cada enemigo nace con su maña: unos ponen los brazos, otros se apartan, muchos ni lo intentan. Aprenden si repites, se cansan, y todo tiene respuesta:
   la patada y el golpe cargado abren la guardia, y quien esquiva se queda vendido un momento. */
/* tipo: [cubrirse, apartarse] */
const MANA = { nesp: [.12, .06], ngat: [0, .34], narq: [.24, .1], nenf: [.16, .14], nsac: [.04, .24], nmae: [.32, .04], ncon: [.34, .02], ncol: [.06, .26], nesc: [.14, .12], nent: [.24, 0], nlla: [.05, .05], mcar: [.3, .22], maro: [0, .2], msac: [0, .36], mara: [0, .32], mnad: [.12, .08], mhue: [.28, .08], mgri: [.06, .24], mque: [.05, .08], maho: [.1, .12], nvm: [.34, .1], nvj: [.34, .08], nvr: [.24, .12], nvv: [.1, .28] };
Object.assign(NP_, {
  tapa: P({ hy: -.12, t: [-.28, .1, 0], h: [.22, 0, 0], ar: [2.05, 0, -.55], er: 1.9, al: [2, 0, .5], el: 2, ll: [.45, -.15], kl: -.6, lr: [-.3, .16], kr: -.4 }),
  tapa1: P({ hy: -.22, t: [.12, .15, .05], h: [.05, .2, 0], ar: [2.3, 0, -.7], er: 2.1, al: [2.2, 0, .65], el: 2.15, ll: [.6, -.18], kl: -.8, lr: [-.45, .2], kr: -.5 }),
  hurta: P({ hy: -.22, t: [.22, .35, .25], h: [-.15, -.3, 0], ar: [.5, 0, .7], er: .7, al: [.7, 0, -.8], el: .6, ll: [.75, -.25], kl: -1.1, lr: [-.35, .3], kr: -.7 })
});
const mana = e => e.mn ||= (() => { const [b, q] = MANA[e.kind] || [0, 0], r = () => rnd() < .3 ? 0 : rnd(.5, 1.7); return { b: b * 1.5 * r(), q: q * 1.35 * r(), apr: 0, cd: 0, n: 0, sw: -1 }; })();
const defP = e => viva(e) && (e.st == 'caza' || e.st == 'tamb' && e.t > .2) && !e.arr && !e.inm && !e.rd && e.ciega == null && !e.K.jefe && MANA[e.kind] && !(e.es < e.em * .2);
const GOLP = p => ['golpe', 'golpazo'].includes(p.st) && !p.did; let SWN = 0, SWT = 0;
function piensaD(e, dt) { const p = N.p, M = mana(e), T = U.uTime.value; if (M.cd > T || M.sw == SWN || !GOLP(p)) return; const D = dist2(e.pos, p.pos); if (D > 3.1 || Math.abs(angDiff(p.yaw, yawTo(p.pos, e.pos))) > 1.1 || Math.abs(angDiff(e.yaw, yawTo(e.pos, p.pos))) > 1.1) return; M.sw = SWN; const k = [.45, 1, 1.25, 1.5][OPT.dif] * (e.hp < e.max * .35 ? .5 : 1), g = p.cg > .5; let b = (M.b + (M.b ? M.apr : 0)) * k, q = (M.q + (M.q ? M.apr : 0)) * k; if (g) { b *= .4; q *= 1.5; } const r = rnd();
  if (r < Math.min(.7, q)) { /* se aparta: hacia un lado libre o hacia atrás */ const y = yawTo(e.pos, p.pos), s = rnd() < .5 ? 1 : -1; for (const a of [s * 1.5, -s * 1.5, Math.PI + s * .4]) { const f = dirOf(y + a); if (W.blocked(e.pos.x + f.x * 1.5, e.pos.z + f.z * 1.5) || W.ray(e.chest(), f, 1.8).t < 1.5) continue; M.f = f; M.s = a > 0 ? 1 : -1; M.cd = T + rnd(2.2, 5); M.apr = 0; e.set('hurta'); NS.play('esquiva'); NS.play('silba', e.pos); if (dist2(e.pos, camera.position) < 14) burst(v3(e.pos.x, .08, e.pos.z), 6, DUST, { sp: 1.6, size: .07 }); return; } }
  else if (r < Math.min(.8, q + b)) { M.dur = rnd(.55, 1.25); M.gol = 0; e.set('tapa'); } }
function defUpd(e, dt) { const p = N.p, M = mana(e), T = U.uTime.value, D = dist2(e.pos, p.pos); e.base(dt); if (e.gone) return; let ps;
  if (e.st == 'hurta') { const u = e.t / .34; if (u < 1) e.go(M.f.x * 6.4 * (1 - u * .6), M.f.z * 6.4 * (1 - u * .6), 1, dt); else e.go(0, 0, 0, dt); e.turn(yawTo(e.pos, p.pos), dt, 6); ps = NP_.hurta; if (e.t > .8) { e.set('caza'); /* unos contestan, otros se quedan mirando */ e.cool = rnd() < .5 ? .05 : rnd(.4, 1.1); return; } }
  else { e.turn(yawTo(e.pos, p.pos), dt, 7); const f = dirOf(e.yaw); M.kb = Math.max(0, (M.kb || 0) - dt * 9); e.go(-f.x * (M.kb + .25), -f.z * (M.kb + .25), M.kb > .3 ? 1 : 0, dt); ps = NP_[M.kb > 1 ? 'tapa1' : 'tapa']; if (e.t > M.dur || D > 4.2) { M.cd = T + rnd(1.4, 3.6); e.set('caza'); e.cool = M.gol && rnd() < .55 ? .02 : rnd(.25, .8); return; } }
  if (e.st == 'tapa' && GOLP(p)) e.t = Math.min(e.t, M.dur - .3); const [a, b] = e.local(); e.rig.to(e.loco ? e.loco(ps, a, b, dt, .5) : ps, e.st == 'hurta' ? 17 : 20, dt); e.sync(); }
{ const u0 = eneUpd; let st = ''; eneUpd = (e, dt) => { const p = N.p; if (N.md == 'juego' && p && viva(e)) { if (T_ != U.uTime.value) { T_ = U.uTime.value; const g = GOLP(p); if (g && !SWT) SWN++; SWT = g; } if (defP(e)) piensaD(e, dt); if (e.st == 'tapa' || e.st == 'hurta') return defUpd(e, dt); } else if (e.st == 'tapa' || e.st == 'hurta') { if (viva(e) && N.md != 'juego') return; } u0(e, dt); }; }
let T_ = -1;
function abreG(e, d) { const M = mana(e); M.cd = U.uTime.value + 6; M.b *= .6; e.st = 'caza'; NS.play('crac', e.pos); NS.play('metal', e.pos); esI(e); rompe(e, 2); }
{ const h0 = herir; herir = (e, dm, t, d, o) => { const p = N.p, L = e.st; if (!viva(e) || L != 'tapa' && L != 'hurta') { if (viva(e) && MANA[e.kind] && t != 't' && N.gol) { const M = mana(e); M.apr = Math.min(.3, M.apr + .05); } return h0(e, dm, t, d, o); }
  const M = mana(e), T = U.uTime.value;
  if (L == 'hurta') { if (e.t < .4 && t != 't') { NS.play('silba', e.pos); return; } e.st = 'caza'; return h0(e, dm * 1.25, t, d, o); }
  const fr = Math.abs(angDiff(e.yaw, yawTo(e.pos, p.pos))) < 1.2; if (t == 't' || !fr) { e.st = 'caza'; return h0(e, dm, t, d, o); }
  if ((N.lz?.cg || 0) > .6 || N.con_ > T || N.S.arma == 'mazo' && M.gol) { abreG(e, d); return h0(e, dm * .6, t, d, o); }
  /* parado: duele un poco, cansa a los dos y te frena el arma */ M.gol++; M.kb = 3.4; M.dur = Math.max(M.dur, e.t + .45); const f = dirOf(yawTo(e.pos, p.pos)), q = e.chest().addScaledVector(f, .34); q.y += .15; const ar = e.kind[0] == 'n' && !['ngat', 'nsac'].includes(e.kind); NS.play(ar ? 'metal' : 'golpe', e.pos); if (!ar) sangra(q, 6, f, 2); burst(q, 14, ar ? SPARK : DUST, { sp: 4, size: .04 }); G.hs = .06; shake(.28); vib(30); e.hp = Math.max(1, e.hp - dm * .1); esI(e); e.es -= dm * .22; e.esT = 2; p.ag = Math.max(0, p.ag - 7); p.agt = 0; p.kn?.copy?.(f).multiplyScalar(1.4);
  if (!N.S.vis.includes('tapa')) { N.S.vis.push('tapa'); tip('Se ha cubierto. Una patada le abre la guardia.'); }
  if (e.es <= 0 || M.gol > 3) abreG(e, d); }; }
{ const p0 = patea; patea = (p, k = 1) => { const L = N.ene.filter(e => viva(e) && e.st == 'tapa' && dist2(e.pos, p.pos) < 2.3 + patR() * .5 && Math.abs(angDiff(p.yaw, yawTo(p.pos, e.pos))) < 1); for (const e of L) e.st = 'caza'; const r = p0(p, k); for (const e of L) if (viva(e) && !e.arr) abreG(e); return r; }; }
