'use strict';
/* OSARIO — El locutor. Una voz grabada, la misma en todos los aparatos, y mucho menos parlanchina: dice dónde ha visto a la gente, quién ha muerto y lo que haces tú.
   Las frases van a trozos, como en las estaciones: el nombre y el sitio se pegan donde toca. Los trozos salen de trozosV, y la grabación se hace con esa misma función. */

/* ---------- El ritmo ---------- cuánto tiene que faltar para el siguiente turno, según la urgencia: 4 muertes y jefes, 1 lo que puede esperar */
const PAUSA = [0, 0, 18, 34, 999], CADA = () => rnd(46, 66);
/* lo que ya no se comenta */
for (const c of ['nada', 'entra_', 'tumbas', 'banco', 'corta', 'llaman', 'llamanV', 'abre_', 'riña', 'venda', 'tiro', 'lee', 'plano', 'arma', 'fuerte', 'pared', 'patada', 'oscuro', 'mira', 'cuarto', 'telefono', 'nieve', 'apaga', 'pudre', 'vuelve', 'parto', 'porton', 'rato', 'portN', 'pierde', ...Object.values(ZONM)]) delete MG[c];
Object.assign(MG, {
  visto: ['He visto a {n} {z}. No le he dicho nada. Me gusta mirar.', '{n} anda {z}. Que lo sepa quien tenga que saberlo.', 'Movimiento {z}. Es {n}. Pisa flojito, como si sirviera de algo.', 'Se ha visto a {n} {z}. Con vida. Lo aclaro porque sorprende.', 'Simón, {n} está {z}. Tú verás. Ellos también lo están oyendo.', 'Por si a alguien le interesa: {n}, {z}. Y va sin compañía.', 'Localizado{o}: {n}, {z}. A ver quién llega antes.', 'Tengo a {n} {z}. Mira mucho hacia atrás. Hace bien.'],
  vistoC: ['Hay alguien en casa. {n}, {z}. Ha echado el cerrojo. Qué ternura.', '{n} sigue {z}, a oscuras, pensando que no se nota.', 'Oigo respirar {z}. Es {n}. Respira por la boca.', '{n} no sale. Está {z}. Habrá que entrar.', 'Simón, si buscas a {n}, está {z}. Llama con cuidado. No le queda mucho susto.'],
  vistoE: ['{n} cree que está escondid{o} {z}. No le quitemos la ilusión.', 'Alguien aguanta la respiración {z}. Es {n}. Llevo contados cuarenta segundos.', 'Frío, frío. Templado. {n}, {z}. Caliente.', 'No miren {z}. Repito: no miren. {n} se va a dar cuenta.'],
  burla: ['Simón, te estoy mirando. Andas como si supieras adónde vas.', '¿A cuántos has salvado hoy, leñador? No, no me lo digas. Los tengo apuntados.', 'Con lo grande que eres y lo poco que sirves.', 'Leñador, ¿tú crees que saldrás de aquí? Yo también lo creí.', 'Te tiembla la mano, Simón. La del hacha. La buena.', 'Podrías decir algo. Una palabra. Nadie te ha oído pedir perdón.', 'Sigue andando, Simón. Me gusta cuando crees que vas a alguna parte.', 'Hay quien reza por ti. Ha empezado a rezar más bajo.'],
  perdido: ['Lo han perdido. Lo tenían al lado y lo han perdido. Inútiles.', 'Eso es, Simón. Escóndete. Como aquel lunes.', 'Han dejado de buscarlo. Yo no.', 'No lo encuentran. Yo oigo cómo tragas saliva desde aquí.', 'Muy bien, leñador. Quietecito y a oscuras. Eso se te da bien.'],
  escapa: ['¡Corre, leñador, corre! ¡Con el hacha en la mano y corre!', 'Huye. El hombre del hacha huye. Que conste en acta.', 'Se ha ido corriendo. ¡Volved, que se va!', 'El valiente ha doblado la esquina. Sin despedirse.', 'Mirad cómo corre. Así corrió también el lunes, pero hacia su casa.', 'Retirada. Con ese abrigo nuevo, retirada.', 'Huye, Simón. Donde vas también estoy yo.'],
  jefeM: ['No. No puede ser. ¿Ha sido él? ¿El leñador?', 'Ha caído uno de los de abajo. Silencio. Quiero silencio. ¿Quién va a decírselo a los otros?', 'Eso no estaba escrito, Simón. No estaba en ninguna hoja.', 'Disfrútalo, leñador. Los que quedan ya saben cómo pegas.', 'Lo has matado. Y mira: sigue siendo de noche.'],
  jefe: ['Se han visto las caras. Que nadie se acerque. Este es para mirarlo.', 'Leñador, eso que tienes delante no se tala.', 'Quieto todo el mundo. Ahora vais a ver de qué está hecho Simón Crespo. Por dentro.', 'Ha despertado a quien no debía. Yo me callo. Quiero oírlo bien.'],
  bajo: ['Se está muriendo, Simón. Perdón. Te estás muriendo.', 'Gotea. Los de detrás, sigan el reguero.', 'Un golpe más. Solo hace falta uno más.', 'Le fallan las rodillas. Tan grande y le fallan las rodillas.', 'Siéntate, leñador. Ya vamos nosotros.'],
  cae: ['Y al suelo. Otra vez. Van {k}.', 'Ha muerto Simón Crespo. Van {k}. A mí ya me da vergüenza leerlo.', 'Van {k}, Simón. Los árboles duraban más.', 'Abajo. Van {k}. Que lo levanten, que no hemos terminado.', '¿Te ha dolido? Van {k}. La siguiente dolerá igual.']
});
/* lo que no es una muerte tiene que ser corto */
for (const c in MG) if (!/^(x_|muere|mata|nadie|seis|cura|hola|otra|suelto)/.test(c)) { const L = MG[c].filter(t => t.length < 125); if (L.length > 2) MG[c] = L; }

