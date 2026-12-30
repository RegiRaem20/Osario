'use strict';
/* OSARIO — Aguante. Todo cansa a los dos: pegar, cubrirse, apartarse y encajar. Las armas quitan vida; la patada quita el aire.
   Nadie cae al suelo ni queda vendido mientras le quede aliento. Sin él, retrocede, jadea y no puede cubrirse: ahí una patada lo tumba. */
Object.assign(NP_, {
  jadea: P({ hy: -.16, t: [-.62, .1, .05], h: [.1, .1, .12], ar: [.35, 0, .12], er: .5, al: [.75, 0, -.05], el: .95, ll: [.4, -.16], kl: -.65, lr: [-.15, .18], kr: -.45 })
});
const AGU = { ctx: '' }, conCtx = (c, f) => { const a = AGU.ctx; AGU.ctx = c; try { return f(); } finally { AGU.ctx = a; } };
/* sin aire: no está vencido, pero no puede defenderse */
function agota(e) {
  if (!viva(e)) return; esI(e); e.es = 0; e.esT = Math.max(e.esT || 0, .9); if (e.agot) return; e.agot = 1; e.agT = 0; if (e.st == 'tapa' || e.st == 'hurta') e.st = 'caza'; NS.play(e.K.gat ? 'chilla' : 'gime', e.pos, .7);
  if (e.kind == 'emud' && e.mu) e.mu.hu = Math.max(e.mu.hu || 0, 1.5);
  if (!N.S.vis.includes('agot')) { N.S.vis.push('agot'); tip('Se ha quedado sin aire. Una patada ahora lo tira al suelo.'); }
}
const retro = (e, k = 5) => { if (['roto', 'rod', 'tirado', 'victima'].includes(e.st) || e.arr || e.inm) return; e.set('tamb'); e.kn?.copy(dirOf(yawTo(N.p.pos, e.pos))).multiplyScalar(grande(e) ? k * .3 : k); };
{ const r0 = rompe, d0 = derriba;
  rompe = (e, T) => { const c = AGU.ctx; if (!c || !viva(e) || e.st == 'roto') return r0(e, T); esI(e);
    if (c == 'arma') { if (e.esA != null && e.es <= 0) e.es = e.esA - (e.esA - e.es) * .5; if (e.es <= 0) agota(e); else e.es = Math.max(1, e.es - 8); return; }
    if (c == 'parr') { e.es = (e.esA ?? e.em) - e.em * (e.K.jefe ? .25 : e.K.elit ? .35 : .55); if (e.es > 0) { e.cool = Math.max(e.cool || 0, 1); return retro(e, 3.4); } return r0(e, T); }
    if (e.es > 0) return retro(e, 7.5); if (e.st == 'tirado') return; const f = dirOf(yawTo(N.p.pos, e.pos)); e.agot = 0; if (!d0(e, v3(f.x * 6.5, 2.2, f.z * 6.5), 2.5)) r0(e, T); };
  derriba = (e, v, T) => { const c = AGU.ctx; if (c && viva(e)) { esI(e); if (e.es > 0 || c == 'arma' && !(N.lz?.cg > .9)) return false; e.agot = 0; } return d0(e, v, T); }; }
