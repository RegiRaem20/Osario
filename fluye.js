'use strict';
/* OSARIO — Todo fluye: las ejecuciones pasan en el mundo, no aparte. Nadie espera su turno, un golpe te las corta, el cuerpo que
   sujetas te tapa, lo que está en medio estorba, y el colgante se cobra su parte. */
const FLU = { prisa: 1.32, nadie: ['falsa', 'cola', 'victima', 'npc', 'colg'] };
const rodeo = (p, r = 6.5) => N.ene.some(e => e != p.ob && viva(e) && !e.ocu && !e.rd && !(e.viv && !e.trai) && !FLU.nadie.includes(e.st) && dist2(e.pos, p.pos) < r);

/* ---------- Robo de vida ---------- */
NIV.push(['ro', 'Robo de vida', () => roboV()]); NIVT.ro = 'lo que el colgante te da en cada ejecución, y una pizca con cada golpe';
function roboV() { return 6 + 3 * nv('ro'); }
function chupa(e, n) { const p = N.p; if (!viva(p) || n <= 0) return 0; const h = p.hp; p.hp = Math.min(p.max, p.hp + n); N.rob = { t: 0, a: e.chest(), n: Math.min(1, .35 + n / 40) }; NS.play('ficha', p.pos, .35); return p.hp - h; }
function roboUpd(dt) { const r = N.rob, p = N.p; if (!r) return; r.t += dt; if (r.t > .75) { N.rob = null; return; } const b = p.chest(), k = r.t / .75; for (let i = 0; i < (MOV ? 2 : 4) * r.n + 1; i++) { const u = clamp(k + rnd(-.16, .16), 0, 1), s = Math.sin(u * Math.PI) * .28, w = u * 9 + i * 2; part(lerp(r.a.x, b.x, u) + Math.cos(w) * s, lerp(r.a.y, b.y + .12, u) + Math.sin(w) * s * .7, lerp(r.a.z, b.z, u) + Math.sin(w) * s, 0, 0, 0, [1.25, .1, .1], .04, .16, 0); } if (k > .6) for (let i = 0; i < 2; i++) part(b.x + rnd(-.05, .05), b.y + .12, b.z + rnd(-.05, .05), 0, .15, 0, [1.5, .5, .3], .035, .2, 0); }
{ const p0 = pintaB, r0 = raidAct; pintaB = () => { N.S.niv.ro ||= 0; p0(); };
  raidAct = a => { const S = N.S; if (a != 'nsro' || N.md != 'banco') return r0(a); if (!nivelA()) return true; const c = coste('ro'), p = N.p; if (S.turnos < c) return true; S.turnos -= c; S.niv.ro = nv('ro') + 1; NS.play('sube'); for (let i = 0; i < 26; i++) part(p.pos.x + rnd(-.5, .5), rnd(0, .4), p.pos.z + rnd(-.5, .5), 0, rnd(.4, 1.2), 0, [1.2, .3, .26], .035, .9, -.2); guardaB(); pintaB(); return true; };
  const h0 = herir; herir = (e, dm, t, d, o) => { const h = e.hp, v = viva(e); h0(e, dm, t, d, o); const n = nv('ro'), p = N.p; if (n && v && AGU.ctx == 'arma' && t != 't' && p?.st != 'remate' && !e.viv && e.hp < h) p.hp = Math.min(p.max, p.hp + Math.min(h - Math.max(0, e.hp), 60) * .012 * n); }; }