/* ---------- Qué merece un turno ---------- */
const cazanM = () => N.ene.some(e => viva(e) && !e.viv && ['caza', 'rod', 'atq', 'gol'].includes(e.st) && dist2(e.pos, N.p.pos) < 14);
{ const a0 = anota; anota = (c, p = 1, o = {}, t = 14) => { if (!MG[c]) return; if (c == 'jefeM') p = 4; if (c == 'escapa') p = 3; if (c == 'cara') { PROE.c = 1; PROE.t = 24; } /* en plena pelea solo habla de la pelea */ if (p < 3 && !['racha', 'bajo', 'ejec', 'perdido'].includes(c) && N.p && cazanM()) return; a0(c, p, o, t); }; }
{ const a0 = acabaS; acabaS = e => { const b = e.st == 'rastrea'; a0(e); if (b && viva(e) && viva(N.p) && dist2(e.pos, N.p.pos) < 32 && !cazanM() && vezP('per', 200, .6)) anota('perdido', 2, {}, 8); }; }
const VIS_ = {};
/* a quién ha visto y dónde. Sirve para encontrarlos, y no solo a ti */
function vistoM() { const T = U.uTime.value, p = N.p, L = [...N.ene, ...LIM.L].filter(e => e.vec && e.vec != 'nic' && viva(e) && !e.gone && e.vm && !['templo', 'sigue', 'presa'].includes(e.vm) && dist2(e.pos, p.pos) > 14 && !(VIS_[e.vec] > T - 260 && VIS_[e.vec] <= T) && !/por ahí|La Olvidada/.test(enZ(e.pos)));
  if (!L.length || rnd() < .25) return anota('burla', 1, {}, 12); const e = pick(L); VIS_[e.vec] = T; anota(e.vm == 'escond' ? 'vistoE' : e.vm == 'casa' ? 'vistoC' : 'visto', 1, { id: e.vec, z: enZ(e.pos) }, 12); }

