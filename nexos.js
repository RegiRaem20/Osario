'use strict';
/* OSARIO — Lo que estaba suelto. Cada cosa de aquí une dos sistemas que ya existían y no se hablaban */

/* ---------- Un barrio se limpia matando a quien manda en él ---------- */
/* donde no hay guardián, cuando el ritual empieza a morder aparece uno de los suyos, más grande que el resto. Muerto, no vuelve */
const MANDA = { 0: ['mnad', 1.3], 1: ['mhue', 1.4], 7: ['mgri', 1.38], 8: ['mcar', 1.42], 10: ['maho', 1.32], 11: ['mjau', 1.34], 12: ['mque', 1.4] };
function mandon(i) { const S = N.S, id = 'L_b' + i, z = BARR[i], [k, sc] = MANDA[i]; if (S.mu.includes(id) || N.ene.some(e => e.id == id) || LIM.L.some(e => e.id == id)) return null;
  for (let j = 0; j < 60; j++) { const q = v3(z[1] + rnd(-z[3], z[3]) * .65, 0, z[2] + rnd(-z[3], z[3]) * .65); if (W.blocked(q.x, q.z) || DENTRO_(q.x, q.z) || dist2(q, N.p.pos) < 24 || barD(q) != i) continue; const e = crea(k, q.x, q.z, rnd(6), { id }); e.K = { ...e.K, elit: 'manda' }; e.max *= 4.2; e.hp = e.max; e.sc *= sc; e.rig.root.scale.setScalar(e.sc); e.rig.mat.uniforms.uTint?.value.set(1.12, .82, .78); for (const j in e.lim) e.lim[j] *= 3; e.mnd = i; return e; } return null; }
{ let t = 0; const d0 = dir; dir = dt => { d0(dt); if (N.md != 'juego' || (t -= dt) > 0) return; t = 2; const S = N.S; if (!S?.hacha || S.esp || N.jefe) return; const B = barS(); for (const i in MANDA) if (B[i].k > 0 && !B[i].ok && S.t > 90) mandon(+i); };
  const m0 = mata; mata = (e, d, x) => { const v = viva(e), S = N.S; m0(e, d, x); if (!v || viva(e) || e.viv || !e.K.elit || e.eco || !S || S.esp || VMON) return; const i = e.mnd ?? barD(e.pos); if (i >= 0) limpiaB(i); if (e.mnd != null) cobra(260, e.chest()); }; }

