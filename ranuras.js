'use strict';
/* OSARIO — Cuatro noches guardadas a la vez, un pueblo donde los muertos se quedan muertos y vendas que hay que ganarse */

/* ---------- Ranuras ---------- */
const NRAN = 8; let RBOR = 0;
{ const st = document.createElement('style'); st.textContent = `
#mran{display:grid;gap:8px;width:min(440px,86vw)}#mran .ra{display:flex;border:1px solid #6b5c3a55;background:#0d0b0a99}#mran .ra.v{background:#0d0b0a55;border-style:dashed}#mran .ra button{margin:0;border:0;background:none;box-shadow:none}
#mran .ra .en{flex:1;text-align:left;padding:10px 14px;min-height:58px}#mran .ra .en small{display:block;font-size:14.5px;opacity:.8;line-height:1.3;white-space:normal}#mran .ra .bo{flex:0 0 auto;width:auto;min-width:74px;font-size:14px;padding:0 12px;opacity:.65;border-left:1px solid #6b5c3a55}#mran .ra .bo.si{color:#ffb4a2;opacity:1}#mran .ra:hover{border-color:#c9b98f}#mran .ra .bo:hover{opacity:1}
@media(orientation:landscape) and (max-height:560px){#mran{grid-template-columns:1fr 1fr;width:min(720px,76vw);grid-column:1/-1}#mran .ra .en{padding:6px 10px;min-height:48px}}`; document.head.append(st); }
const leeR = n => { try { return JSON.parse(localStorage.getItem('osario.' + claveR('fila', n))); } catch (e) { return null; } };
const duraR = t => { const m = t / 60 | 0; return m < 60 ? `${m} min` : `${m / 60 | 0} h ${m % 60} min`; };
const zonaR = s => { const [x, , z] = [s.pos[0], 0, s.pos[1]]; return ZON.find(q => x > q[1] && x < q[3] && z > q[2] && z < q[4])?.[0] || 'Santa Cal'; };
function pintaR() { $('mran').innerHTML = Array.from({ length: NRAN }, (_, i) => { const n = i + 1, s = leeR(n), ng = (() => { try { return JSON.parse(localStorage.getItem('osario.' + claveR('ngp', n))); } catch (e) { return null; } })(); if (!s) return `<div class="ra v"><button class="en" data-a="rs${n}">Noche ${n}<small>${ng ? 'Terminada. Empezar otra vuelta' : 'Vacía. Empezar una partida nueva'}</small></button></div>`;
  const niv = 1 + Object.values(s.niv || {}).reduce((a, b) => a + b, 0), c = s.esp ? 'Al otro lado de la Puerta' : `${6 - faltan(s).length} de 6 caras`; return `<div class="ra"><button class="en" data-a="rs${n}">Noche ${n}: ${zonaR(s)}<small>Nivel ${niv}. ${c}. ${duraR(s.t || 0)}</small></button><button class="bo${RBOR == n ? ' si' : ''}" data-a="rb${n}" aria-label="Borrar la noche ${n}">${RBOR == n ? '¿Borrar?' : 'Borrar'}</button></div>`; }).join(''); }
{ const r0 = raidAct; raidAct = (a, ...r) => { if (/^rs\d$/.test(a)) { RBOR = 0; RAN_.n = +a[2]; store.set('ran', RAN_.n); if (leeR(RAN_.n)) { r0('ncont', ...r); } else r0('nnew', ...r); return true; } if (/^rb\d$/.test(a)) { const n = +a[2]; if (RBOR == n) { RBOR = 0; localStorage.removeItem('osario.' + claveR('fila', n)); localStorage.removeItem('osario.' + claveR('ngp', n)); } else RBOR = n; pintaR(); return true; } return r0(a, ...r); };
  const s0 = show; show = (id, ...r) => { if (id == 'menu') { RBOR = 0; pintaR(); } return s0(id, ...r); };
  const n0 = noche; noche = cont => { if (cont) { const s = leeR(RAN_.n); if (s?.dif != null) OPT.dif = s.dif; } n0(cont); }; const g0 = guarda, b0 = guardaB; guarda = () => { if (N.S) N.S.dif = OPT.dif; g0(); }; guardaB = () => { if (N.S) N.S.dif = OPT.dif; b0(); }; RAN_.n = clamp(store.get('ran', 1) | 0, 1, NRAN); }
{ const n0 = ndif; ndif = () => { n0(); $('nborra').textContent = `Noche ${RAN_.n}. Se guarda sola mientras juegas.`; }; }
if (!$('mran').innerHTML) pintaR();
/* también al cambiar de pestaña o cerrar */
addEventListener('pagehide', () => { if (N.on && N.md == 'juego' && N.S && N.p && viva(N.p) && !N.jefe && !N.fila) guarda(); });

