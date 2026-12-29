'use strict';
/* OSARIO — Cada vecino pelea con lo suyo y con el miedo que tiene. El arma se ve en la mano, y ninguna hace lo mismo que otra */

/* ---------- Lo que llevan ----------
   Apuntan hacia -z, como las de Simón. */
{ const Z = (g, r, a, b, m, c, n = 6) => g.tub([v3(0, 0, a), v3(0, 0, (a + b) / 2), v3(0, 0, b)], [r, r, r * .92], m, c, { n }), MA = [.42, .28, .17], ME = [.62, .62, .64], LA = [.95, .74, .32], NE = [.16, .15, .15], M = {
  bisturi: g => { Z(g, .011, .05, -.1, 'metal', ME); g.tb(0, -.012, -.15, .008, .1, .003, .06, .03, 'metal', [1.1, 1.1, 1.15]); },
  cable: g => { Z(g, .02, .06, -.06, 'metal', LA); g.tub(Array.from({ length: 16 }, (_, i) => v3(Math.sin(i * .9) * .05 * (i / 15), -.012 * i - Math.sin(i * .5) * .03, -.06 - i * .045)), Array(16).fill(.012), 'leather', [.36, .1, .08], { n: 5 }).bol(v3(.04, -.2, -.76), .028, 'metal', LA, { n: 7 }); },
  candela: g => { Z(g, .02, .14, -.52, 'metal', LA); g.bol(v3(0, 0, -.3), .038, 'metal', LA, { n: 8 }); for (const x of [-.12, 0, .12]) { g.tub([v3(0, 0, -.46), v3(x, 0, -.52), v3(x, 0, -.6)], [.012, .012, .016], 'metal', LA, { n: 5 }).tub([v3(x, 0, -.6), v3(x, 0, -.72)], [.018, .016], 'bone', [1.3, 1.24, 1.05], { n: 6 }).bol(v3(x, 0, -.75), .02, 'glow', [2.6, 1.5, .5], { n: 6 }); } },
  incensario: g => { g.tub([v3(0, 0, 0), v3(0, -.05, -.2), v3(0, -.2, -.42), v3(0, -.36, -.52)], [.008, .008, .008, .008], 'metal', LA, { n: 4 }).bol(v3(0, -.44, -.55), .085, 'metal', LA, { n: 10 }).bol(v3(0, -.4, -.55), .05, 'glow', [2, .8, .2], { n: 8 }); },
  escopeta: g => { for (const x of [-.017, .017]) g.tub([v3(x, .02, .05), v3(x, .02, -.72)], [.019, .017], 'metal', NE, { n: 7 }); Z(g, .03, .06, -.3, 'wood', MA); g.tub([v3(0, 0, .04), v3(0, -.04, .2), v3(0, -.07, .38)], [.028, .034, .05], 'wood', MA, { n: 7 }); },
  revolver: g => { g.tub([v3(0, .05, .02), v3(0, .05, -.24)], [.017, .014], 'metal', NE, { n: 7 }).bol(v3(0, .045, -.02), .034, 'metal', [.24, .23, .24], { n: 8 }).tub([v3(0, .03, .04), v3(0, -.08, .07)], [.022, .026], 'wood', MA, { n: 6 }); },
  pistolita: g => { g.tub([v3(0, .04, .02), v3(0, .04, -.12)], [.013, .011], 'metal', LA, { n: 6 }).tub([v3(0, .03, .03), v3(0, -.04, .05)], [.016, .019], 'bone', [1.1, 1.05, .95], { n: 6 }); },
  jeringa: g => { Z(g, .026, .05, -.12, 'metal', [.8, .84, .86], 8); g.tub([v3(0, 0, -.12), v3(0, 0, -.24)], [.005, .002], 'metal', ME, { n: 4 }).tub([v3(0, 0, .05), v3(0, 0, .13)], [.007, .007], 'metal', ME, { n: 4 }).tb(0, -.004, .13, .06, .012, .06, .012, .01, 'metal', ME); },
  pendulo: g => { Z(g, .009, .06, -.72, 'metal', LA, 5); g.bol(v3(0, 0, -.8), .1, 'metal', LA, { n: 12 }).bol(v3(0, 0, -.8), .104, 'metal', [.7, .5, .2], { n: 5 }); },
  pala: g => { Z(g, .018, .32, -.6, 'wood', MA); g.tb(0, -.012, -.76, .2, .3, .16, .26, .02, 'metal', [.46, .46, .48]); },
  saca: g => { g.tub([v3(0, 0, .02), v3(0, -.06, -.12), v3(0, -.2, -.26), v3(0, -.38, -.32), v3(0, -.5, -.3)], [.02, .03, .1, .15, .07], 'cam', [.6, .5, .34], { n: 9 }).tb(0, -.3, -.46, .14, .01, .12, .01, .09, 'leather', [.4, .1, .08]); },
  magnesio: g => { Z(g, .016, .1, -.34, 'metal', NE); g.tb(0, .02, -.36, .34, .1, .34, .07, .03, 'metal', ME).tb(0, .05, -.36, .3, .05, .3, .03, .012, 'glow', [1.2, 1.2, 1.3]); },
  farol: g => { Z(g, .012, .05, -.12, 'metal', NE); g.tb(0, -.32, -.12, .13, .13, .13, .13, .025, 'metal', NE).tb(0, -.29, -.12, .09, .09, .09, .09, .17, 'glow', [2.2, 1.3, .45]).tb(0, -.12, -.12, .15, .15, .05, .05, .07, 'metal', NE).tub([v3(0, 0, -.12), v3(0, -.05, -.12)], [.01, .01], 'metal', NE, { n: 4 }); },
  tijeras: g => { for (const s of [-1, 1]) g.tub([v3(s * .03, 0, .06), v3(s * .008, 0, -.04), v3(-s * .012, 0, -.32)], [.013, .014, .003], 'metal', ME, { n: 5 }).bol(v3(s * .035, 0, .08), .028, 'metal', NE, { n: 7 }); },
  honda: g => { g.tub([v3(0, -.1, .02), v3(0, .02, -.02), v3(-.06, .12, -.05)], [.016, .015, .01], 'wood', MA, { n: 6 }).tub([v3(0, .02, -.02), v3(.06, .12, -.05)], [.014, .01], 'wood', MA, { n: 6 }).tub([v3(-.06, .12, -.05), v3(0, .1, .1), v3(.06, .12, -.05)], [.005, .009, .005], 'leather', [.5, .12, .1], { n: 4 }); },
  baston: g => { Z(g, .013, .06, -.95, 'wood', [.92, .88, .8]); g.tub([v3(0, 0, -.8), v3(0, 0, -.95)], [.015, .013], 'metal', [.8, .12, .1], { n: 6 }); },
  navajaV: g => { Z(g, .016, .07, -.05, 'bone', [.8, .7, .5]); g.tb(0, -.014, -.14, .008, .17, .003, .12, .032, 'metal', ME); } };
  for (const k in M) { const g = new GB(); M[k](g); GUNGEO['v_' + k] = g.build(); } }

