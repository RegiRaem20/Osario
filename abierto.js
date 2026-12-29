'use strict';
/* OSARIO — El pueblo abierto: ninguna zona pide una llave ni un acertijo. Los sitios se saben porque alguien te los cuenta, porque los lees o porque entras.
   Solo quedan cerradas tres cosas, y las tres son secretos: la trastienda del relojero, la fragua soldada y la caja vieja de Correos. */
const SECR = ['re_B', 'he_A', 'cs_D', 'norte'];
{ const p0 = puerta; puerta = (w, id, x, z, o = {}) => { if (o.lock && !SECR.includes(id)) { o = { ...o }; delete o.lock; delete o.tx; } return p0(w, id, x, z, o); }; }

/* ---------- Lo que Simón sabe ---------- */
const SITIO = { f1: 'Correos', f2: 'la Casa de Socorro', f3: 'la iglesia', s1: 'el hospital', s2: 'la escuela', s3: 'el camposanto' };
const DONDE = { f1: ['co', 'c1', 'cs'], f2: ['so', 's1', 'ss'], f3: ['ig', 'ic', 'it'], s1: ['hp', 'h1', 'h2', 'hs'], s2: ['es', 'e1', 'e2', 'eb'], s3: ['cm', 'er'] };
/* qué papeles hablan de qué sitio */
const PAPS = { 1: 'f1', 2: 'f1', 3: 'f2', 4: 'f2', 5: 'f3', 9: 's1', 10: 's1', 11: 's2', 12: 's3' };
function sabe(k, mudo) { const S = N.S; S.sab ||= []; if (!k || S.esp || S.sab.includes(k) || S.fl[k]) return 0; S.sab.push(k); if (!mudo) dq([1.4, () => tip(`Lo apuntas en el plano: ${SITIO[k]}.`)]); return 1; }
const ignora = S => faltan(S).filter(q => !(S.sab || []).includes(q[0]));
{ const o0 = objetivo; objetivo = S => { if (S.esp || S.fl.jefe || S.fl.fila) return o0(S); const F = faltan(S), K = F.filter(q => (S.sab || []).includes(q[0]));
  if (!F.length) return ['Las seis caras lloran a la vez. Ve a la Puerta, en la salida norte.', [0, -65]];
  if (!S.fl.pvis && !CARAS6(S)) return ['Hay algo ardiendo al norte, detrás de la niebla. Todo el pueblo está abierto.', [0, -65]];
  const n = CARAS6(S), h = n ? `La Puerta tiene seis huecos y llevas ${n} ${n > 1 ? 'caras' : 'cara'}. ` : 'La Puerta tiene seis huecos con forma de cara. ';
  return K.length ? [h + 'Has oído hablar de ' + K.map(q => SITIO[q[0]]).join(', ') + '.', K[0][3]] : [h + 'Alguien del pueblo sabrá quién guarda las que faltan.', [0, -65]]; }; }
{ const l0 = lee; lee = (i, ...a) => { const r = l0(i, ...a); if (N.on && N.S && !N.S.esp) sabe(PAPS[i]); return r; }; }

/* ---------- Al empezar, todo está ya en su sitio ---------- */
{ const p0 = poblar; poblar = () => { const S = N.S; if (!S.esp) Object.assign(S.fl, { toque: 1, kdep: 1, kdir: 1, sac: 1 }); p0(); if (!S.esp && !S.fl.f3) { colados('so'); colados('no'); norte(); } }; }
{ const c0 = cosas; cosas = () => { c0(); if (N.S.esp) return; for (const c of N.it.filter(q => ['sac', 'cuerda'].includes(q.id))) quitaS(c); }; }
{ const d0 = dir; let t = 0; dir = dt => { d0(dt); const S = N.S, p = N.p; if (!p || S.esp || N.md != 'juego') return; temblor(dt); if (S.t > 70) S.fl.enCo = 1; if ((t -= dt) > 0) return; t = .7; for (const k in DONDE) if (DONDE[k].includes(N.den)) sabe(k, 1); }; }

/* ---------- El temblor ----------
   No tiembla por ver algo: tiembla cuando le han hecho mucho daño y ha salido vivo. */
function temblor(dt) { const p = N.p, h = p.hp / p.max, T = N.tm_ ||= { hp: h, d: 0, cal: 9, v: 0 }; if (!viva(p)) { N.tmb = 0; N.tm_ = null; return; }
  if (h < T.hp - .005) { T.d += T.hp - h; T.cal = 0; T.min = Math.min(T.min ?? 1, h); } T.hp = h; T.cal += dt;
  const cerca = N.jefe || sueltas().some(e => ['caza', 'ata', 'agarra', 'salto', 'pega'].includes(e.st) && dist2(e.pos, p.pos) < 12);
  if (!cerca && T.cal > 2.5 && T.d) { if (T.d > .55 || (T.min ?? 1) < .3) { T.v = clamp(.55 + (T.d - .5) * .5 + (.3 - (T.min ?? 1)), .5, 1); T.t = 14 + 12 * T.v; if ($('sub').className != 'on') decir('SIMÓN', pick(['Las manos. No me paran las manos.', 'Estoy vivo. Estoy vivo, ¿no?', 'Casi. Casi me quedo ahí.']), 2.2); } T.d = 0; T.min = 1; }
  if (T.cal > 20) T.d = Math.max(0, T.d - dt * .05); if (T.t > 0) T.t -= dt; else T.v = Math.max(0, T.v - dt * .12); if (p.st == 'venda') T.v = Math.max(0, T.v - dt * .25); N.tmb = lerp(N.tmb || 0, T.v, damp(1.5, dt)); if (N.tmb < .01) N.tmb = 0; }
