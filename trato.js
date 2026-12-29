'use strict';
/* OSARIO — El trato. Se fían más o menos según cómo los tratas, se lo cuentan unos a otros, y las heridas se les cierran solas si los dejan en paz */

/* ---------- Se curan despacio ----------
   Diez segundos sin que nadie los toque ni los amenace, y luego unos dos minutos y medio para estar enteros. */
{ const u0 = vecUpd; vecUpd = (e, dt) => { u0(e, dt); if (!viva(e) || e.gone || N.md != 'juego') return; const T = U.uTime.value; if (e.hpA == null || e.hp < e.hpA - .01 || ['huye', 'pideA', 'pelea', 'presa'].includes(e.vm) || e.st != 'npc' || (e.am || []).some(a => a[2] && a[1] < 9)) e.hpT = T; if (e.hp < e.max && T - (e.hpT ?? T) > 10) e.hp = Math.min(e.max, e.hp + e.max * dt / 150); e.hpA = e.hp; }; }

/* ---------- La confianza ----------
   q.cf va de -4 a 4. No sale ningún número: se nota en cómo te saludan, en si te siguen y en lo que te cuentan. */
const PESOC = { cura: 1, salva: .8, igl: .6, gran: .3, ella: .4, pele: .1, conti: .08, deja: -.7, vMata: -2.5 };
const cfV = id => N.S?.npc?.[id]?.cf || 0;
function sumaC(id, n) { const q = N.S?.npc?.[id]; if (!q || id == 'nic' || !VEC[id]) return; q.cf = clamp(+((q.cf || 0) + n).toFixed(2), -4, 4); }
{ const a0 = anotaM; anotaM = (id, k, z, w = '') => { a0(id, k, z, w); const q = N.S?.npc?.[id], c = PESOC[k]; if (!q || q.m || !c) return; const U_ = q.cfT ||= {}, t = N.S.t || 0; if (t - (U_[k] ?? -999) < 60) return; U_[k] = t; sumaC(id, c); }; }
{ const c0 = confV; confV = id => c0(id) + clamp(cfV(id) * .5, -2, 1.5); }
/* un golpe se perdona, pero se apunta. Y lo ven los demás */
{ const h0 = herir; herir = (e, dm, t, d, o) => { const j = e.vec && viva(e) && !e.trai && (N.gol || t == 't') && ['npc', 'huye'].includes(e.st) && N.md == 'juego'; h0(e, dm, t, d, o); if (!j) return; const T = U.uTime.value; if (T - (e.cfG ?? -9) < .5) return; e.cfG = T; if (e.vec != 'nic') sumaC(e.vec, -.35); for (const q of N.ene) if (q.vec && q != e && q.vm && viva(q) && dist2(q.pos, e.pos) < 12) sumaC(q.vec, e.vec == 'nic' ? -.45 : -.12); }; }

const nvC = c => c <= -2 ? -2 : c <= -.8 ? -1 : c >= 2.6 ? 2 : c >= 1.1 ? 1 : 0;
const SALC = {
  '-2': { s: ['Quédate ahí. Desde ahí se te oye bien.'], n: ['No te acerques más. Te lo digo todo desde aquí, pero no te acerques.'], a: ['Antes te habría dado la mano. Ahora no sé dónde ponerla.'] },
  '-1': { s: ['Ya. Tú.', 'Habla. Pero las manos donde las vea.'], n: ['Ah. Eres tú. No sé si eso es bueno.'], a: ['No sé qué pensar de ti. Ayer lo sabía.'] },
  1: { s: ['Hombre. Pasa.', 'Contigo se puede hablar.'], n: ['¡Eres tú! Menos mal. Creí que eras otra cosa.'], a: ['Qué bien que seas tú. Siéntate un poco.'] },
  2: { s: ['Lo que te haga falta. No lo digo dos veces, pero lo digo.'], n: ['Cuando estás tú tiemblo menos. Mira. Casi nada.'], a: ['Si salgo de esta, quiero que vengas a comer a mi casa. Lo digo en serio.'] } };