/* un arma cansa poco a quien la recibe */
{ const h0 = herir; herir = (e, dm, t, d, o) => { if (AGU.ctx != 'arma' || !viva(e)) return h0(e, dm, t, d, o); esI(e); const a = e.esA = e.es; h0(e, dm, t, d, o); if (viva(e) && e.es > 0 && e.es < a) e.es = a - (a - e.es) * .5; e.esA = null; if (viva(e) && e.es <= 0 && !['roto', 'tirado', 'rod', 'victima'].includes(e.st)) agota(e); }; }
{ const b0 = bloquea; bloquea = (p, dm, e, kb) => { if (p.ag < 12) p.bt = 9; if (e?.rig) { esI(e); e.esA = e.es; } try { return conCtx('parr', () => b0(p, dm, e, kb)); } finally { if (e?.rig) e.esA = null; } }; }
{ const a0 = abreG; abreG = (e, d) => { if (!AGU.ctx) return a0(e, d); const M = mana(e); M.cd = U.uTime.value + 4.5; e.st = 'caza'; NS.play('crac', e.pos); NS.play('metal', e.pos); esI(e); burst(e.chest(), 14, SPARK, { sp: 4, size: .04 }); e.es -= AGU.ctx == 'pat' ? 8 * patM() : 14; if (e.es <= 0) return AGU.ctx == 'pat' ? rompe(e) : agota(e); retro(e, 7); }; }
{ const p0 = patea; patea = (p, k) => { const L = N.ene.filter(e => viva(e) && dist2(e.pos, p.pos) < 2.6 + patR() * .5 && (e.st == 'tapa' || e.agot)); const n = conCtx('pat', () => p0(p, k)); for (const e of L) if (e.agot && viva(e) && e.st != 'tirado' && e.st != 'roto') e.agT = 0; return n; }; }
{ const r0 = rompeP; rompeP = (...a) => conCtx('', () => r0(...a)); }

/* ---------- La patada: su propio botón ---------- */
nk.KeyF = 'pat';
{ const b = document.createElement('button'); b.className = 'nb'; b.dataset.k = 'pat'; b.style.cssText = '--c:#5d3b22;width:76px;height:76px;right:214px;bottom:98px'; b.innerHTML = '<b>Patada</b><small>rompe guardia</small>'; { const s = document.createElement('style'); s.textContent = '@media(orientation:portrait){.nb[data-k=pat]{right:150px!important;bottom:212px!important}}'; document.head.appendChild(s); } const u = document.querySelector('.nb[data-k=uso]'); u.parentNode.insertBefore(b, u); b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); NT.ult = performance.now(); if (enJ()) nq('pat'); });
  const n0 = nEntrada; let an = 0; nEntrada = dt => { n0(dt); const g = I.pad ? [...(navigator.getGamepads?.() || [])].find(p => p && p.connected && p.mapping == 'standard') : null, v = g?.buttons[5]?.value > .4; if (v) N.in.p.tiro = g.buttons[7]?.value > .4 ? N.in.p.tiro : 0; if (v && !an) N.in.p.pat = 1; an = v; }; }
function lanzaP(p) { const d = blancoV(2.4) ? null : puertaP(p, 1.75), b = d ? null : blanco(3 + patR()); gasta(N.S.hacha ? 15 : 13); p.did = 0; p.ty = d ? d.ca : b ? yawTo(p.pos, b.pos) : N.mv > .2 ? N.my : p.yaw; if (d) { PU.f = 1; PU.d = d; } else PU.f = 0; NT.man = 0; NT.atq = 0; p.set('patea'); NS.play('silba'); }
{ const j0 = jugUpd; jugUpd = (p, dt) => { const pr = N.in.p, T = U.uTime.value; if (pr.pat) { p.qp = T + .35; pr.pat = 0; }
  if (viva(p) && N.md == 'juego' && p.qp > T && (['libre', 'bloqueo'].includes(p.st) || p.st == 'golpe' && p.did && p.t > .3)) { p.qp = 0; if (p.ag > 0) lanzaP(p); else sinAliento(); }
  conCtx(p.st == 'remate' ? '' : 'arma', () => j0(p, dt)); }; }