/* ---------- Soltarla a medias ---------- */
/* lo que ya le has hecho se queda hecho: si le faltan piernas se arrastra; si no, cae y tarda en levantarse */
function sueltaV(p, d) { const e = p.ob, X = p.rm, n = p.hi || 0; p.exa = 0; p.y = 0; p.lun = 0; p.hin = 0; N.cadB = 0; const nm = p.noM; p.noM = 0; sinManos(p.rig); if (!e || e.gone) return; if (e.rig) sinManos(e.rig); if (!viva(e) || e.st != 'victima') return; e.sube = 0; e.fte = 0; e.ojs = 0; e.pw = null; e.y = 0; e.suel = null; d ||= dirOf(p.yaw);
  if (e.cor.head || e.cor.torso) { mata(e, d, 'x'); return; } if (n > 0) { sangraCara(e, .3, 6); e.hp = Math.max(1, Math.min(e.hp, nm ? e.hp : e.max * .45) - (nm ? 0 : e.max * .1 * n)); } esI(e); e.es = nm ? e.em * .6 : Math.min(e.es, e.em * .15); e.esT = 1.4; e.cool = Math.max(e.cool || 0, 1.3);
  if (!e.K.flo && !e.K.gat && (e.cor.lL || e.cor.lR)) { e.arr = 1; e.set('caza'); return; } e.set('caza'); if (!derriba(e, v3(d.x * 1.6, .5, d.z * 1.6), 1.7)) { e.set('tamb'); e.kn?.set(d.x * 2, 0, d.z * 2); } }
{ const r0 = remata; remata = e => { r0(e); const p = N.p; if (p.st != 'remate') return; p.inv = .2; p.exa = 1; p.exv = 0; p.ex0 = p.pos.clone(); N.len = 0; if (!W.walk(p.pos, p.r0) && dist2(p.pos, p.r0) > .3) { p.r0 = p.pos.clone(); p.rB = p.r0.clone(); } }; }

/* ---------- Tu cuerpo y el suyo ocupan sitio ---------- */
const fA = v3();
function abreHueco(p, e, dt) { for (const [a, R] of [[p, .36], [viva(e) && !e.gone ? e : null, .36 * (e?.sc || 1)]]) { if (!a) continue; for (const o of N.ene) { if (o == e || o == a || !viva(o) || o.ocu || o.rd || o.st == 'victima' || o.st == 'falsa' || o.K.cri) continue; const x = o.pos.x - a.pos.x, z = o.pos.z - a.pos.z, d = Math.hypot(x, z) || .001, m = R + .36 * o.sc; if (d >= m) continue; const f = (m - d) * Math.min(1, dt * 14), g = grande(o) || o.K.jefe ? .2 : .8; o.pos.x += x / d * f * g; o.pos.z += z / d * f * g; W.push(o.pos, .34 * o.sc); if (g < .5) { p.r0.x -= x / d * f * .8; p.r0.z -= z / d * f * .8; } } } }
/* si lo zarandeas contra otro, el otro se entera */
function barreV(p, e, dt) { const v = e.vS ||= v3().copy(e.pos), s = Math.hypot(e.pos.x - v.x, e.pos.z - v.z) / Math.max(dt, .001), dx = e.pos.x - v.x, dz = e.pos.z - v.z; v.copy(e.pos); if (s < 3 || s > 30 || p.t < .25) return; for (const o of N.ene) { if (o == e || !viva(o) || o.ocu || o.rd || o.viv || FLU.nadie.includes(o.st) || dist2(o.pos, e.pos) > .55 + .35 * o.sc || (o.bV || 0) > U.uTime.value) continue; o.bV = U.uTime.value + .6; const L = Math.hypot(dx, dz) || 1, d = v3(dx / L, 0, dz / L); NS.play('golpe', o.pos); reacc(o, 'torso', d, 1.5); o.hp -= 9; golpeo(e, 10, null, .3); if (o.hp <= 0) mata(o, d, 'z'); else if (!derriba(o, v3(d.x * 3, 1, d.z * 3), 1.2)) { o.set('tamb'); o.kn?.copy(d).multiplyScalar(3); } } }