/* tp: cuerpo a cuerpo o a distancia. al: alcance. cd: descanso. n: balas que lleva; se le acaban y tarda en encontrar más. fx: lo que lo hace suyo */
const ARMV = {
  ine: { g: 'v_bisturi', dm: 8, al: 1.35, cd: [.45, .7], fx: 'sangra', rol: 'Corta rápido y donde sangra' },
  car: { g: 'v_cable', dm: 8, al: 2.7, cd: [1, 1.5], fx: 'traba', rol: 'Traba de lejos con un cable' },
  jul: { g: 'npico', dm: 30, al: 1.9, cd: [1.4, 2], fx: 'clava', rol: 'El pico atraviesa guardias' },
  mel: { g: 'nhacha', dm: 24, al: 1.75, cd: [.8, 1.2], fx: 'corta', rol: 'Corta como en la tienda' },
  abe: { g: 'v_candela', dm: 9, al: 1.8, cd: [1, 1.5], fx: 'fuego', rol: 'Los aparta con fuego' },
  via: { g: 'v_navajaV', dm: 11, al: 1.35, cd: [.9, 1.3], fx: 'esquiva', rol: 'Pincha y se aparta' },
  bru: { g: 'nmazo', dm: 58, al: 2, cd: [1, 1.5], fx: 'tumba', rol: 'Un mazazo y al suelo' },
  sol: { g: 'v_incensario', dm: 7, al: 2.3, cd: [1.3, 1.8], fx: 'ronda', rol: 'Barre en redondo con el incensario' },
  rue: { g: 'v_escopeta', dm: 62, al: 1.7, cd: [2.6, 3.4], tiro: 7.5, n: 2, fx: 'postas', cul: 14, rol: 'Dos cartuchos, y luego la culata' },
  cab: { g: 'v_revolver', dm: 44, al: 1.5, cd: [1.7, 2.4], tiro: 13, n: 6, fx: 'bala', cul: 12, rol: 'Seis balas, bien contadas' },
  alc: { g: 'v_pistolita', dm: 30, al: 1.3, cd: [.8, 1.3], tiro: 8, n: 3, fx: 'loco', cul: 5, rol: 'Dispara con los ojos cerrados' },
  eli: { g: 'v_jeringa', dm: 4, al: 1.35, cd: [2.2, 3], fx: 'duerme', rol: 'Los duerme con bromuro' },
  ans: { g: 'v_pendulo', dm: 15, al: 2.1, cd: [1.6, 1.6], fx: 'compas', rol: 'Pega cada cierto tiempo, exacto' },
  cas: { g: 'v_pala', dm: 17, al: 2, cd: [1.5, 2.1], fx: 'tumba', rol: 'Tumba a paladas' },
  pra: { g: 'v_saca', dm: 10, al: 1.7, cd: [1.4, 2], fx: 'empuja', rol: 'Empuja con la saca llena' },
  pro: { g: 'v_magnesio', dm: 7, al: 1.4, cd: [1, 1.4], fx: 'fogon', rol: 'Los ciega con magnesio' },
  fer: { g: 'v_farol', dm: 12, al: 1.6, cd: [1.1, 1.6], fx: 'fuego', rol: 'Quema con el farol' },
  mod: { g: 'v_tijeras', dm: 12, al: 1.35, cd: [.6, .9], fx: 'sangra', rol: 'Tijeras rápidas' },
  qui: { g: 'v_honda', dm: 13, al: 1.2, cd: [1.1, 1.7], tiro: 10, n: 99, fx: 'piedra', cul: 9, rol: 'Pedradas desde lejos' },
  amp: { g: 'v_baston', dm: 9, al: 1.9, cd: [1.4, 1.9], fx: 'pierna', rol: 'Les barre las piernas de oído' } };
