'use strict';
/* OSARIO — la Duodécima: historia de la mazmorra
   La ciudad se quedó sin sal. Bajo ella hay algo tumbado, y cinco cristales lo tienen cosido al suelo. */
const CAST = [
  { name: 'Kessler', v: 0, mean: 1, last: 'Dile a mi hija... que la muralla aguanta.', join: 'Esto no nos hace amigos, Roa.', take: 'Lo siento, Roa. Mi hija primero.' },
  { name: 'Vidal', v: 3, mean: 1, last: 'Me tocaba subir a mí.', join: 'Kessler me va a matar por esto.', take: 'Este sale conmigo.' },
  { name: 'Baroja', v: 6, mean: 1, last: 'No me dejéis con la cal.', join: 'Vale. Ahora trabajo para ti.', take: 'Llega tarde, sargento.' },
  { name: 'Dahl', v: 4, fr: 1, last: 'Ya la oigo, sargento. Es mi madre.', join: 'Le debo otra, sargento.' },
  { name: 'Sela', v: 5, fr: 1, last: 'Cada once días... Apúntalo. Que alguien lo apunte.', join: 'Si salimos de esta, léete mi informe.' }
];
const PISO = ['La Boca', 'La Garganta', 'Las Costillas', 'El Pulmón', 'El Corazón'];
const MEMO = [
  ['Descenso uno. El primer cristal, clavado en la lengua. Ha dejado de hablar.', 'Eso es una grabación. ¿De quién?'],
  ['Descenso uno. El segundo, en la garganta. Traga, pero ya no grita.', 'Conozco esa voz.'],
  ['El tercero, entre dos costillas. No es una veta. Está tumbado, y lo estamos cosiendo al suelo.', 'Y nosotros le quitamos los puntos.'],
  ['El cuarto. Si alguien los saca, se levanta. Que lo escriban arriba, bien grande.', 'Arriba lo sabían.'],
  ['El quinto. Aquí el sargento Bruno Roa. Yo no salgo de esta. Que Tobías no baje a buscarme.', 'Es mi voz.']
];
const UNI = ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'], DEC = { 4: 'cuarenta', 5: 'cincuenta', 6: 'sesenta', 7: 'setenta', 8: 'ochenta', 9: 'noventa' };
const numes = n => n > 99 ? String(n) : DEC[n / 10 | 0] + (n % 10 ? ' y ' + UNI[n % 10] : ''), veces = n => numes(n).replace(/uno$/, 'una');
const descN = () => 40 + Math.max(1, store.get('desc', 1));
const castOf = n => G.run.sols.find(s => s.name == n), vivo = n => { const s = castOf(n); return s && !s.dead; };
const HI = s => s[0].toUpperCase() + s.slice(1);

/* el latido: dos golpes graves, más fuertes cuanto más hondo */
function latido(k = 1) { const g = .35 + .12 * (G.run?.floor || 0); AU.tone('sine', 52, .28, .5 * k * g + .1, { rev: 1 }); shake(.16 * k + g * .12); setTimeout(() => { AU.tone('sine', 41, .45, .6 * k * g + .1, { rev: 1 }); shake(.1 * k); }, 190); }

