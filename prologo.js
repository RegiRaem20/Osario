'use strict';
/* OSARIO — El principio. Simón reza en La Olvidada y el padre le encarga dos cosas: las seis llaves de la Puerta y la gente que quede.
   Todo lo que dice es verdad. Quien haya acabado una partida lo oirá de otra manera: es el único que no echa vaho. */

/* ---------- La escena ---------- */
const PRO = { x: -58, z: 76.2, q: null };
/* de rodillas, a su aire: la rutina de las escenas lo pondría de pie en cada imagen */
function rezaS(k = 1, alza = 0, lado = 0) { const p = N.p, c = p.rig.cur, A = NP_.reza, B = NP_.calma, T = U.uTime.value, w = smooth(clamp(k, 0, 1)); for (let i = 0; i < c.length; i++) c[i] = lerp(B[i], A[i], w); c[6] = lerp(lerp(B[6], -.5, w), .3, alza); c[7] += lado; c[3] += Math.sin(T * 1.5) * .014; c[6] += Math.sin(T * 1.5 + .6) * .012; p.pos.set(PRO.x, 0, PRO.z); p.sync(); }
intro = () => {
  const S = N.S, p = N.p, nic = N.ene.find(e => e.vec == 'nic' && viva(e)), arma = p.har, ax = PRO.x, z = PRO.z, C = v3(ax + 1.25, 0, z + .95), h = 1.6, gente = [], Y = yawTo(v3(), v3(0, 0, 1));
  G.fin = 1; G.fade = 0; COLA_DE.length = 0; GUI.and = 0; GUI.pt = 0; N.luz = 0; N.zo = 'La Olvidada'; p.pos.set(ax, 0, z); p.yaw = CAM.yaw = Y; p.set('lee'); p.rig.setGun(null); S.fl.mis = 1; S.fl.sant = 1;
  const den = on => { N.den = on ? 'sn' : null; N.int = on; }, sit = (x, zz, y, ps, v = 0) => { if (!nic) return; nic.pos.set(x, 0, zz); nic.y = 0; nic.yaw = y; nic.vm = 'pose'; nic.poseV = ps; nic.velV = v; nic.sync(); }, NIC = 'PADRE NICANOR', habl = () => nic && NS.play('murmura', nic.pos, .6), junto = ps => sit(C.x, C.z, yawTo(C, p.pos), ps), resp = () => { if (rnd() < .035) vaho(p, 4, .5); };
  if (nic && nic.mu) nic.mu.sp = null; sit(ax - 3.4, z + 4.2, Math.PI, 'calma');
  corte([
    /* fuera: la única lámpara de la calle, y tres que miran la puerta sin acercarse */
    { d: 4.8, c: [v3(-52.6, 1.1, 49.4), v3(-57.4, 3.2, 60), v3(-54.4, 1.4, 51.4), v3(-58, 2.6, 60), 58, 50], on() { den(0); for (const [x, zz, k] of [[-60.6, 55.6, 'nesp'], [-57.3, 54.7, 'nesp'], [-55.2, 56.2, 'nvi']]) { const e = crea(KIND[k] ? k : 'nesp', x, zz, yawTo(v3(x, 0, zz), v3(SNP.x, 0, 60))); if (e) { e.st = 'falsa'; e.poseF = NP_.esp; gente.push(e); } } rotulo('Santa Cal'); NS.play('campana' in NS ? 'campana' : 'toque', v3(-58, 8, 60)); }, up() { rezaS(); } },
    { d: 5, c: [v3(ax + .9, 2.7, 63.4), v3(ax, 1.5, 78), v3(ax + .4, 1.9, 68.4), v3(ax, 1.1, 78), 56, 46], on() { den(1); quitaM(gente); PRO.q = 0; }, up(t) { rezaS(); if (t > 1.8 && !PRO.q) { PRO.q = 1; NS.play('llama', v3(ax, 0, 61), .9); } } },
    { d: 5, c: [v3(ax + .62, .92, z + 1.75), v3(ax, 1.02, z), v3(ax + .42, .98, z + 1.35), v3(ax, 1.08, z), 46, 38], on() { NS.play('pasosL', v3(ax - 2, 0, z + 3)); gesto('scer', 4, 3); }, up() { rezaS(); resp(); }, tx: [NIC, 'Termina, hijo. Aquí dentro no hay prisa. La prisa se ha quedado en la calle.', 4.6] },
    { d: 5.8, c: [v3(ax - 2.3, 1.15, z + 2.3), v3(ax + .5, 1.15, z + .5), v3(ax - 1.9, 1.3, z + 1.9), v3(ax + .7, 1.3, z + .7), 52, 44], on() { const a = v3(C.x + 1.5, 0, C.z + 1.5); sit(a.x, a.z, yawTo(a, C), 'calma', .95); habl(); }, up(t) { if (nic && nic.velV && dist2(nic.pos, C) < .16) junto('calma'); rezaS(1, smooth(clamp((t - 2.6) / 1.2, 0, 1)), 0); resp(); }, tx: [NIC, 'A los de ahí fuera no se les acaba nunca. Salen de la Puerta, la del norte. Al mal hay que ir a buscarlo a su casa.', 5.4] },
    { d: 5.8, c: [v3(3.4, 1.1, PZ + 15), v3(0, 3.3, PZ), v3(1.8, 1.4, PZ + 11), v3(0, 3.1, PZ), 58, 48], on() { den(0); junto('tha1'); NS.play('mega', v3(0, 0, PZ), .5); }, up() { rezaS(1, 1); }, tx: [NIC, 'Hacen falta seis llaves. No busques hierro, Simón. Son seis caras, así de pequeñas, y lloran.', 5.4] },
    { d: 5, c: [v3(ax - .55, 1.42, z - .5), v3(C.x, h - .06, C.z), v3(ax - .2, 1.46, z - .1), v3(C.x, h - .04, C.z), 42, 35], on() { den(1); junto('tha1'); habl(); }, up() { rezaS(1, 1); }, tx: [NIC, 'Una acabó en la Casa de Socorro, al norte de esta calle. Por las otras pregunta, que alguien sabrá.', 4.6] },
    { d: 5.2, c: [v3(ax + .5, 1.2, z + 1.35), v3(ax, 1.12, z), v3(ax + .36, 1.2, z + 1.08), v3(ax, 1.14, z), 42, 34], on() { junto('tha2'); gesto('csim', 5, 3); }, up() { rezaS(1, 1); resp(); }, tx: [NIC, 'Abres con las seis, cruzas y acabas con los cinco que la sostienen. Es la única manera de que esto termine.', 4.8] },
    { d: 6, c: [v3(-52.2, 1.5, 78.4), v3(-60, .8, 70), v3(-54.6, 1.7, 78.8), v3(-63, .8, 68), 56, 50], on() { junto('alza'); habl(); }, up() { rezaS(1, 1); }, tx: [NIC, 'Y otra cosa. Ahí fuera queda gente viva. Tráemela. Todas las almas que puedas, Simón. Aquí hay sitio para todas.', 5.6] },
    { d: 5.6, c: [v3(ax - 1.9, 1.35, z - 1.7), v3(ax + .5, 1.35, z + .4), v3(ax - 1.5, 1.55, z - 1.4), v3(ax + .55, 1.5, z + .45), 50, 42], on() { junto('calma'); NS.play('tela'); }, up(t) { const u = clamp(t / 1.5, 0, 1); rezaS(1 - u, 1 - u); if (u >= 1) { const c = p.rig.cur; c[6] += -.1 * Math.max(0, Math.sin((t - 1.8) * 5)) * (t > 1.8 && t < 3.1 ? 1 : 0); p.sync(); } resp(); }, tx: [NIC, 'Anda, ve. Yo dejo la lámpara encendida. ¿Has cenado? ...Bueno. A la vuelta.', 5] }
  ], () => {
    quitaM(gente); den(1); N.sanD = 1; const A = SA(); A.ent = 1; if (!A.v.includes('primera')) A.v.push('primera'); N.escN = 0;
    if (nic) { nic.velV = 0; sit(ax, z + 2.2, Math.PI + Y, 'calma'); ponM(nic, 'templo'); nic.mu.sp = null; nic.mu.tt = 0; }
    p.rig.setGun(arma); p.set('libre'); p.vz = 0; p.vel.set(0, 0, 0); p.pos.set(ax, 0, 67.4); W.push(p.pos, .45); p.yaw = CAM.yaw = Y + Math.PI; CAM.pitch = -.06; N.pcam = 0; N.md = 'juego'; sabe('f2', 1); guarda(); hud(1); lock();
  });
};