for (const id in ARMV) if (ARMV[id].rol && APOY[id] && !['ine', 'eli', 'car', 'amp', 'qui', 'bru'].includes(id)) APOY[id] = ARMV[id].rol;
Object.assign(APOY, { car: 'Avisa de lo que oye y traba con el cable', amp: 'Oye a la del pelo y barre las piernas', qui: 'Tira piedras y encuentra cosas', ine: 'Te cura cuando estás mal. Lleva un bisturí', eli: 'Te cura cuando estás mal. Los duerme' });
const armaV = e => { const A = ARMV[e.vec]; if (A && e.rig.gunK != A.g && e.rig.hand) e.rig.setGun(A.g); return A; };
/* a los dos minutos sin disparar han encontrado algo en los bolsillos */
const municion = (e, A) => { const q = N.S.npc[e.vec], t = N.S.t || 0; if (q.mu_ == null || t - (q.muT || 0) > 130) q.mu_ = A.n; return q.mu_; };
/* aturdido: ni pega ni anda. Las peleas entre vecinos y monstruos no miran el descanso, así que se para entero */
const aturV = (o, s) => { if (!o.K.jefe && !o.K.elit) o.atV = Math.max(o.atV || 0, grande(o) ? s * .4 : s); };
const EFV = {
  sangra(e, o) { o.sgV = 5; o.sgB = e; }, traba(e, o) { { aturV(o, 1.5); reacc(o, 'torso', dirOf(yawTo(o.pos, e.pos)), 1.5); } },
  clava(e, o) { if (o.es != null) o.es -= 30; }, corta() { }, fuego(e, o) { o.sgV = 4; o.sgF = 1; o.sgB = e; burst(o.chest(), 16, SPARK, { sp: 3, size: .06 }); aturV(o, .9); }, esquiva(e) { e.mu.atr = .7; },
  tumba(e, o) { const f = dirOf(yawTo(e.pos, o.pos)); if (!grande(o) && !o.K.jefe && !o.K.elit && rnd() < .6) derriba(o, v3(f.x * 4, 2.2, f.z * 4)); }, empuja(e, o) { const f = dirOf(yawTo(e.pos, o.pos)); if (!grande(o)) { o.kn?.set(f.x * 6, 0, f.z * 6); aturV(o, 1.1); } },
  ronda(e, o, A) { for (const x of N.ene) if (x != o && viva(x) && !x.viv && amenaza(x, e) && dist2(x.pos, e.pos) < A.al) golpeV(e, x, A.dm); }, duerme(e, o) { aturV(o, 4.5); }, compas() { }, pierna(e, o) { EFV.tumba(e, o); },
  fogon(e, o) { const T = U.uTime.value; if (T - (e.fogT ?? -99) < 13) return; e.fogT = T; const c = e.chest(); LIGHTS.dyn.push({ p: c, r: 13, c: [5, 5, 5.4], life: .28, max: .28 }); burst(c, 26, SPARK, { sp: 6, size: .06 }); NS.play('brasa', e.pos, 1.3); for (const x of N.ene) if (viva(x) && !x.viv && !x.K.jefe && dist2(x.pos, e.pos) < 5.5) { aturV(x, 2.6); if (!grande(x)) reacc(x, 'head', dirOf(yawTo(e.pos, x.pos)), 1.2); } } };