/* ---------- En marcha ---------- */
{ const u0 = rematUpd; rematUpd = (p, dt) => { const e = p.ob, X = p.rm, v = p.inv, vi = viva(e), ro = rodeo(p), a = p.pos.x, b = p.pos.z; e.vS = p.t < .1 ? null : e.vS;
    /* con otros encima te das prisa */ const k = ro ? FLU.prisa : 1; p.t += dt * (k - 1);
    /* esquivar la deja a medias: también es una salida */ if (N.in.p.esq && p.ag > 0 && (vi || p.t > (X.ult ?? 0))) { sueltaV(p); p.set('libre'); (N.in.q ||= {}).esq = 1; p.sync(); return; }
    if (vi) { abreHueco(p, e, dt); }
    u0(p, dt * k); N.len = 0; G.hs = Math.min(G.hs, .06);
    /* no se cruza una pared por colocarse */ if (Math.hypot(p.pos.x - a, p.pos.z - b) > .001) { fA.set(a, 0, b); if (!W.walk(fA, p.pos) && W.blocked(p.pos.x, p.pos.z)) { p.pos.x = a; p.pos.z = b; p.r0.copy(p.pos); } }
    if (vi && viva(e)) barreV(p, e, dt); if (p.st == 'remate') p.inv = Math.min(p.inv, v);
    if (vi && !viva(e)) { const n = 1 + .3 * (X.ex || 0) + (grande(e) ? .6 : 0) + (e.K.jefe || e.K.elit ? 1.5 : 0); chupa(e, roboV() * n); if (ro && !p.exv) X.T = Math.min(X.T, Math.max(p.t + .28, 0)); p.exv = 1; }
    if (p.st != 'remate') p.exa = 0; }; }
/* lo que te saca de ella: un golpe, un agarrón, morirte */
{ const j0 = jugUpd; jugUpd = (p, dt) => { if (p.exa && p.st != 'remate') sueltaV(p); j0(p, dt); if (p.exa && p.st != 'remate') sueltaV(p); roboUpd(dt); };
  const d0 = danoJ; danoJ = (dm, e, kb = 3) => { const p = N.p; if (p.st != 'remate' || !viva(p) || p.inv > 0) return d0(dm, e, kb); const v = p.ob;
    /* lo tienes agarrado y está en medio: se lo lleva él */ if (e?.pos && e != v && viva(v) && !v.gone && kb) { const D = dist2(e.pos, p.pos), d = dist2(v.pos, p.pos), a = Math.abs(angDiff(yawTo(p.pos, e.pos), yawTo(p.pos, v.pos))); if (D > d * .75 && a < .62) { p.inv = .25; const f = dirOf(yawTo(e.pos, v.pos)); reacc(v, 'torso', f, 1.5); reacc(p, 'torso', f, .5); corte_(v, f, 24); NS.play('carne', v.pos); shake(.4); vib(30); v.hp -= dm * (v.K.jefe ? .5 : 1.2); if (v.hp <= 0) { p.rm.T = Math.min(p.rm.T, p.t + .3); mata(v, f, 'z'); } return; } }
    const h = p.hp; d0(dm, e, kb); if (p.hp < h && p.st != 'remate' && p.exa) { const f = e?.pos ? dirOf(yawTo(e.pos, p.pos)) : null; sueltaV(p, f); NS.play('golpe', p.pos); shake(.5); } }; }

/* ---------- Aguante prestado: un grito o una mirada te lo quitan un momento, y vuelve ---------- */
{ const u0 = eneUpd, d0 = danoJ, j0 = jugUpd; let dn = 0; danoJ = (dm, e, kb) => { dn++; d0(dm, e, kb); };
  eneUpd = (e, dt) => { const p = N.p, a = p?.ag, n = dn; u0(e, dt); if (!p || n != dn || !(p.ag < a - .01) || p.st == 'bloqueo') return; const q = a - p.ag; p.pres = Math.min(agM(), (p.pres || 0) + q); p.preT = Math.max(p.preT || 0, 1.3); };
  jugUpd = (p, dt) => { j0(p, dt); if (!(p.pres > 0) || !viva(p)) return; if ((p.preT = (p.preT || 0) - dt) > 0) return; const q = Math.min(p.pres, 48 * dt); p.pres -= q; p.ag = Math.min(agM(), p.ag + q); if (p.can_ && p.ag > 25) p.can_ = 0; }; }