/* ---------- Puesta en escena ---------- */
const STG = {};
const put = (n, x, z, o = {}) => STG[n] = CINE.actor(n == 'ROA' ? 'roa' : n == 'MAZO' ? 'mazo' : 's' + castOf(n).v, x, z, o.yaw || 0, { pose: POSE.carry, ...o });
/* primer plano de un actor, que mira a cámara hacia -z */
const cu = (n, sd = .7, ds = 2.1, fov = 42) => (t, f) => { const a = STG[n].pos, h = 2.02 * STG[n].sc / 1.17; return [V(a.x + sd - f * .12, h + .02, a.z - ds + f * .18), V(a.x + sd * .12, h - .04, a.z), camera.aspect < 1 ? fov + 14 : fov]; };
const two = (x = 0, z = 31, w = 3.8) => (t, f) => [V(x + 1.5 - f * .5, 1.75, z - w * (camera.aspect < 1 ? 1.3 : 1) + f * .3), V(x, 1.75, z), camera.aspect < 1 ? 62 : 50];
/* encadena frases: cada una empieza cuando acaba la anterior */
function talk(cam, lines, o = {}) { let t = o.t0 ?? .35; const say = lines.map(([w, x]) => { const d = 1 + x.length * .055, r = [t, w, x, d]; t += d + .15; return r; }); return { d: t + (o.t1 ?? .25), cam, say, ...o }; }
const card = (h, p) => { $('card').innerHTML = `<h2>${h}</h2><p>${p}</p>`; $('card').classList.add('on'); }, noCard = () => $('card').classList.remove('on');
const enter = (list, z = 38.4) => { const d = W.doors[0]; addLight(0, 3.4, 27.5, 10, [1.25, .9, .6]); list.forEach((n, i) => put(n, [.7, -1.1, 2.4, -2.8, 4][i], z + [0, .7, 1.4, 1.8, 2.4][i], { walk: 2.4 })); AU.play('door'); return d; };
const stop = () => Object.values(STG).forEach(a => a.walk = 0);
/* fila delante de la puerta: Roa y Mazo en el centro, los demás a los lados */
const fila = () => { let k = 0; for (const n in STG) { const a = STG[n], q = n == 'ROA' ? [.95, 29.4] : n == 'MAZO' ? [-.95, 29.4] : [[2.9, 30.1], [-2.9, 30.1], [0, 31]][k++]; a.walk = 0; a.yaw = 0; a.lookY = 0; a.pos.set(q[0], 0, q[1]); a.sync(); } };
const solos = () => { for (const n in STG) if (n != 'ROA' && n != 'MAZO') STG[n].rig.root.visible = STG[n].rig.shadow.visible = false; };
const doorUp = d => t => { d.m.position.y = Math.min(4.4, t * 3.4); if (t < 1.3) shake(.1); };