/* no disparan si Simón o un vecino está en medio */
const libreT = (e, o) => { const d = dist2(e.pos, o.pos), f = dirOf(yawTo(e.pos, o.pos)); for (const x of [N.p, ...N.ene.filter(x => x.vec && x != e)]) { if (!x || !viva(x)) continue; const a = x.pos.x - e.pos.x, b = x.pos.z - e.pos.z, u = a * f.x + b * f.z; if (u > .3 && u < d && Math.abs(a * f.z - b * f.x) < .55) return 0; } return W.los(e.chest(), o.chest()) && !hayMuro(e.pos, o.pos); };
pegaV = (p0 => (e, o, dt, C) => {
  const A = armaV(e); if (!A) return p0(e, o, dt, C); const M = e.mu, D = dist2(e.pos, o.pos), y = yawTo(e.pos, o.pos), al = A.al + .35 * ((o.sc || 1) - 1), mie = e.emo?.mie || 0; e.gT = (e.gT ?? rnd(.2, .5)) - dt; M.atr = Math.max(0, (M.atr || 0) - dt);
  if (A.tiro && D > .8 && D < A.tiro && municion(e, A) > 0) { e.turn(y, dt, 9); if (D < 3.2 && !W.blocked(e.pos.x - dirOf(y).x, e.pos.z - dirOf(y).z)) { const f = dirOf(y); e.go(-f.x, -f.z, 1.6, dt); } else e.go(0, 0, 0, dt);
    if (e.gT <= 0) { if (!libreT(e, o)) { e.gT = .4; return NP_.vtir; } const q = N.S.npc[e.vec]; e.gT = rnd(...A.cd); if (A.n < 90) { q.mu_--; q.muT = N.S.t || 0; } const pie = A.fx == 'piedra'; if (pie) NS.play('clic', e.pos, 1.2); else { NS.play('tiro' in NS ? 'tiro' : 'golpe', e.pos); ruido(e.pos, A.fx == 'loco' ? 12 : 18); addFog(e); } e.retV = .16;
      if (rnd() < (A.fx == 'loco' ? .42 : A.fx == 'postas' ? .95 : .86) - mie * .25) golpeV(e, o, A.dm * (A.fx == 'postas' ? clamp(1.35 - D / 9, .4, 1.2) : 1) * rnd(.85, 1.15)); else if (!pie && dist2(e.pos, N.p.pos) < 18) burst(o.pos.clone().add(v3(rnd(-1, 1), rnd(.2, 1.6), rnd(-1, 1))), 8, SPARK, { sp: 4, size: .05 });
      if (A.fx == 'postas' && viva(o) && D < 4.5) EFV.tumba(e, o); if (A.n < 90 && q.mu_ <= 0) vozV(e, A.fx == 'loco' ? ['¡No sale! ¡No sale nada!'] : ['Se acabó lo que se daba.', 'Seco. Ahora, a mano.'], 1.8); } return NP_.vtir; }
  if (M.atr > 0) { const f = dirOf(y); if (!W.blocked(e.pos.x - f.x * .5, e.pos.z - f.z * .5)) e.go(-f.x, -f.z, 3, dt); else e.go(0, 0, 0, dt); e.turn(y, dt, 9); return NP_.guardia; }
  if (D > al) { hacia(e, o.pos, C.val > .5 ? 3.6 : C.val > .25 ? 2.4 : 1.4, dt, 9); return NP_.guardia; } e.turn(y, dt, 12); e.go(0, 0, 0, dt);
  if (e.gT <= 0) { e.gT = rnd(...A.cd) * (1 + mie * .3); e.gd = e.gT; e.gc = !e.gc; golpeV(e, o, (A.tiro ? A.cul : A.dm) * rnd(.85, 1.15) * (1 + (e.emo?.rab || 0) * .35)); if (viva(o) && !A.tiro) EFV[A.fx]?.(e, o, A); }
  const gordo = A.dm > 14 || A.al > 1.8; return e.gT > (e.gd || 1) - .3 ? NP_[gordo ? 'pal1' : e.gc ? 'pal1' : 'a1'] : NP_[gordo ? 'pal0' : e.gc ? 'pal0' : 'a0']; })(pegaV);