/* ---------- Simón: también se queda sin aire ---------- */
{ const f0 = fuerza; fuerza = () => { const a = N.p?.ag ?? 99; return f0() * (a <= 0 ? .6 : a < 20 ? .8 : 1); };
  const d0 = danoJ; danoJ = (dm, e, kb) => { const p = N.p, h = p.hp; d0(dm, e, kb); if (viva(p) && p.hp < h) { p.ag = Math.max(0, p.ag - (h - p.hp) * .45); p.agt = Math.max(p.agt || 0, .7); } };
  let pel = 0, pt = 0; const a0 = aliento; aliento = (p, dt) => { const a = p.ag; a0(p, dt); if (!(p.ag > a)) return; if ((pt -= dt) <= 0) { pt = .4; pel = N.ene.some(e => viva(e) && !e.ocu && !['falsa', 'npc', 'cola', 'colg'].includes(e.st) && !(e.viv && e.st != 'caza') && dist2(e.pos, p.pos) < 9); } if (pel) p.ag = a + (p.ag - a) * (p.vz > 3.4 ? .3 : p.vz > .6 ? .5 : .68); }; }
/* ---------- Ellos ---------- */
{ const u0 = eneUpd, ATQ = ['atq', 'gol', 'salto', 'brinco', 'agarra', 'muGarra', 'muLanza', 'muSalta', 'muCoz']; eneUpd = (e, dt) => {
  if (!viva(e) || e.gone || e.es == null) return u0(e, dt); const T = U.uTime.value;
  if (e.agot) { e.agT += dt; if (e.es > e.em * .42 || e.agT > 6) { e.agot = 0; e.es = Math.max(e.es, e.em * .42); }
    else if (e.st == 'caza' && !e.K.jefe && !e.K.flo && !e.arr && !e.viv && N.md == 'juego' && viva(N.p)) { e.base(dt); if (e.gone) return; ve(e); const p = N.p, D = dist2(e.pos, p.pos), y = yawTo(e.pos, p.pos), f = dirOf(y), s = e.seed > 4.5 ? 1 : -1, m = D < 3.4 && !W.blocked(e.pos.x - f.x * .8, e.pos.z - f.z * .8); e.turn(y, dt, 4); e.go(m ? -f.x : -f.z * s, m ? -f.z : f.x * s, m ? 1.15 : .35, dt); e.esT = (e.esT || 0) - dt; if (e.esT <= 0) e.es += e.em * .16 * dt; e.cool = .4;
      mueve(e, NP_.jadea, 7, dt); e.rig.cur[3] += Math.sin(T * 7.5 + e.seed) * .012; if ((e.jaT = (e.jaT || 0) - dt) <= 0) { e.jaT = rnd(.75, 1.05); NS.play('jadeo', e.pos, .5); const h = e.rig.wpos('head'); for (let i = 0; i < 3; i++) part(h.x + f.x * .15, h.y, h.z + f.z * .15, f.x * .7 + rnd(-.1, .1), .15, f.z * .7 + rnd(-.1, .1), [.5, .5, .54], .07, .7, -.1); } return; } }
  const a = e.st; u0(e, dt); if (!viva(e) || a == e.st) return;
  if (ATQ.includes(e.st)) { e.es -= grande(e) ? 5 : 7; e.esT = Math.max(e.esT || 0, 1.1); if (e.es <= 0) agota(e); } else if (e.st == 'hurta') { e.es -= 11; e.esT = 1.2; } else if (e.st == 'caza' && ATQ.includes(a) && e.es < e.em * .35 && rnd() < .6) e.cool = Math.max(e.cool || 0, rnd(.8, 1.7)); }; }
{ const h0 = hud, b = document.querySelector('.nb[data-k=pat]'); hud = f => { h0(f); const p = N.p; if (N.md != 'juego' || !p || !N.S) return; if ((N.pqt = (N.pqt || 0) - 1) > 0) return; N.pqt = 5; const e = p.st == 'libre' || p.st == 'bloqueo' ? blancoV(2.4) : null, d = !e && p.st == 'libre' && puertaP(p, 1.75), t = d ? 'abre la puerta' : e?.agot ? 'derríbalo' : e?.st == 'tapa' ? 'rompe la guardia' : 'quita aguante'; if (b._t != t) { b._t = t; b.lastChild.textContent = t; b.style.opacity = d || e ? 1 : ''; } b.classList.toggle('no', p.ag <= 0); }; }