function escena(end) {
  const R = G.run, F = R.floor, n = store.get('desc', 1), D = W.doors[0], q = []; for (const k in STG) delete STG[k]; const fin = () => { D.m.position.y = 0; noCard(); end(); };
  const walk = (list, lines, title) => q.push(talk((t, f) => [V(3 - f * 1.4, 1.2 + f * .3, 24.5 + f * .8), V(0, 1.8, 33), camera.aspect < 1 ? 68 : 54], lines, { fi: .7, t0: title ? 2.3 : 1, on() { enter(list); if (title) card(...title); }, up(t) { doorUp(D)(t); if (title && t > 2.1) noCard(); if (t > 3.4) stop(); } }));
  const say = (who, lines, o) => q.push(talk(cu(who, o?.sd), lines, { on() { fila(); D.m.position.y = 0; noCard(); }, ...o }));
  if (!F) {
    if (n == 1) {
      walk(['ROA', 'MAZO', 'Kessler', 'Sela', 'Dahl'], [['BASE', `Duodécima, descenso ${numes(41)}. Anoche se acabó la sal de la muralla sur.`]]);
      say('MAZO', [['MAZO', 'Cinco cristales de sal. Con eso la ciudad aguanta otro año.']], { sd: -.7 });
      say('Kessler', [['KESSLER', 'La puerta se abre una vez por cristal. Quien lo lleva decide quién pasa.'], ['KESSLER', 'Tengo una hija detrás de esa muralla. No voy a ser yo quien se quede.']]);
      say('Sela', [['SELA', 'Late cada once días. Cuando lata, los muertos suben. Moveos antes.']], { sd: -.7 });
      q.push(talk(two(0, 29.4), [['ROA', 'Nadie se queda. En marcha.'], ['MAZO', 'Sargento... ¿has dormido algo?'], ['ROA', 'No me acuerdo.']], { on() { fila(); solos(); STG.ROA.lookY = .5; STG.MAZO.lookY = -.5; } }));
    } else {
      const L = [[['MAZO', '¿Te acuerdas de algo, sargento?'], ['ROA', '¿De qué?']], [['MAZO', 'Esta vez no sueltes el cristal.'], ['ROA', '¿Cómo que esta vez?']], [['ROA', 'Este mecha tiene arañazos por dentro.'], ['MAZO', 'Son tuyos.']], [['ROA', 'He soñado con cal.'], ['MAZO', 'Ya. Siempre me lo cuentas en esta puerta.']], [['MAZO', 'Kessler te va a hablar de su hija.'], ['ROA', '¿Cómo lo sabes?'], ['MAZO', 'Tú escucha como si fuera la primera vez.']]];
      walk(['ROA', 'MAZO', 'Kessler', 'Dahl'], [['BASE', `Duodécima, descenso ${numes(40 + n)}. Cinco cristales. Ya sabéis el camino.`]]); q.push(talk(two(0, 29.4), L[(n - 2) % L.length], { on() { fila(); D.m.position.y = 0; solos(); STG.ROA.lookY = .5; STG.MAZO.lookY = -.5; } }));
    }
    q.push({ d: 2.3, fo: .4, cam: [V(.2, 3, 30.6), V(0, 1.6, 14), V(.3, 2.3, 28), V(0, 1.5, 11), 66, 60], on() { stop(); for (const n in STG) STG[n].rig.root.visible = STG[n].rig.shadow.visible = false; D.m.position.y = 0; AU.play('door'); latido(); card(PISO[0], 'Piso 1 de 5'); } });
  } else {
    const who = [0, 'Sela', 'Kessler', 'Dahl', 'MAZO'][F], ok = who == 'MAZO' || vivo(who), ls = ['ROA', 'MAZO', ...(ok && who != 'MAZO' ? [who] : [])];
    walk(ls, [], [PISO[F], `Piso ${F + 1} de 5`]);
    if (F == 1) { if (ok) say(who, [['SELA', 'En mi informe puse «veta». Mira el techo, Roa. Son vértebras.']]); else say('MAZO', [['MAZO', 'Sela lo escribió en su informe. Late. Le tacharon la palabra.']], { sd: -.7 }); say('ROA', [['ROA', 'Llevamos veinte años quemando esto en las estufas.']]); }
    if (F == 2) { if (ok) { say(who, [['KESSLER', 'Mi hija cumple seis el jueves. No te voy a pedir permiso para subir.']]); say('ROA', [['ROA', 'Ni yo a ti.']]); } else { say('ROA', [['ROA', 'Kessler tenía una hija.']]); say('MAZO', [['MAZO', 'Seis años, el jueves. Alguien tendrá que ir a decírselo.']], { sd: -.7 }); } }
    if (F == 3) { if (ok) { say(who, [['DAHL', 'Mi madre está en esa pared. Respira cuando respiro yo.']]); say('MAZO', [['MAZO', 'No la mires, chaval. Mira al suelo y anda.']], { sd: -.7 }); } else { say('MAZO', [['MAZO', 'Las paredes respiran. Dahl decía que era su madre.']], { sd: -.7 }); say('ROA', [['ROA', 'A mí me llaman por mi nombre.']]); } }
    if (F == 4) { say('MAZO', [['MAZO', `${HI(veces(descN()))} veces hemos llegado a esta puerta, Bruno.`]], { sd: -.7 }); say('ROA', [['ROA', 'Es la primera.']]); say('MAZO', [['MAZO', 'Para ti siempre lo es.']], { sd: -.7 }); }
    q[q.length - 1].fo = .4;
  }
  CINE.play(q, fin);
}