Object.assign(NP_, { vtir: P({ hy: -.05, t: [-.08, .25, 0], h: [.02, -.2, 0], ar: [1.52, 0, -.05], er: .08, al: [1.35, 0, .5], el: .7, ll: [.2, -.12], kl: -.25, lr: [-.15, .12], kr: -.2 }) });
/* heridas que siguen: sangre, fuego y sueño */
{ const u0 = eneUpd; eneUpd = (e, dt) => { if (e.atV > 0 && viva(e) && !e.gone && N.md == 'juego' && !e.arr && !e.rd && ['bronca', 'caza', 'rod', 'gol', 'atq', 'alerta'].includes(e.st)) { e.atV -= dt; e.base(dt); if (e.gone) return; e.go(0, 0, 0, dt); e.rig.to(NP_.vjad, 8, dt); e.rig.cur[3] += Math.sin(U.uTime.value * 9) * .01; e.sync(); } else u0(e, dt); if (!(e.sgV > 0) || e.gone || !viva(e) || N.md != 'juego') return; if (e.sgV > 0) { e.sgV -= dt; const h = e.sgF ? 3.2 : 2.4; e.hp -= h * dt; if (e.sgF && rnd() < dt * 14) part(e.pos.x + rnd(-.2, .2), rnd(.5, 1.4), e.pos.z + rnd(-.2, .2), 0, rnd(.6, 1.2), 0, [2, .9, .25], .07, .5, 0); else if (!e.sgF && rnd() < dt * 4) sangra(e.chest(), 3, null, 1); if (e.sgV <= 0) e.sgF = 0; if (e.hp <= 0) { VMON = 1; const h = N.S.muertos; try { mata(e, dirOf(e.yaw), 'c'); } finally { VMON = 0; } N.S.muertos = h; const q = N.S.npc[e.sgB?.vec]; if (q) q.bat = (q.bat || 0) + 1; } } }; }

/* ---------- Lo que sienten ----------
   mie: miedo. rab: rabia. pen: pena. Suben con lo que ven y bajan con el tiempo, con compañía y con techo.
   De ahí sale si se quedan, si corren o si se quedan clavados. */