/* ---------- Vendas ---------- */
const maxV = () => 6 + (N.S?.bols || 0) * 2;
/* probabilidad de que un muerto lleve una venda: cuanto más te falta, más cae; nunca es seguro ni imposible */
const probV = e => { const S = N.S, v = S.vendas; let q = [.3, .2, .13, .07, .04, .02, 0][Math.min(v, 6)]; q += Math.min(.22, (S.sinV || 0) * (v < 3 ? .022 : .008)); if (e.kind == 'nenf') q *= 1.8; if (N.p.hp < N.p.max * .35 && v < 2) q *= 1.35; return v >= maxV() ? 0 : Math.min(.7, q); };
function sueltaC(k, pos, n = 1) { const S = N.S; for (let i = 0; i < n; i++) { const q = v3(pos.x + rnd(-.5, .5), 0, pos.z + rnd(-.5, .5)); W.push(q, .3); const d = [k, +q.x.toFixed(2), +q.z.toFixed(2), 'dj' + (S.djn = (S.djn || 0) + 1)]; (S.dej ||= []).push(d); ponDej(d); } }
{ const m0 = mata; mata = (e, d, t) => { const v = viva(e), S = N.S; m0(e, d, t); if (!v || viva(e) || !S || e.viv || e.eco || N.md != 'juego' || dist2(e.pos, N.p.pos) > 14) return; if (typeof VMON != 'undefined' && VMON) return; const g = e.K.jefe || e.K.elit; if (e.kind == 'emud') return;
  if (g) return luego(1.4, () => sueltaC('ven', e.pos, 2)); if (rnd() < probV(e)) { S.sinV = 0; luego(1.1, () => sueltaC('ven', e.pos)); } else S.sinV = (S.sinV || 0) + 1; if (S.pist && S.balas < 4 && rnd() < .05) luego(1.1, () => sueltaC('bal', e.pos)); }; }
{ const d0 = dir; let av = 0; dir = dt => { d0(dt); const S = N.S; if (av > 0) av -= dt; if (N.md != 'juego' || S.vendas <= maxV()) return; const n = S.vendas - maxV(); S.vendas = maxV(); const q = N.p.pos.clone().addScaledVector(dirOf(N.p.yaw), -.9); sueltaC('ven', q, Math.min(n, 4)); if (av <= 0) { av = 6; decir('', 'No te caben más vendas. Lo que sobra se queda en el suelo.', 2.4); } hud(1); }; }

/* ---------- Los que siguen llegando ----------
   Nadie se levanta porque te sientes. Pero la niebla deja entrar a unos pocos de vez en cuando, lejos de ti, y más cuanto más ha comido el ritual. */
const LLEG = ['nesp', 'nesp', 'nesp', 'ngat', 'narq', 'nsac', 'nesp', 'nesc', 'nent', 'ndos'];
{ const d0 = dir; let t = 150; const e0 = entra; entra = () => { t = rnd(120, 200); e0(); }; dir = dt => { d0(dt); if (N.md != 'juego' || N.jefe || N.fila || !N.S.hacha || (t -= dt) > 0) return; const S = N.S, p = N.p, r = S.rit || 0; t = rnd(110, 190) / (1 + r * .08); const n = N.ene.filter(e => viva(e) && !e.viv && !e.K.jefe && !DENTRO_(e.pos.x, e.pos.z)).length + LIM.L.filter(e => !DENTRO_(e.pos.x, e.pos.z)).length; if (n > 26 + r * 2) return;
  const L = CALLES.filter(c => Math.hypot(c[0] - p.pos.x, c[1] - p.pos.z) > 48 && !W.blocked(c[0], c[1])); if (!L.length) return; const c = pick(L); for (let i = 0, k = 1 + (rnd() < .35 + r * .04) + (rnd() < r * .05); i < k; i++) { const q = v3(c[0] + rnd(-3, 3), 0, c[1] + rnd(-3, 3)); W.push(q, .5); const e = crea(pick(LLEG), q.x, q.z, rnd(6), {}); polvo(e.pos); } }; }