/* el que sonríe: un tirón seco, no un desagüe */
function sonrie(e, dt) { const p = N.p; if (N.sonB > 0) { N.sonB -= dt; p.ag = Math.max(Math.min(p.ag, 18), p.ag - agM() * 1.25 * dt); } else if (N.mirS > 1.4 && !((N.sonC = (N.sonC || 0) - dt) > 0)) { N.sonC = 9; N.sonB = .5; NS.play('grito', e.pos); shake(.5); vib([120, 40, 120]); } }

/* ---------- Cuerpos: lo que vuela da ---------- */
{ const p0 = pesoUpd; pesoUpd = dt => { p0(dt); for (const e of PES.D) { const r = e.rd; if (!r || r.pin || r.zz || e.st != 'dead' || e.t > 1.4) continue; const s = ragSpeed(e); if (s < 3) continue; const L = e.gV ||= []; for (const q of PES.V) { if (q == e || q.rd || !viva(q) || L.includes(q) || q == e.mT) continue; const me = q == N.p; if (me && (q.inv > 0 || q.st == 'remate')) continue; if (Math.abs(e.pos.x - q.pos.x) > 1.6 || Math.abs(e.pos.z - q.pos.z) > 1.6) continue; let to = -1; for (const i of TRON) { const k = i * 3, x = q.pos.x - r.p[k], z = q.pos.z - r.p[k + 2]; if (r.p[k + 1] < 1.8 * q.sc && Math.hypot(x, z) < r.rad[i] + .27 * q.sc && r.v[k] * x + r.v[k + 2] * z > 0) { to = i; break; } } if (to < 0) continue; L.push(q); const k = to * 3, d = v3(r.v[k], 0, r.v[k + 2]).normalize(); NS.play('golpe', q.pos); reacc(q, 'torso', d, Math.min(1.8, s * .28)); const f = grande(q) || q.K.jefe ? .25 : .55; for (let i = 0; i < RN; i++) { r.v[i * 3] *= f; r.v[i * 3 + 2] *= f; }
      if (me) { if (s > 5 && ['libre', 'golpe'].includes(q.st)) { q.set('herido'); q.kn = d.multiplyScalar(3); } } else if (!q.viv && !grande(q) && !q.K.jefe && !FLU.nadie.includes(q.st)) { if (s < 4.6 || !derriba(q, v3(d.x * s * .5, .8, d.z * s * .5), 1.2)) { q.set('tamb'); q.kn?.copy(d).multiplyScalar(Math.min(4, s * .6)); } } } } }; }

/* ---------- En el móvil, los que están lejos esperan su turno enteros ----------
   movil.js ya espaciaba lo que piensan, pero las capas de encima corrían para los 300 en cada imagen. */
if (MOV) { const u0 = eneUpd; let k = 0; eneUpd = (e, dt) => { const p = N.p, r = e.rd; if (!p || N.md != 'juego' || e.K?.jefe || e.K?.elit || e.gone || p.gr == e || p.ob == e || r && !r.zz) return u0(e, dt); const dx = e.pos.x - p.pos.x, dz = e.pos.z - p.pos.z, F = Math.max(30, NU.uNF.value.y + 7); if (dx * dx + dz * dz < F * F) { const a = e.dtB || 0; e.dtB = 0; return u0(e, Math.min(.1, dt + a)); } e.dtB = (e.dtB || 0) + dt; e.tuB ??= k++ % 6; if (e.dtB > .17 + e.tuB * .01) { const a = Math.min(.25, e.dtB); e.dtB = 0; e.tur = 1; /* que movil.js no lo haga esperar otra vez */ try { u0(e, a); } finally { e.tur = 0; } } }; }