const CUAC = { '-2': 'No quiere verte cerca.', '-1': 'Te mira de reojo.', 0: '', 1: 'Se alegra de verte.', 2: 'Pondría la mano en el fuego por ti.' };
{ const h0 = habla; habla = (id, mis) => { const S = N.S, q = S.npc[id], e = N.ene.find(e => e.vec == id && viva(e)); h0(id, mis); if (mis || !e || !q || N.md != 'panel' || !VEC[id] || id == 'nic' || $('nhn').textContent != VEC[id].n || teTeme(e)) return; const n = nvC(cfV(id)); if ((q.cfN || 0) == n) return; const sube = n > (q.cfN || 0); q.cfN = n; if (!n) return; const L = SALC[n][TONM[id] || 'a'];
    if (n == 2 && !q.cfR && sube) { q.cfR = 1; q.trae ||= S.vendas < 3 ? 'v' : pick(Object.keys(TRAE)); } charla(VEC[id].n, pick(L) + ' ' + $('nht').textContent, N.ops); }; }
{ const p0 = pintaV; pintaV = () => { p0(); if (!VES || N.S.npc[VES]?.m) return; const t = CUAC[nvC(cfV(VES))], p = $('nvd').querySelector('p.q'); if (t && p) p.append(' ' + t); }; }

/* ---------- Se lo cuentan ----------
   Dos que se cruzan en un sitio tranquilo se dicen lo que más les pesa. Lo que se dice de Simón cambia cómo lo miran. */
const OIR = {
  salva: ['Simón me quitó uno de encima en {z}. No tenía por qué.', 'Si Simón no llega a pasar por {z}, no te lo cuento.'], cura: ['Me vendó Simón, en {z}. Con lo suyo.', 'Esta venda es de Simón. Aguanta.'], vMata: ['Simón mató a {w}. En {z}. Lo vi yo.', 'Lo de {w} en {z} no fueron ellos. Fue Simón.'],
  vMuere: ['{w} ha muerto. En {z}. No pude hacer nada.', 'Se llevaron a {w}. En {z}. No preguntes cómo.'], caes: ['A Simón lo vi caer en {z}. Y luego lo he visto andando.'], gran: ['Simón tumbó a uno enorme en {z}. Te lo juro.'], ella: ['La del pelo cayó en {z}. La tiró Simón.'],
  huyo: ['No vayas por {z}. Me salió {q}.', 'Por {z} anda {q}. Yo ya no paso.'], mato: ['Me cargué a {q} en {z}. Yo. ¿Te lo crees?'], deja: ['Simón me hizo una seña de que esperara. Todavía estaría esperando.'], igl: ['En La Olvidada se duerme. No sé cómo, pero se duerme.'] };