/* ---------- El altavoz no sabe que estás ahí hasta que sales ----------
   Y la lámpara se enciende al salir: dentro hay velas. */
{ const m0 = miraM; miraM = dt => { const S = N.S; if (S?.fl.mis && !S.fl.sal1 && !S.esp) { if (N.den == 'sn' || N.md == 'cine') return; S.fl.sal1 = 1; if (!N.luz && !N.apa) { N.luz = 1; NS.play('luz'); hud(1); } } m0(dt); }; }

/* ---------- Lo que queda por hacer ---------- */
{ const o0 = objetivo; objetivo = S => S.fl.mis && !S.esp && !S.fl.pvis && !S.fl.jefe && !S.fl.fila && !CARAS6(S) && (S.sab || []).every(k => k == 'f2') ? ['Faltan las seis caras que abren la Puerta del norte. Una acabó en la Casa de Socorro, al norte de La Olvidada.', faltan(S).find(q => q[0] == 'f2')?.[3] || [0, -65]] : o0(S); }
HILO.unshift(['Qué te ha pedido el padre', [
  [S => S.fl.mis, S => { const n = CARAS6(S); return `Reunir las seis caras, que son las llaves de la Puerta. ${n > 5 ? 'Las tienes todas.' : n ? `Llevas ${n}.` : 'No tienes ninguna.'}`; }],
  [S => S.fl.mis, 'Cruzar la Puerta y acabar con los cinco que la sostienen.'],
  [S => S.fl.mis, S => { const n = salvR(S); return `Llevar a La Olvidada a quien siga vivo. ${n > 1 ? `Han llegado ${n}.` : n ? 'Ha llegado uno.' : 'No ha llegado nadie.'}`; }],
  [S => S.fl.cura || S.fl.curaV, 'Las caras y la gente. Lo quería todo junto, y lo quería él.']]]);