const AMIGOS = { car: ['jul', 'fer'], jul: ['car'], fer: ['car'], cab: ['rue'], rue: ['cab', 'pra'], pra: ['amp', 'rue'], ine: ['eli'], eli: ['ine', 'mod'], mod: ['qui', 'eli'], qui: ['mod'], cas: ['ans'], ans: ['cas', 'amp'], amp: ['pra', 'ans'], abe: ['sol'], sol: ['abe'], mel: ['via'], via: ['mel'], pro: ['fer'], alc: [] };
const emoV = e => e.emo ||= { mie: 0, rab: 0, pen: 0, t: rnd(.5), vz: 0 };
const VOZEM = {
  muchos: { s: ['Son muchos. Atrás.', 'Con tantos no. Por aquí no.'], n: ['¡Son muchos! ¡Son muchísimos!', '¡No puedo! ¡No puedo, son muchos!'], a: ['¡Vámonos! ¡Vámonos ya, por favor!', 'Contra tantos no se puede. Corre.'] },
  firme: { s: ['Yo de aquí no me muevo.', 'Que vengan.'], n: ['Me quedo. Me quedo. Dios mío, me quedo.'], a: ['No os dejo solos.', 'Hoy no corro.'] },
  rabia: { s: ['Eso lo vas a pagar.', 'Ven. Ven aquí, hijo de perra.'], n: ['¡Era mi amigo! ¡Era mi amigo!', '¡Os odio! ¡Os odio a todos!'], a: ['¡No! ¡A {w} no!', '¿Por qué? ¿Por qué siempre a los buenos?'] },
  pena: { s: ['Descansa, {w}. Ya está.', '{w}. Hablaremos luego.'], n: ['No está muerto. No está muerto, ¿verdad? {w}...', 'Tenía frío, {w}. Siempre tenía frío.'], a: ['Adiós, {w}. Te debo una carta.', 'Alguien tiene que cerrarle los ojos a {w}.'] },
  clavado: { s: ['Las piernas. No me van.'], n: ['No me muevo. Si no me muevo no me ve.'], a: ['No puedo. No puedo moverme.'] },
  bien: { s: ['Bien pegado.', 'Uno menos.'], n: ['¿Está muerto? ¡Está muerto!', 'Lo has hecho. ¡Lo has hecho!'], a: ['Menos mal que estabas tú.', 'Respira. Ya ha pasado.'] } };