const REPL = { b: ['Pues le debo una, sin conocerlo.', 'Entonces es de los nuestros.', 'Buena cosa es saberlo.'], m: ['Lo que faltaba.', 'Entonces ya sé a quién no abrir.', 'Dios. ¿Y le has hablado?'], n: ['Ya. Lo he oído esta noche.', 'No me lo cuentes todo.', 'Gracias por decírmelo.', 'Aquí no estamos seguros en ningún lado.'] };
const DIC = { salva: 'Dice {f} que le quitaste a uno de encima en {z}. Eso, aquí, corre.', cura: '{F} lleva una venda tuya. Me la enseñó como quien enseña una medalla.', vMata: 'Me lo ha contado {f}. Lo de {w}. No te pregunto. Solo te digo que lo sé.', vMuere: '{F} vio morir a {w}. En {z}. Me lo contó mirando al suelo.', caes: '{F} jura que te vio caer en {z}. Yo le he dicho que se equivocaría.', gran: 'Dice {f} que tumbaste a uno enorme en {z}. Lo cuenta cada vez más grande.', ella: '¿Es verdad lo que dice {f}? ¿Que la del pelo cayó en {z}?', huyo: '{F} dice que no pasemos por {z}, que anda {q}. Yo, por si acaso, no paso.', mato: '{F} se ha cargado a {q}. En {z}. Quién lo iba a decir.', deja: '{F} dice que le mandaste esperar y tardaste mucho. A mí no me hagas eso.', igl: 'Me ha dicho {f} que en La Olvidada se duerme. ¿Es verdad?' };
const cuentaO = (t, m, f) => { const q = QM[m[3]]?.[0] || (VEC[m[3]] ? nomD(m[3]) : 'uno'), n = f ? nomD(f) : ''; return frase(t, { z: m[1] || 'la calle', w: nomM(m[3]), q, f: n, F: n.charAt(0).toUpperCase() + n.slice(1) }); };
const paz = e => e.vec && e.vec != 'nic' && e.vm && viva(e) && !e.trai && e.st == 'npc' && ['casa', 'templo', 'sigue'].includes(e.vm) && !(e.am || []).some(a => a[2] && a[1] < 9);
function cuentanse() {
  const L = N.ene.filter(paz), S = N.S, T = S.t, p = N.p; for (let i = L.length - 1; i > 0; i--) { const j = rnd(i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; }
  for (const a of L) { const qa = S.npc[a.vec]; if (!qa?.mem?.length || T - (qa.ctT ?? -99) < 45) continue; for (const b of L) { if (a == b || dist2(a.pos, b.pos) > 5 || Math.abs((a.y || 0) - (b.y || 0)) > 1.5 || hayMuro(a.pos, b.pos)) continue; const qb = S.npc[b.vec], OI = qb.oid ||= [];
      const m = qa.mem.filter(m => OIR[m[0]] && !(m[0] == 'huyo' && m[3] == 'simon') && m[3] != b.vec && !OI.some(o => o[0] == m[0] && o[1] == m[1] && o[3] == m[3]) && !(qb.mem || []).some(o => o[0] == m[0] && o[1] == m[1] && o[3] == m[3])).sort((x, y) => (DIM[y[0]]?.p || 0) - (DIM[x[0]]?.p || 0))[0]; if (!m) continue;
      qa.ctT = T; OI.push([m[0], m[1], T, m[3], a.vec, 0]); if (OI.length > 8) OI.shift(); const c = PESOC[m[0]] || 0; if (c) sumaC(b.vec, c * .4);
      if (dist2(a.pos, p.pos) < 9 && !hayMuro(a.pos, p.pos) && !N.tea && N.md == 'juego' && !$('sub').classList.contains('on') && !N.jefe) { const na = qa.v ? nomV(a.vec).toUpperCase() : 'ALGUIEN', nb = qb.v ? nomV(b.vec).toUpperCase() : 'ALGUIEN', R = REPL[c > .2 ? 'b' : c < -.2 ? 'm' : 'n']; if (a.mu) { a.mu.hb = 2.6; a.mu.hbC = b; a.mu.hbT = U.uTime.value + 5; } NS.play('murmura', a.pos, .6); decir(na, cuentaO(pick(OIR[m[0]]), m), 3.2); luego(3.5, () => { if (viva(b) && N.md == 'juego' && !N.tea && !N.jefe && dist2(b.pos, N.p.pos) < 13) { NS.play('murmura', b.pos, .6); decir(nb, pick(R), 2.4); } }); }
      return; } } }
{ const d0 = dir; let t = 4; dir = dt => { d0(dt); if (N.md != 'juego' || !N.S?.hacha || (t -= dt) > 0) return; t = 4; cuentanse();
  /* quien te ha perdido el respeto no te sigue */ for (const e of grupoV()) { const q = N.S.npc[e.vec]; if (cfV(e.vec) <= -1.6 && e.vec != 'bru' && paz(e) && abrigo(e.pos)) { q.sig = 0; q.lib = 1; ponM(e, 'casa'); e.mu.esp = 40; vozV(e, ['Hasta aquí. Tú por tu lado y yo por el mío.', 'No voy a ningún sitio más contigo.'], 3); guarda(); } } }; }
{ const d0 = dice; dice = id => { const q = N.S.npc[id], o = id != 'nic' && (q?.oid || []).filter(o => !o[5] && DIC[o[0]] && VEC[o[4]]).sort((a, b) => (DIM[b[0]]?.p || 0) - (DIM[a[0]]?.p || 0))[0]; if (o && rnd() < .36) { o[5] = 1; q.dn = (q.dn || 0) + 1; return cuentaO(DIC[o[0]], o, o[4]); } return d0(id); }; }
/* el que se fía te cubre la espalda */
{ const d0 = dir; let t = 0; dir = dt => { d0(dt); if ((t -= dt) > 0 || N.md != 'juego' || !viva(N.p)) return; t = .4; const p = N.p, G_ = grupoV().filter(e => cfV(e.vec) >= 1 && dist2(e.pos, p.pos) < 9); if (!G_.length) return; const f = dirOf(CAM.yaw), o = N.ene.find(o => viva(o) && !o.viv && !o.ocu && o.st == 'caza' && dist2(o.pos, p.pos) < 6 && (o.pos.x - p.pos.x) * f.x + (o.pos.z - p.pos.z) * f.z < -1); if (!o || hayMuro(o.pos, p.pos)) return; t = 14; vozV(pick(G_), ['¡Simón, detrás!', '¡A tu espalda!', '¡Date la vuelta!'], 1.6); }; }