/* ---------- Final ---------- */
let FN = null;
function finEscena() {
  const R = G.run; R.won = true; R.nsol = solN(); R.sols.forEach(s => s.out = G.agents.some(a => a.D == s && a.alive)); bank(); FN = { k: vivo('Kessler') && castOf('Kessler').out, cr: [] }; for (const a of G.agents) a.rig.dispose(); G.agents = []; PL = AL = null; R.f.cr.g.visible = false; W.ring.visible = false; G.goal = null; AU.mus = 1; for (const k in STG) delete STG[k];
  const D = W.doors[0], N = descN(), H = 29.4;
  CINE.play([
    talk((t, f) => [V(3.4 - f, 1.5, H - 5.6), V(0, 1.4, H), camera.aspect < 1 ? 70 : 54], [['BASE', 'Os leemos, Duodécima. Subid los cristales. La puerta ya baja.']], { fi: 1, on() { addLight(0, 3.2, H - 3, 11, [1.2, .9, .7]); put('ROA', .8, H, { pose: POSE.relax }); put('MAZO', -1, H + .3, { pose: POSE.relax }); if (FN.k) put('Kessler', 3, H + 1.2, { pose: POSE.carry }); for (let i = 0; i < 5; i++) { const c = mkCrystal(v3(-2 + i, 0, H - 1.7 - (i % 2) * .5)); c.r.visible = false; c.m.scale.setScalar(.6); c.light.off = i == 2 ? 0 : 1; c.light.c = c.light.c.map(v => v * .35); FN.cr.push(c); } } }),
    ...(FN.k ? [talk(cu('Kessler', -.7), [['KESSLER', 'Ya está, Roa. Nos vamos a casa.']])] : []),
    talk(cu('MAZO', -.7), [['MAZO', 'Tú no, Bruno. La sal de la puerta te deshace. Ya lo hemos probado.']], { on() { STG.MAZO.lookY = -.3; } }),
    talk(cu('ROA'), [['ROA', '¿Cuántas veces?']], { on() { STG.ROA.lookY = .3; } }),
    talk(cu('MAZO', -.7, 1.8), [['MAZO', `${HI(veces(N - 1))}. Te moriste en la primera, clavando estos cristales. La cal te devuelve cada once días.`], ['MAZO', 'Y yo bajo contigo, porque nunca te acuerdas y alguien tiene que contártelo.']]),
    talk((t, f) => [V(-2.6 + f * .6, .9, H - 4.6), V(.2, 1.7, H), camera.aspect < 1 ? 70 : 56], [['ROA', 'Si los subís, se levanta.'], ['MAZO', 'Si no, la muralla cae en once días. Elige tú. Siempre me toca a mí.']], { on() { latido(1.6); }, keep: 1 })
  ], () => { G.mode = 'end'; G.fade = 1; $('fina').querySelector('span').textContent = 'La ciudad aguanta un año. Debajo, él se levanta.'; show('fin'); });
}
function finElige(k) {
  const D = W.doors[0], H = 29.4, r = STG.ROA, m = STG.MAZO; show(null); G.fade = 1; store.set('fin', { ...store.get('fin', {}), [k]: 1 }); for (const o in STG) delete STG[o]; const N = descN();
  const base = () => { put('ROA', .8, H - (k == 'b' ? .4 : 1.6), { pose: POSE.relax }); };
  const A = [
    talk((t, f) => [V(3.2, 1.6, H - 5.4), V(-.2, 1.7, H + 1), camera.aspect < 1 ? 70 : 54], [['MAZO', 'Hasta dentro de once días, sargento.']], { on() { base(); put('MAZO', -1, H + .3, { yaw: Math.PI, walk: 1.5 }); if (FN.k) put('Kessler', 2.6, H + 1, { yaw: Math.PI, walk: 1.5 }); FN.cr.forEach(c => { c.g.visible = false; c.light.off = 1; }); AU.play('door'); }, up(t) { D.m.position.y = Math.min(4.4, t * 2.6); } , t1: .9 }),
    talk(cu('ROA'), [['ROA', 'Tobías. La próxima vez no me lo cuentes.']], { on() { D.m.position.y = 0; AU.play('door'); ['MAZO', 'Kessler'].forEach(o => { if (STG[o]) STG[o].rig.root.visible = STG[o].rig.shadow.visible = false; }); } }),
    { d: 6.2, fo: 1.2, keep: 1, cam: (t, f) => [V(.8 - f * .6, 2.4 + f * 1.6, H - 5 - f * 5), V(.8, 1.4, H - 1), 56], on() { this.b = 0; }, up(t) { const b = [.4, 1.5, 2.4, 3.1, 3.6, 4, 4.3, 4.6, 4.8, 5][this.b]; if (b && t > b) { this.b++; latido(1 + this.b * .25); burst(v3(rnd(-4, 4), 4.5, H - rnd(1, 7)), 14, DUST, { sp: 2, size: .16 }); STG.ROA.lookY = rnd(-.6, .6); } if (t > 3.4 && !this.c) { this.c = 1; card(`Descenso ${numes(N + 1)}`, 'Faltan once días'); } } }
  ], B = [
    talk((t, f) => [V(2.8, 1.1, H - 4.4), V(.4, 1.5, H - .6), camera.aspect < 1 ? 70 : 54], [['ROA', 'Llévate a la gente lejos de la muralla. Tenéis once días.'], ['MAZO', '¿Y tú?'], ['ROA', 'Yo ya estaba muerto, Tobías.']], { on() { base(); put('MAZO', -1.3, H + .3, { pose: POSE.relax, lookY: -.4 }); FN.cr.forEach((c, i) => c.g.position.set(-1.6 + i * 1.2, 0, H - 1.9)); } }),
    { d: 4.8, cam: (t, f) => [V(-2.4 + f * 1.4, 1, H - 4.8), V(.6, 1.1, H - 1), camera.aspect < 1 ? 72 : 56], on() { this.b = 0; STG.ROA.k = 22; if (STG.ROA.rig.gun) STG.ROA.rig.gun.visible = false; }, up(t) { const i = Math.floor(t / .9), g = t % .9; STG.ROA.pose = i > 4 ? POSE.relax : g < .5 ? E0.ov : E0.ham; if (i < 5) STG.ROA.pos.x = -1.6 + i * 1.2; if (i < 5 && g > .55 && this.b <= i) { this.b = i + 1; const c = FN.cr[i]; c.g.position.y = -.85; AU.play('boom'); AU.play('perfect'); shake(.9); burst(c.g.position.clone().setY(.3), 40, [[1.3, .4, 1.1], [1, 1, 1]], { sp: 7, up: 2, size: .12 }); popLight(c.g.position.clone().setY(1), 12, [2.2, .8, 1.9], .3); } } },
    talk((t, f) => [V(4.2 - f * .4, 2, H - 2.4 + f * .3), V(3.2, 1.98, H - .4), camera.aspect < 1 ? 56 : 42], [['ROA', 'Firmado.']], { t0: .8, t1: 2, on() { STG.ROA.pose = POSE.relax; STG.ROA.yaw = -.9; STG.ROA.k = 5; latido(.5); }, up(t) { if (t > 2.3) { if (Math.random() < .8) burst(v3(STG.ROA.pos.x + rnd(-.5, .5), rnd(.2, 2.3), STG.ROA.pos.z), 4, [[1, 1, 1], [.9, .88, .8]], { sp: 1.6, up: 1.2, size: .1, g: -.5 }); } if (t > 3.4 && !this.c) { this.c = 1; STG.ROA.rig.root.visible = STG.ROA.rig.shadow.visible = false; burst(v3(STG.ROA.pos.x, 1.2, STG.ROA.pos.z), 90, [[1, 1, 1], [.9, .88, .8]], { sp: 3, up: 2, size: .14, life: 1.6, g: -.4 }); } } }),
    talk(cu('MAZO', -.6, 2.2), [['MAZO', 'Descanse, sargento.']], { t0: 1.2, t1: 1.4 }),
    { d: 4.4, fo: 1.4, keep: 1, cam: [V(0, 1.6, H - 6), V(0, 1.2, H), V(0, 2.6, H - 8), V(0, 1, H), 56, 60], on() { card('Silencio', 'El latido se ha parado'); } }
  ];
  CINE.play(k == 'a' ? A : B, () => { D.m.position.y = 0; noCard(); if (k == 'b') store.set('desc', 0); G.fade = .25; finPanel(k, N); });
}
function finPanel(k, N) {
  const R = G.run; G.mode = 'end'; $('rwh').textContent = k == 'a' ? 'Un año más' : 'Once días';
  $('rwt').textContent = k == 'a' ? `La muralla sur tiene sal para doce meses. Debajo de la ciudad, algo muy grande apoya la primera mano en el suelo. Al undécimo día la base apunta el descenso ${numes(N + 1)}. Tú no recuerdas ninguno.` : 'La muralla cayó al undécimo día. Nadie vino a cruzarla: los muertos se habían quedado quietos. Una vez al año Tobías Mazo lleva una placa con tu nombre a la boca del pozo y vuelve a casa antes de que anochezca.';
  $('rws').innerHTML = CAST.map(c => { const s = castOf(c.name); return `<dt>${c.name}</dt><dd>${s.out ? 'salió con vida' : 'cayó en ' + PISO[s.fl ?? R.floor]}</dd>`; }).join('') + `<dt>Civiles salvados</dt><dd>${R.civ}</dd><dt>Sal ganada</dt><dd>${R.sal}</dd>`; show('rwin');
}
/* al coger el cristal suena lo que guarda dentro */
function memoria(F) { const m = MEMO[F], S = store.get('mem', []); if (!S.includes(F)) store.set('mem', [...S, F]); subQ.length = 0; subT = Math.min(subT, .05); subQ.push(['CRISTAL', m[0]], ['ROA', m[1]]); }