const diceE = (e, k, w) => { const E = emoV(e), T = U.uTime.value; if (T < E.vz) return; E.vz = T + 9; vozV(e, [frase(pick(VOZEM[k][TONM[e.vec] || 'a']), { w: w ? nomV(w) : 'él' })], 2.4); };
/* el valor de cada momento: el de siempre, más lo que siente, menos los que son */
function valE(e) { const E = emoV(e), C = CARV[e.vec], A = ARMV[e.vec], am = (e.am || []).filter(a => a[2] && a[0] != N.p && a[1] < 9).length, al = N.ene.filter(o => o != e && o.vec && o.vm && viva(o) && !o.trai && dist2(o.pos, e.pos) < 7).length + (dist2(e.pos, N.p.pos) < 7 && !teTeme(e) && viva(N.p) ? 1.6 : 0); return clamp(C.v0 + E.rab * .6 - E.mie * .5 + (A?.tiro && A.n < 90 && municion(e, A) > 0 ? .12 : 0) + al * .07 - Math.max(0, am - 1 - al * .6) * .2, 0, 1); }
for (const id in CARV) CARV[id].v0 = CARV[id].val;
{ const u0 = vecUpd; vecUpd = (e, dt) => {
  const C = CARV[e.vec], E = emoV(e), S = N.S; if (!C || C.fijo || !viva(e) || N.md != 'juego') return u0(e, dt); const T = U.uTime.value, M = e.mu, h = e.hp;
  if (['pelea', 'sigue', 'huye', 'pideA'].includes(e.vm) || (e.am || []).length) armaV(e); else if (e.rig.gunK && ARMV[e.vec] && !['nhacha', 'npico', 'nmazo'].includes(e.rig.gunK) && ['casa', 'templo'].includes(e.vm) && M && M.t > 6) e.rig.setGun(null);
  if ((E.t -= dt) <= 0) { E.t = .5; const am = (e.am || []).filter(a => a[2] && a[0] != N.p && viva(a[0])), gr = am.some(a => a[0].K.elit || a[0].K.jefe || a[0].kind == 'emud'), ac = dist2(e.pos, N.p.pos) < 7 && viva(N.p) && !teTeme(e), cob = 1.25 - C.v0; if (am.length) E.mie += (.035 * am.length + (gr ? .12 : 0)) * cob * (ac ? .55 : 1); else E.mie -= (.018 + (abrigo(e.pos) ? .025 : 0) + (ac ? .02 : 0)); if (E.hp && e.hp < E.hp - 1) { E.mie += .22 * cob; if (C.v0 > .5) E.rab += .12; } E.hp = e.hp; E.rab -= .006; E.pen -= .002; for (const k of ['mie', 'rab', 'pen']) E[k] = clamp(E[k], 0, 1);
    const v = valE(e); E.v = v; const lib = !['presa', 'huye', 'pideA', 'cura', 'pose', 'templo'].includes(e.vm);
    if (lib && am.length > 2 && v < .28 && !(M?.que_ > T)) { M.que_ = T + 10; diceE(e, 'muchos'); huyeV(e, am[0][0]); }
    else if (lib && am.length > 1 && v > .6) diceE(e, 'firme');
    else if (lib && am.length && E.mie > .8 && C.v0 < .3 && !E.cl && rnd() < .06) { E.cl = 1.8; diceE(e, 'clavado'); }
    if (am.length) E.lu = 1; else if (E.lu && !am.length && lib) { E.lu = 0; if (ac && rnd() < .5) diceE(e, 'bien'); } }
  if (E.cl > 0) { E.cl -= dt; e.base(dt); if (e.gone) return; e.go(0, 0, 0, dt); e.rig.to(NP_.vtap, 9, dt); e.rig.cur[3] += Math.sin(T * 33) * .03; e.sync(); if (E.cl <= 0) E.cl = 0; return; }
  /* el duelo: si no hay peligro, se arrodilla junto al suyo */
  if (E.due) { const Q = E.due; Q.t -= dt; if (Q.t <= 0 || (e.am || []).some(a => a[2]) || !['casa', 'busca', 'sigue', 'pena'].includes(e.vm)) { E.due = null; if (e.vm == 'pena') ponM(e, 'casa'); } else { const D = dist2(e.pos, Q.p); e.vm = 'pena'; e.base(dt); if (e.gone) return; const v = dist2(e.pos, N.p.pos) < NU.uNF.value.y + 3; e.rig.root.visible = e.rig.shadow.visible = v; let ps = NP_.vsig; if (D > 1.4) { if (mudaVa(e, Q.p, 2, dt, { r: 1.3, g: 7 }) < 0) Q.t = 0; } else { e.go(0, 0, 0, dt); e.turn(yawTo(e.pos, Q.p), dt, 4); ps = NP_.vesc; if (!Q.d) { Q.d = 1; Q.t = 9; E.vz = 0; diceE(e, 'pena', Q.w); NS.play('solloza', e.pos, .7); } } const [a, b] = e.local(); e.rig.to(e.loco(ps, a, b, dt, .62), 6, dt); e.sync(); if ((Q.am = (Q.am || 0) - dt) <= 0) { Q.am = .5; e.am = mira_V(e); } return; } }
  const v1 = C.val; C.val = E.v ?? C.v0; try { u0(e, dt); } finally { C.val = v1; }
  if (E.mie > .45 && !e.gone && ['casa', 'sigue', 'busca', 'pelea'].includes(e.vm)) { e.rig.cur[3] += Math.sin(T * 29 + e.seed) * .014 * E.mie; e.rig.cur[6] += Math.sin(T * 23) * .01 * E.mie; }
}; }
/* ver morir a alguien los cambia: a unos les da miedo, a otros rabia, y al que lo quería, las dos cosas */
{ const m0 = mata; mata = (e, d, t) => { const v = viva(e), id = e.vec; m0(e, d, t); if (!v || viva(e) || !id || !CARV[id] || N.md != 'juego') return; const p = v3(e.pos.x, 0, e.pos.z); for (const o of N.ene) { if (!o.vec || o == e || !o.vm || !viva(o) || CARV[o.vec]?.fijo || !CARV[o.vec]) continue; const D = dist2(o.pos, e.pos); if (D > 18 || D > 4 && !W.los(o.chest(), e.chest())) continue; const E = emoV(o), am = (AMIGOS[o.vec] || []).includes(id), c = CARV[o.vec].v0; E.mie = clamp(E.mie + .4 * (1.1 - c), 0, 1); E.pen = clamp(E.pen + (am ? .9 : .35), 0, 1); E.rab = clamp(E.rab + (am ? .8 : .2 * c), 0, 1); if (am || rnd() < .35) { E.due = { p, w: id, t: 40 }; } if (am) { E.vz = 0; luego(.9, () => { if (viva(o) && N.md == 'juego') diceE(o, 'rabia', id); }); } } }; }
/* si le pasa algo a quien quieren, van */
{ const h0 = huyeV; huyeV = (e, de) => { h0(e, de); if (!de || de == N.p) return; for (const o of N.ene) if (o.vec && o != e && ['casa', 'sigue', 'busca'].includes(o.vm) && viva(o) && (AMIGOS[o.vec] || []).includes(e.vec) && dist2(o.pos, e.pos) < 16) { const E = emoV(o); E.rab = clamp(E.rab + .45, 0, 1); if (valE(o) > .4) { o.mu.obj2 = de; ponM(o, 'pelea'); vozV(o, [`¡${nomV(e.vec).split(' ').at(-1)}! ¡Voy!`, '¡Déjalo en paz!'], 1.8); } } }; }
/* en el cuaderno, con qué se defiende */
{ const p0 = pintaV; pintaV = () => { p0(); const A = VES && ARMV[VES], q = VES && N.S.npc[VES], p = $('nvd').querySelector('p.q'); if (A && p && !q.m && ((q.i || 0) > 0 || q.sig)) p.append(` ${A.rol}.`); }; }