/* ---------- Lo que dejan los muertos es de alguien ---------- */
/* objeto: a quién se le puede dar, en orden, y qué dice. Siempre hay más de uno, por si el primero tampoco está */
const HERE = {
  cab: [['rue', 'El diente es de su chico. Lo llevaba dentro para que no se oyera el silbato, y así no tener que usarlo. Lo guardo yo. Lo haré constar.'], ['ine', 'Ya sé de quién es el diente. Le dije que lo pusiera debajo de la almohada y me dijo que en acto de servicio no.']],
  alc: [['rem', 'Con esta vara me señaló a mí en un pleno. Y el sábado siguiente vino a disculparse, por la puerta de atrás. Déjala ahí, con los paraguas.'], ['cab', 'Procede devolverla al Ayuntamiento. No hay Ayuntamiento. Queda en depósito.']],
  pro: [['ans', 'Uno, dos, tres. A veinticuatro por segundo, esto es un octavo de segundo. Es lo que se tarda en irse. Lo he mirado muchas veces, con otras cosas.'], ['mel', 'Me dejaba pasar sin pagar a los musicales. Decía que un hombre de mi tamaño ocupa dos butacas y paga ninguna.']],
  fer: [['car', 'Pone las 23:41. Todos los días le daba yo la hora por teléfono y él me decía: «Gracias, señorita, viene en hora». No venía nada.'], ['pra', 'Pues yo le dejé el correo en el andén cada mañana, treinta años, y él me lo sellaba, y luego me lo volvía a llevar yo, que era tontería, pero bueno, sellado iba.']],
  mod: [['qui', 'Me cosió los bolsillos. Todos. Decía que un ladrón con agujeros no es ladrón ni es nada. ...No, si no estoy... Es el frío.'], ['cas', 'Hicimos juntas a medio pueblo, ella por fuera y yo por fuera. Dámelo. Tengo una caja pequeña que no sabía para qué era.']],
  eli: [['ine', 'Está templado. Siempre lo calentaba con la mano antes de ponértelo. Eso no lo enseñan. Trae. Y dame ese brazo.'], ['amp', 'Déjame. ...Ese es el mío. Y ese otro es el tuyo. Vas muy deprisa, Simón.']],
  qui: [['bru', 'La limó con mi lima. Le quedó mejor que a mí. Doce años tenía. No le dije nada. Le dije que barriera.']],
  amp: [['pra', 'Las rosquillas estaban duras, ¿sabes? Las hacía sin ver el reloj. Yo me las comía todas. Ahora ya no sé a qué hora se acaba la ruta.'], ['abe', 'La guardaré con las gafas. Alguien empezó aquí una colección de cosas para ver, y no me atrevo a preguntar quién.']],
  car: [['jul', 'Ha tachado hasta el de su madre. El que no está tachado es el de la caseta. Ese teléfono lo arranqué yo en noviembre.']]
};
const HERQ = { rem: S => { S.vendas += 2; }, rue: S => cobra(420), ans: S => cobra(380), ine: S => { N.p.hp = N.p.max; S.vendas += 1; }, qui: S => cobra(460), bru: S => { S.met = (S.met || 0) + 2; }, cas: S => cobra(380), jul: S => cobra(420) };
{ const h0 = habla; habla = (id, mis) => { h0(id, mis); const S = N.S; if (N.md != 'panel' || !VEC[id] || $('nhn').textContent != VEC[id].n) return; const e = N.ene.find(e => e.vec == id && viva(e)); if (!e || teTeme(e)) return; let n = 0;
    for (const k in HERE) { if (!tieneE(k) || k == 'car' && !muertoV('fer') || k == 'qui' && !muertoV('mod')) continue; const L = HERE[k], i = L.findIndex(q => !muertoV(q[0])); if (i < 0 || L[i][0] != id) continue; const o = EFEC[k][0]; n++;
      N.ops.unshift(['Darle ' + o.charAt(0).toLowerCase() + o.slice(1), 'Era de ' + nomD(k), () => { S.efe = S.efe.filter(q => q != k); (S.dad ||= []).push(k); (HERQ[id] || (() => cobra(360)))(S); sumaC(id, 2); S.loc = (S.loc || 0) * .7; hud(1); guarda(); charla(VEC[id].n, L[i][1], [['Quedarse un momento', '', () => habla(id, 1)]]); }]); }
    if (n) charla(VEC[id].n, $('nht').textContent, N.ops); }; }

/* ---------- Si el altavoz dice dónde estás, alguien va ---------- */
function oidosM(t) { const p = N.p; if (!viva(p) || N.S.esp || SANT_(N.den) || sanV() && enSan(p.pos)) return 0; const L = N.ene.filter(e => viva(e) && !e.viv && !e.K.jefe && !e.K.elit && !e.cebo && !e.eco && e.kind != 'emud' && ['quieta', 'ronda', 'come'].includes(e.st) && (D => D > 9 && D < 44)(dist2(e.pos, p.pos))).sort((a, b) => dist2(a.pos, p.pos) - dist2(b.pos, p.pos)).slice(0, 1 + (rnd() < .4)); for (const e of L) { e.set('quieta'); e.cebo = { p: p.pos.clone(), t }; } return L.length; }
{ const e0 = emite; emite = (t, o = {}) => { e0(t, o); if (!t || !N.p || !N.S?.hacha || N.S.esp || N.md != 'juego') return; const z = dondeV(N.p.pos), b = N.den && NOMB[N.den]; if (z == 'La Olvidada' || !(z && t.includes(z) || b && t.includes(b) || /Cuando te quedas quieto|No se mueve\./i.test(t))) return; luego(4, () => { if (N.md == 'juego' && oidosM(24) && !N.S.fl.oyeM) { N.S.fl.oyeM = 1; tip('Han oído dónde estás. Muévete.'); } }); }; }

