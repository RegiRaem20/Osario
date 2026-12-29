'use strict';
/* OSARIO — Apuntar solo si quieres. Un botón pequeño decide: puesto, Simón encara siempre al más cercano; quitado, corre adonde tú digas */

/* 0: suelto. 1: encara solo. 2: como en el ordenador de siempre (ayuda suave, sin fijar) */
const autoA = () => OPT.auto ?? (I.touch || MOV ? 1 : 2), HOSA = ['caza', 'atq', 'gol', 'salto', 'alerta', 'agarra', 'brinco', 'embiste', 'carG', 'tamb', 'roto', 'rod', 'tapa', 'muGarra', 'muLanza', 'muSalta', 'muCoz', 'aroR', 'ninM'];
let autoN = 0; /* si el que está fijado lo ha elegido el juego */
function ponAuto(v) { OPT.auto = v; store.set('opt', OPT); if (!v) { N.fij = null; } autoN = 0; N.autT = 0; NS.play('clic', null, .6); vib(12); tip(v ? 'Encaras solo al enemigo más cercano.' : 'Sin apuntar a nadie. Corre adonde quieras.'); hud(1); }
{ const b0 = blanco; blanco = (r = 4.2, cone = 1.5) => { if (autoA() || N.fij) return b0(r, cone); if (cone > 3) return null; const p = N.p, b = b0(r, Math.min(cone, .75)); return b && Math.abs(angDiff(N.mv > .3 ? N.my : p.yaw, yawTo(p.pos, b.pos))) > 1 ? null : b; }; }
{ const s0 = suelta_; suelta_ = () => { autoN = 0; return s0(); }; const f0 = fijaE; fijaE = paso => { f0(paso); autoN = 0; N.autM = U.uTime.value + 5; }; }
{ const d0 = dir; dir = dt => { d0(dt); const p = N.p, T = U.uTime.value; if (N.md != 'juego' || autoA() != 1 || !p || !viva(p) || ['remate', 'presa', 'pierna'].includes(p.st)) return; if ((N.autT = (N.autT || 0) - dt) > 0) return; N.autT = .14; if ((N.autM || 0) > T + 6) N.autM = 0; let m = null, b = 1e9; for (const e of N.ene) { if (!HOSA.includes(e.st) || !fijB(e, 9)) continue; const d = dist2(e.pos, p.pos); if (d < b && !tapadoM(e)) { b = d; m = e; } }
    const f = N.fij; if (f && (autoN || !viva(f)) && dist2(f.pos, p.pos) > 11 + (f.sc - 1) * 2) { N.fij = null; autoN = 0; hud(1); } if (!m || m == N.fij || N.fij && viva(N.fij) && ((N.autM || 0) > T || dist2(N.fij.pos, p.pos) - b < 1.1)) return; N.fij = m; N.fijT = 0; autoN = 1; hud(1); }; 
  const e0 = entra; entra = () => { e0(); autoN = 0; N.autM = 0; }; }

/* ---------- El sitio de cada botón ----------
   La patada encima de Atacar, y el pulgar libre para mover la cámara. */
{ const s = document.createElement('style'); s.textContent = `.nb[data-k=pat]{right:28px!important;bottom:132px!important}.nb[data-k=uso]{right:114px!important;bottom:112px!important}.nb[data-k=tiro]{width:68px!important;height:68px!important;right:32px!important;bottom:274px!important}.nb[data-k=sol]{right:98px!important;bottom:228px!important}
.nb[data-k=fij]{width:54px!important;height:54px!important;right:158px!important;bottom:210px!important;font-size:14px}.nb[data-k=fij] small{font-size:11px;padding:1px 0 0}.nb[data-k=aut]{width:42px;height:42px;right:45px;bottom:218px;--c:#24201c;opacity:.5;border-width:1px;box-shadow:none}.nb[data-k=aut]::after{content:"";position:absolute;inset:-7px}.nb[data-k=aut] svg{width:24px;height:24px;display:block;margin:auto;pointer-events:none}.nb[data-k=aut].on{opacity:.85;--c:#4a2226}
@media(orientation:landscape) and (max-height:480px){.nb[data-k=tiro]{right:222px!important;bottom:12px!important}.nb[data-k=fij]{right:158px!important;bottom:206px!important}}`; document.head.append(s);
  const b = document.createElement('button'); b.className = 'nb'; b.dataset.k = 'aut'; b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#f0e2c4" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="6.5"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/><path class="no_" d="M4 20 20 4" stroke="#ff8a80"/></svg>'; document.getElementById('nt').append(b); b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); NT.ult = performance.now(); if (enJ()) ponAuto(autoA() == 1 ? 0 : 1); });
  let v = -1; const h0 = hud; hud = f => { h0(f); if (N.md != 'juego' || !N.S) return; const a = autoA(), B = k => document.querySelector(`.nb[data-k=${k}]`); if (a != v) { v = a; b.classList.toggle('on', a == 1); b.setAttribute('aria-pressed', a == 1); b.setAttribute('aria-label', a == 1 ? 'Autoapuntado activado' : 'Autoapuntado desactivado'); b.querySelector('.no_').style.display = a ? 'none' : ''; }
    /* con el botón, fijar y soltar sobran en la pantalla: solo queda cambiar cuando hay más de uno */ const c = B('fij'), s_ = B('sol'), q = a == 1 && N.fij && (N.fijn || 0) > 1 ? '' : 'none'; if (c.style.display != q) c.style.display = q; if (s_.style.display != 'none') s_.style.display = 'none'; }; }
nk.KeyT = 'aut'; { const d0 = dir; dir = dt => { const q = N.in.p; if (q.aut) { q.aut = 0; ponAuto(autoA() == 1 ? 0 : 1); } d0(dt); }; }
OPTS.splice(5, 0, ['auto', 'Encarar al enemigo más cercano', [['Sí', 1], ['No', 0]]]); { const o0 = drawOpts; drawOpts = () => { OPT.auto ??= autoA() == 2 ? undefined : autoA(); o0(); }; }

/* ---------- La ceniza solo pesa en un sitio ----------
   El único brasero es el de La Olvidada, a este lado y al otro. */
const nivelA = () => N.S?.banco == 'sn';
{ const p0 = pintaB; pintaB = () => { p0(); if (nivelA()) return; const S = N.S, c = coste(); $('nbi').innerHTML = `Vida <b>${Math.ceil(N.p.hp)}</b> de ${vidaM()} &nbsp; Nivel <b>${nivel()}</b> &nbsp; Cenizas <b>${S.turnos}</b>`; $('nbl').innerHTML = `<p class="nbno">Aquí el brasero solo calienta. ${S.turnos >= c ? 'Llevas ceniza de sobra para ser más fuerte, pero' : 'La ceniza'} solo sirve de algo en el brasero de <b>La Olvidada</b>, la iglesia de la calle del sur.</p>`; };
  const r0 = raidAct; raidAct = (a, ...r) => N.md == 'banco' && /^ns[a-z]{2}$/.test(a) && a != 'nsig' && !nivelA() ? true : r0(a, ...r);
  const s = document.createElement('style'); s.textContent = '.nbno{margin:0;padding:12px 14px;background:#1b1716;border:1px solid #d8d2c42e;color:#cbbfa6;font-size:17px;line-height:1.35}.nbno b{font-weight:400;color:#dfe89a}'; document.head.append(s); }