/* ---------- Ahora no ----------
   Con algo cerca nadie se para a charlar: ni de su vida, ni de órdenes, ni de vendas. */
const PASP = ['quieta', 'reza', 'come', 'falsa', 'cola', 'proc', 'llora', 'observa', 'bajo', 'colg', 'mira', 'npc', 'huye', 'tirado'];
function peligroH(e) { const p = N.p; if (N.jefe && viva(N.jefe) && N.jefe.st != 'falsa') return 1; if (['pelea', 'huye', 'pideA', 'presa', 'escond'].includes(e.vm)) return 1; const L = sanV() && (enSan(e.pos) || enSan(p.pos)); if (L) return 0;
  return N.ene.some(o => { if (!viva(o) || o == e || o.eco || o.inm || o.gone || o.viv && !(o.st == 'caza')) return false; const d = Math.min(dist2(o.pos, e.pos), dist2(o.pos, p.pos)); if (PASP.includes(o.st)) return !o.viv && d < 5.5 && !o.ocu && ['quieta', 'come', 'observa', 'llora'].includes(o.st) && W.los(o.chest(), e.chest()); return d < 7 || d < 16 && (W.los(o.chest(), p.chest()) || W.los(o.chest(), e.chest())); }) ? 1 : 0; }
const AHORA = { s: ['Luego. Ahora mira al frente.', 'Ahora no. Primero eso.', 'Cuando dejen de moverse, hablamos.'], n: ['¡Chsss! ¡Que nos oyen!', '¡Ahora no! ¡Ahora no, por Dios!', '¿Hablar? ¿Ahora? ¿Tú los has visto?'], a: ['Después. Si hay después, después.', 'Aquí no. Quítamelos de encima y te cuento lo que quieras.', 'No puedo pensar con eso ahí.'] };
{ const h0 = habla; habla = (id, mis) => { const e = N.ene.find(e => e.vec == id && viva(e)); if (mis || N.md != 'juego' || !e || !e.vm && !SUELT[id]?.(N.S) || CARV[id]?.fijo && !N.jefe || !peligroH(e)) return h0(id, mis); N.vozT = 0; e.turn?.(yawTo(e.pos, N.p.pos), .1, 9); NS.play('murmura', e.pos, .5); vozV(e, AHORA[TONM[id] || 'a'], 2.2); }; }

/* ---------- Las crías ----------
   Lo que sale de dentro de los grandes revienta con cualquier golpe, de quien sea, esquive o no. */
{ const h0 = herir; herir = (e, dm, t, d, o) => { const c = e.K.cri && viva(e) && !e.eco && !e.inm && dm > 0; h0(e, dm, t, d, o); if (c && viva(e)) mata(e, d || dirOf(e.yaw + Math.PI), t); }; }