/* ---------- El cura ya se ha presentado ---------- */
{ const V = VEC.nic, L0 = V.L, o0 = V.ops, N1 = ['¿Todavía aquí? Mejor. Con los nervios no te lo dije: soy Nicanor. Fui cura, y lo sigo siendo los días que me acuerdo.']; let A = null, B = null;
  V.L = S => { const L = L0(S); if (!S.fl.mis || S.npc.nic.fa !== 0) return L; if (A != L) { A = L; B = [N1[0], ...L.slice(1)]; } return B; };
  V.ops = S => { const o = o0(S), n = CARAS6(S); if (S.fl.mis && !S.esp && n < 6) o.push(['Que te repita el encargo', 'Las llaves y la gente', () => diV('nic', `${n ? `Llevas ${n} de las seis caras. Las que faltan` : 'Las seis caras. Una fue a la Casa de Socorro, al norte de esta calle, y las demás'} las guarda el pueblo: pregunta a quien respire. Con las seis se abre la Puerta, al norte. Cruzas y acabas con los cinco.\n\nY la gente, Simón. Tráemela. No la dejes para luego. Por cada uno que entre, la lumbre te dará ceniza.`)]); return o; }; }

/* ---------- Cada alma, su ceniza ----------
   Se cobra dentro de La Olvidada y una sola vez por vecino, venga contigo o por su cuenta. Cuantos más hay ya, más vale el siguiente.
   Quien llegó mientras estabas fuera, o en una partida anterior a esto, se cobra al entrar. */
const cenAlma = n => 250 + 50 * n; let almT = 0;
{ const d0 = dir; dir = dt => { d0(dt); const S = N.S, p = N.p; if (N.md != 'juego' || N.den != 'sn' || N.jefe || !viva(p) || (almT -= dt) > 0) return; almT = .3;
  const id = Object.keys(S.npc).find(k => k != 'nic' && VEC[k] && S.npc[k].san && !S.npc[k].m && !S.npc[k].alm); if (!id) return; S.npc[id].alm = 1; S.almN = (S.almN || 0) + 1; almT = 1.3;
  const e = N.ene.find(e => e.vec == id && viva(e)); cobra(cenAlma(S.almN), e && dist2(e.pos, p.pos) < 24 ? e.chest() : v3(-58, 1.2, 79)); NS.play('brasa', e?.pos); hud(1); guarda(); }; }