/* ---------- A trozos ---------- */
function trozosV(t, o) { const P = t.replace(/\{o\}/g, o.o ?? 'o').split(/\{(\w)\}/), R = [], hay = s => /[a-záéíóúñ0-9]/i.test(s); let pre = '';
  for (let i = 0; i < P.length; i += 2) { let A = P[i], k = P[i + 1], s = k ? String(o[k] ?? '') : '';
    A = A.replace(/^[\s.,;:?!…»)]+/, ''); if (k && /^el /.test(s)) { const m = /(^|\s)(de|a)\s$/i.exec(A); if (m) { A = A.slice(0, m.index + m[1].length); s = (m[2].toLowerCase() == 'de' ? 'del' : 'al') + s.slice(2); } }
    A = A.replace(/[¿¡«(\s]+$/, '').trim(); if (hay(A)) R.push(/[.?!…,;:]$/.test(A) ? A : A + (k ? ',' : '.')); if (!k || !hay(s)) continue;
    if (k == 'q') { for (const q of s.match(/[^.,]+[.,]?/g) || []) if (hay(q)) R.push(q.trim()); continue; }
    const B = P[i + 2] || '', f = /^\s*([.?!…»)])/.exec(B); R.push(f ? f[1] == '?' ? '¿' + s + '?' : s + '.' : B.trim() ? s + ',' : s + '.'); }
  void pre; return R.map(x => x.replace(/[«»()"]/g, '').trim().toLowerCase()); }
const claveV = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };

/* ---------- El altavoz ---------- */
window.VOZB = {}; const VOX = { n: 5, i: 0, b: {}, on: null, bus: null };
function cargaV() { if (VOX.car || VOX.i >= VOX.n || !OPT.mega) return; VOX.car = 1; const e = document.createElement('script'), s = () => { VOX.car = 0; VOX.i++; cargaV(); }; e.src = 'm_voz' + VOX.i + '.js'; e.onload = e.onerror = s; document.head.append(e); }
/* se van abriendo mientras suena el aviso */
function pideV(L) { const C = AU.ctx; if (!C || !L.length) return; cargaV(); const v = Object.keys(VOX.b); if (v.length > 90) for (const k of v.slice(0, 40)) delete VOX.b[k]; for (const s of L) { const k = claveV(s), d = VOZB[k]; if (!d || VOX.b[k]) continue; const t = atob(d), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); VOX.b[k] = 1; C.decodeAudioData(u.buffer).then(b => { VOX.b[k] = b; }, () => { delete VOX.b[k]; }); } }
/* bocina de chapa colgada de un poste: poco grave, poco agudo, rota, y la calle devolviéndola tarde */
function busV() { const C = AU.ctx; if (VOX.bus?.C == C) return VOX.bus; const g = C.createGain(), hp = C.createBiquadFilter(), md = C.createBiquadFilter(), sh = C.createWaveShaper(), lp = C.createBiquadFilter(), sal = C.createGain(), K = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; K[i] = Math.tanh(x * 2.4) * .8; }
  hp.type = 'highpass'; hp.frequency.value = 150; md.type = 'peaking'; md.frequency.value = 1500; md.Q.value = .8; md.gain.value = 5; sh.curve = K; lp.frequency.value = 4300; g.connect(hp); hp.connect(md); md.connect(sh); sh.connect(lp); lp.connect(sal); sal.connect(AU.out); const r = C.createGain(); r.gain.value = .8; lp.connect(r); r.connect(AU.rev);
  for (const [t, v] of [[.13, .2], [.31, .13], [.56, .07]]) { const d = C.createDelay(1), q = C.createGain(), f = C.createBiquadFilter(); d.delayTime.value = t; q.gain.value = v; f.frequency.value = 1700; lp.connect(d); d.connect(f); f.connect(q); q.connect(sal); }
  return VOX.bus = { C, g, lp, sal }; }
function paraV() { const L = VOX.on; VOX.on = null; if (L) for (const s of L) { try { s.stop(); } catch { } } }
function hablaV(L, bajo, p) { const C = AU.ctx; if (!C || !(OPT.vol > 0) || !L.length) return 0; const B = L.map(s => VOX.b[claveV(s)]); if (B.some(b => !b || b === 1)) return 0; paraV(); const u = busV(), den = N.int > .5, r = (bajo ? .84 : p >= 4 ? .95 : 1) * rnd(.985, 1.015); let t = C.currentTime + .04; const t0 = t;
  /* dentro de una casa llega por las paredes */ u.lp.frequency.setTargetAtTime(bajo ? 1500 : den ? 1900 : 4300, t, .05); u.sal.gain.setTargetAtTime(bajo ? .5 : den ? .62 : .85, t, .05); VOX.on = [];
  B.forEach((b, i) => { const s = C.createBufferSource(); s.buffer = b; s.playbackRate.value = r; s.connect(u.g); s.start(t); VOX.on.push(s); t += b.duration / r + (/[.?!…:]$/.test(L[i]) ? .24 : .015); });
  AU.noise(t - t0 + .5, 1700, .02, { ty: 'bandpass', a: .15 }); return t - t0; }
{ const e0 = entra; entra = () => { e0(); for (const k in VIS_) delete VIS_[k]; setTimeout(cargaV, 2500); }; }