/* ---------- En la ventisca tampoco ven ellos ---------- */
{ let t = 0; const d0 = dir; dir = dt => { d0(dt); if ((N.ven || 0) < .55 || N.md != 'juego' || (t -= dt) > 0) return; t = 1; const p = N.p; let n = 0; for (const e of N.ene) if (e.st == 'caza' && viva(e) && !e.K.jefe && !e.K.elit && !e.viv && e.kind != 'emud' && dist2(e.pos, p.pos) > (p.vz > 4 ? 9.5 : 6.5) && rnd() < .6) { e.set("quieta"); e.olv = U.uTime.value + rnd(4, 8); n++; } if (n && !N.S.fl.vtoM) { N.S.fl.vtoM = 1; tip('Con esta nieve te pierden de vista. Aprovecha.'); } }; }

/* ---------- Los nervios: miedo, temblor y cordura son una sola cosa ---------- */
/* S.loc es lo que llevas encima. Sube con los sustos, los golpes y la oscuridad; baja con luz, con gente y en La Olvidada. Se nota en las manos, en el aliento y en el color */
{ let hp = 1, tv = 0; const d0 = dir; dir = dt => { d0(dt); const S = N.S, p = N.p; if (N.md != 'juego' || !p || !viva(p) || !S) return; const v = N.tm_?.v || 0; if (v > .4 && tv <= .4) S.loc = Math.min(1, (S.loc || 0) + .14); tv = v; void hp;
    const pel = N.ene.some(e => ['caza', 'atq', 'agarra'].includes(e.st) && dist2(e.pos, p.pos) < 14); if (SANT_(N.den)) S.loc = Math.max(0, S.loc - dt * .03); else if (!pel && N.ene.some(e => e.vec && viva(e) && !teTeme(e) && dist2(e.pos, p.pos) < 5)) S.loc = Math.max(0, S.loc - dt * .012); if (N.anis > 0) S.loc = Math.max(0, S.loc - dt * .02);
    const L = S.loc || 0; N.ner = lerp(N.ner || 0, L, damp(.8, dt)); if (L > .4) { N.tmb = Math.max(N.tmb || 0, (N.ner - .4) * .9); N.mie = Math.max(N.mie || 0, (N.ner - .4) * .7); } if (L > .58 && !pel && !sabeG('ner')) { aprende('ner'); tip('Te tiemblan las manos. Se pasa en La Olvidada, y también con alguien al lado.'); } };
  const n0 = nPaso; nPaso = raw => { n0(raw); const k = N.md == 'juego' && !N.jefe ? clamp((N.ner || 0) - .3, 0, .7) : 0; if (k > 0) { POST.uGrey.value += k * .42; POST.uGrain.value += k * .07; if (k > .3 && N.ner > .6 && (N.lat = (N.lat ?? 1) - raw) <= 0) { N.lat = 1.05 - k * .5; AU.tone('sine', 52, .16, .16 * k, { f2: 34, a: .01 }); AU.tone('sine', 46, .18, .1 * k, { t: AU.ctx.currentTime + .22, f2: 30, a: .01 }); } } };
  const e0 = entra; entra = () => { e0(); N.ner = N.S?.loc || 0; }; }

/* ---------- Fuerza vale para todas las armas ---------- */
{ const i = NIV.findIndex(q => q[0] == 'pu'); if (i >= 0) NIV.splice(i, 1); NIVT.fu = 'daño de todas tus armas, también las de fuego'; pulso = () => 1 + .1 * nv('fu'); const e0 = entra; entra = () => { const f = () => { const n = N.S?.niv; if (n?.pu) { n.fu = (n.fu || 0) + n.pu; n.pu = 0; } }; f(); e0(); f(); }; }
