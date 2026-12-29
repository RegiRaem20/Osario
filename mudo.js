'use strict';
/* OSARIO — Simón no dice ni piensa nada por escrito. En pantalla solo hablan los vecinos y el altavoz; lo de Simón se ve y se oye:
   cómo respira, qué cara pone, dónde mira y qué hace con las manos. Lo que ha ido viendo queda en la pausa, en «Lo que sabes». */

/* ---------- Sonidos del cuerpo ---------- */
Object.assign(NX, {
  traga(p, v = 1) { const t = AU.ctx.currentTime; AU.tone('sine', 210, .07, .09 * v, { t, f2: 120, a: .01 }); AU.noise(.05, 700, .07 * v, { t: t + .05, ty: 'bandpass', q: 3 }); AU.tone('sine', 130, .1, .1 * v, { t: t + .12, f2: 78, a: .015 }); },
  tirita(p, v = 1) { const t = AU.ctx.currentTime, n = 9 + rnd(8) | 0; for (let i = 0; i < n; i++) AU.noise(.018, 2900, .05 * v, { t: t + i * .068 + rnd(.012), ty: 'bandpass', q: 5 }); },
  entrec(p, v = 1) { const t = AU.ctx.currentTime; for (let i = 0; i < 4; i++) AU.noise(.12, 1500 + i * 160, (.05 + i * .012) * v, { t: t + i * .15, ty: 'bandpass', a: .05, q: .8 }); AU.noise(.7, 820, .11 * v, { t: t + .72, ty: 'bandpass', a: .08, f2: 420 }); },
  gruñe(p, v = 1) { const f = rnd(92, 108); AU.tone('sawtooth', f, .42, .1 * v, { f2: f * .8, lp: 520, a: .05 }); AU.noise(.4, 640, .09 * v, { ty: 'bandpass', a: .05, f2: 420 }); },
  sollozo(p, v = 1) { const t = AU.ctx.currentTime; for (let i = 0; i < 3; i++) { AU.noise(.16, 1700, .07 * v, { t: t + i * .42, ty: 'bandpass', a: .08 }); AU.tone('triangle', 168 - i * 9, .2, .06 * v, { t: t + i * .42 + .16, f2: 128, lp: 760, a: .03 }); } },
  soplo(p, v = 1) { AU.noise(1, 1000, .15 * v, { ty: 'bandpass', a: .03, f2: 330, r: .6 }); }
});

/* ---------- Lo que hace con el cuerpo ----------
   Posturas a medias: solo cabeza, pecho y brazos, por encima de lo que esté haciendo */
const CUE = { k: null, t: 0, T: 1, w: 0, mi: null, mt: 0, cd: 0, ap: 0, apc: 8, est: null };
const CUEP = {
  manos: { 3: -.18, 6: -.62, 9: .55, 11: -.2, 12: 1.3, 13: .3, 15: .12, 16: .85 },
  cara: { 6: -.24, 7: .1, 9: .85, 11: .42, 12: 1.95 },
  nuca: { 6: -.35, 7: -.2, 9: 1.5, 11: -.2, 12: 2.5 },
  luto: { 3: -.3, 6: -.6, 9: .1, 12: .15, 13: .1, 16: .15 },
  frio: { 3: -.3, 6: -.24, 9: .35, 11: .55, 12: 1.6, 13: .15, 15: .3, 16: .9 },
  oye: { 6: .3, 8: .3, 3: .06 },
  puno: { 3: -.24, 6: -.14, 9: .1, 12: .8, 13: .25, 16: .95 },
  asoma: { 3: -.2, 6: .1 }, no: { 6: -.12 }, si: { 6: -.1 }
};
function cuerpoS(k, T, f = 0) { if (!f && CUE.k && CUE.t < CUE.T) return 0; CUE.k = k; CUE.t = 0; CUE.T = T; return 1; }
const miraS = (q, t = 1.6) => { CUE.mi = q.clone ? q.clone() : q; CUE.mt = t; };
/* Quien mata vecinos deja de temblar. Quien los va salvando aprende a respirar */
const durezaS = () => clamp(((N.S?.npc?.mat || 0) - 1) / 3, 0, 1), temploS = () => { const S = N.S; if (!S?.npc || S.npc.mat) return 0; let n = 0; for (const k in VEC) if (S.npc[k]?.san || S.npc[k]?.sal) n++; return clamp(n / 8, 0, 1); };
{ const g0 = gesto; gesto = (g, t, p = 1) => { if (durezaS() > .6 && ['smie', 'sllo'].includes(g)) { g = 'csim'; t *= .5; } g0(g, t, p); }; }
{ const m0 = mira_; mira_ = (e, y, h) => { if (e == N.p && CUE.mt > 0 && CUE.mi && ROS.atr <= 0) { y = clamp(angDiff(N.p.yaw, yawTo(N.p.pos, CUE.mi)), -1.25, 1.25); h = clamp((CUE.mi.y || 1.4) * .06 - .08, -.2, .4); } m0(e, y, h); }; }
{ const j0 = jugUpd; jugUpd = (p, dt) => { j0(p, dt); CUE.mt -= dt; if (!CUE.k) return; CUE.t += dt; const ok = p.st == 'libre' && !N.in.p?.atq && viva(p) && (p.vz < 3 || ['oye', 'no', 'si', 'asoma'].includes(CUE.k)); if (CUE.t > CUE.T || !ok) { CUE.w -= dt * 5; if (CUE.w <= 0) { CUE.k = null; CUE.w = 0; return; } } else CUE.w = Math.min(1, CUE.w + dt * 3.4);
  const c = p.rig.cur, P_ = CUEP[CUE.k], w = smooth(clamp(CUE.w, 0, 1)), T = CUE.t; for (const i in P_) c[i] = lerp(c[i], P_[i], w); if (CUE.k == 'no') c[7] += Math.sin(T * 9) * .34 * w; if (CUE.k == 'si') c[6] += Math.sin(T * 7) * .16 * w; if (CUE.k == 'cara') c[9] += Math.sin(T * 6) * .13 * w; if (CUE.k == 'manos') { c[12] += Math.sin(T * 29) * .025 * w; c[16] += Math.sin(T * 31 + 1) * .025 * w; } if (CUE.k == 'frio') { const s = Math.sin(U.uTime.value * 38) * .02 * w; c[3] += s; c[9] += s; c[13] -= s; } if (CUE.k == 'luto') c[3] += Math.sin(T * 5) * .02 * w; p.sync(); }; }

/* ---------- Lo que siente ----------  antes lo decía; ahora lo hace */
const SENT = {
  miedo(f = 1) { const d = durezaS(); if (d > .7) return; gesto('smie', 1.6 * f, 3); NS.play('inspira', null, 1.6); CUE.ap = Math.max(CUE.ap, 1.2 * f); ROS.enc = Math.max(ROS.enc || 0, .22 * f); luego(1.5 * f, () => { if (N.md == 'juego' && viva(N.p)) { NS.play('entrec', null, .9); vaho(N.p, 8, 1); } }); },
  culpa(f = 1) { const n = N.S?.npc?.mat || 0; if (n > 2) { cuerpoS('cara', 1.5, 1); NS.play('soplo', null, .6); return; } gesto('sllo', 3 * f, 4); cuerpoS('manos', 3.4 * f, 1); NS.play('entrec', null, 1.1); luego(1.6, () => N.md == 'juego' && NS.play('sollozo', null, .9)); },
  luto() { if (durezaS() > .5) return; gesto('sllo', 3.2, 4); cuerpoS('luto', 3.6, 1); NS.play('sollozo', null, .85); },
  alivio() { gesto('scer', .9, 2); NS.play('suspira', null, 1); vaho(N.p, 10, .9); if (rnd() < .5) cuerpoS('cara', 1.6); },
  rabia() { gesto('sdol', 1.2, 3); NS.play('gruñe', null, 1); cuerpoS('puno', 1.6); },
  no() { cuerpoS('no', .8, 1); NS.play('soplo', null, .45); gesto('sdol', .4, 1); },
  si() { cuerpoS('si', .9); }
};
const SENR = [['culpa', /De quién son estas manos|Qué he hecho|Respiraba|Estaba caliente|No quería|Para\. Para|no me paran las manos/], ['alivio', /brasero|Fuego|se puede respirar|Un minuto|brasa|Ya está|Sigo vivo|Quema\. Bien|Dios mío|solo un momento/], ['rabia', /quitado|Devuélve|Vacía|balas|Nada\. Tanto|tapiado/], ['miedo', /./]];
let sienT = -9; const siente = t => { const T = U.uTime.value; if (N.md != 'juego' || !N.p || !viva(N.p) || T - sienT < 5) return; sienT = T; SENT[SENR.find(q => q[1].test(t))[0]](); };

/* ---------- Lo que ya no se escribe en pantalla ---------- */
const MUDO = { u: -99 };
{ const c0 = cosa; cosa = (id, x, z, l, on, o) => c0(id, x, z, l, on && ((...a) => { MUDO.u = performance.now() / 1000; return on(...a); }), o); }
{ const d0 = dir; dir = dt => { if (N.in?.p?.uso) MUDO.u = performance.now() / 1000; d0(dt); }; }
const LEER = /^«|pone:|SIMÓN CRESPO|^Cama \d|^La lista de hoy|Todas las hojas dicen/, NIEGA = /^(No |Ahora no|Cerrad|Aguanta|Sin |Vacío|Ladrillo|Echado|Soldada|Fría)|[Cc]errad[ao]|con llave|cerrojo está|No se (abre|mueve)|No cede/, APUNTA = /llave|[Cc]errad|corriente|cuadro|caras?\b|clavos?|plano|Puerta|cerrojo|carbón|cámara|campana|timbre|reliquia|Faltan|Queda/, ENEMN = /^(EL (JUEZ|ENTERRADO|ENTERRADOR|OTRO|ANESTESISTA|REVISOR)|LA (COSIDA|SANTA|DIRECTORA)|¿SIMÓN\?)$/;
function apuntaD(t) { const S = N.S; if (!S || t.length < 14) return; const L = S.dia ||= []; if (L.includes(t)) return; L.push(t); if (L.length > 18) L.shift(); }
/* lo que pasa en el pueblo lo cuenta el altavoz, a su manera */
const MUNDO = [[/^Por (.+?) se han apagado/, 'apaga'], [/Las paredes se han puesto|La cal suda/, 'apaga'], [/^(.+?): ya no se oye a nadie|resplandor rojo por (.+?)\.|Esto ya no es el pueblo/, 'pudre'], [/^Vuelve la luz a (.+?)\./, 'vuelve'], [/ventisca|nieve viene de lado/, 'nieve'], [/abierto un palmo|Ha salido otro|Un parto\. Eso/, 'parto'], [/tierra cruje hacia|se ha estirado|está creciendo hueso|parto de piedra/, 'porton'], [/campana de La Olvidada|campana que no había/, 'campana'], [/^Un grito, lejos|Ya no la pide/, null]];
{ const d0 = decir; decir = (w, t, d) => {
    if (!t) return d0(w, t, d); if (w == 'SIMÓN') { if (N.md == 'juego' && !N.tea) siente(t); return; } if (w == 'MEGAFONÍA') return emite(t); if (N.md != 'juego') { if (!w && !LEER.test(t) && !N.jefe) return; return d0(ENEMN.test(w) ? '' : w, t, d); }
    if (N.tea) { if (w) d0(w, t, d); return; }
    if (w) return ENEMN.test(w) ? voceaE(w, t, d) : voceaN(w, t, d);
    if (VOZT.includes(t)) return d0('', `«${t}»`, d); if (/^\.\.\./.test(t) && MGF.pre) return vocea_(MGF.pre, t, d); if (/^«/.test(t) && performance.now() / 1000 - MUDO.u > 1) { const c = N.ene.find(e => viva(e) && (e.sue || e.kind == 'jnic')) || N.jefe; if (c) return vocea_(c, t.replace(/[«»]/g, ''), d); }
    if (LEER.test(t)) return d0('', t, d); const us = performance.now() / 1000 - MUDO.u < 1.2; if (us && N.zo == 'Cementerio nuevo' && /Tapada|Abiert|Vací/.test(t)) return d0('', `«${t.split('. ')[0]}.»`, 2.2);
    const m = MUNDO.find(q => q[0].test(t)); if (m) { const x = t.match(m[0]); let z = x[1] || x[2]; if (z) z = z.charAt(0).toLowerCase() + z.slice(1); if (m[1] && MG[m[1]]) anota(m[1], 3, z ? { z: 'en ' + z, b: z } : { z: 'justo donde está Simón', b: 'esa calle' }, 25); return; }
    if (us || APUNTA.test(t)) apuntaD(t); if (us && NIEGA.test(t)) SENT.no(); }; }
/* los letreros grandes, fuera; solo queda el de morir */
{ const r0 = rotulo; rotulo = (t, s, c) => { if (c == 'm') r0(t, s, c); }; }
/* y los consejos: en el móvil parpadea el botón que hace falta, sin palabras */
tip = (t, k) => { if (!t) return; const v = PRUEBA[t]; if (v) { const e = N.jefe && viva(N.jefe) ? N.jefe : N.ene.find(e => viva(e) && REG[e.kind]?.tx == t); if (e) vocea_(e, v, 4.4, { f: 1 }); return; } if (k && I.touch) { const b = document.querySelector(`.nb[data-k="${k}"]`); if (b) { b.classList.add('ens'); setTimeout(() => b.classList.remove('ens'), 5200); } } };
/* las pruebas las anuncia el propio jefe, que para eso presume */
const PRUEBA = Object.fromEntries(Object.entries({ janes: 'Respire hondo. Mientras soplen los fuelles, se irá usted durmiendo.', jdir: 'Voy a pasar lista. Al que se mueva con la vara en alto, lo borro.', jent: 'Tres hoyos abiertos. Mientras nadie los tape, saldrá gente.', kcos: 'Dos agujas y un solo hilo. Rompe una aguja, si te atreves, antes de que tire.', kjue: 'Cuento hasta el final. A quien esté bajo la luz no lo puedo condenar.', kras: 'Tres cajas. En una respiro yo. Escucha bien antes de romper.', kotr: 'Cuatro Simones. Al que tiene aliento es al que le duele.', dsan: 'Cuatro lloran por mí. Mientras lloren, no me pasa nada.', jnic: 'Rezo por la boca de los que duermen. Hazlos callar, hijo, y me callo yo.', jcin: 'Cinco bocas rezan por mí. Mientras quede una, no me duele nada.', jmat: 'A oscuras. Sigue la cadena, si la oyes. Yo a ti sí te oigo.' }).filter(([k]) => REG[k]?.tx).map(([k, v]) => [REG[k].tx, v]));
for (const k in REG) if (REG[k]?.tx && !PRUEBA[REG[k].tx]) PRUEBA[REG[k].tx] = REG[k].tx;

/* ---------- El cuerpo, momento a momento ---------- */
{ let t = 0, cz = 0, ner = 0; const d0 = dir; dir = dt => { d0(dt); const S = N.S, p = N.p; if (N.md != 'juego' || !p || !S?.hacha || !viva(p)) return;
    /* contiene el aliento cuando algo pasa cerca y no lo ha visto */ CUE.apc -= dt; if (CUE.ap > 0) { CUE.ap -= dt; N.res = Math.max(N.res || 0, .55); N.exh = 0; if (CUE.ap <= 0) { N.res = .5; NS.play('soplo', null, .7); vaho(p, 11, 1.1); CUE.apc = rnd(11, 20); } }
    const tp = temploS(); if (tp > 0) N.mie = Math.max(0, (N.mie || 0) - dt * .05 * tp);
    if ((t -= dt) > 0) return; t = .3; const L = N.ene.filter(e => viva(e) && !e.viv && !e.eco && !e.gone), cerca = L.filter(e => dist2(e.pos, p.pos) < 9), nov = cerca.filter(e => ['quieta', 'ronda', 'come', 'mira', 'llora', 'reza'].includes(e.st) && !hayMuro(e.pos, p.pos)), hz = L.filter(e => ['caza', 'rod', ...ATA_].includes(e.st) && dist2(e.pos, p.pos) < 13).length;
    if (!hz && nov.length && p.vz < 2.6 && CUE.ap <= 0 && CUE.apc <= 0) { CUE.ap = rnd(2.2, 4); CUE.apc = 12; miraS(nov[0].pos, 2.4); cuerpoS('asoma', 2.2); if (rnd() < .5) NS.play('traga', null, .8); }
    /* se acabó la pelea */ if (hz) { cz = Math.max(cz, hz); CUE.lib = 0; } else if (cz && (CUE.lib = (CUE.lib || 0) + .3) > 1.4) { const n = cz; cz = 0; CUE.lib = 0; if (p.vz < 3) { if (p.hp < p.max * .35) { NS.play('entrec', null, 1); cuerpoS('luto', 1.8); } else if (n > 1 || rnd() < .5) SENT.alivio(); } }
    /* frío, saliva, nervios */ if ((ner -= .3) <= 0) { ner = rnd(7, 15); const f = (N.ven || 0) > .35 && !N.den; if (f && !hz) { NS.play('tirita', null, .9); if (p.vz < .6) cuerpoS('frio', 3.2); } else if ((N.ner || 0) > .55 && !hz && durezaS() < .5) { NS.play(rnd() < .5 ? 'entrec' : 'traga', null, .9); if (p.vz < .6) cuerpoS(pick(['nuca', 'manos', 'cara']), 2.4); } else if (durezaS() > .5 && !hz && p.vz < .6 && rnd() < .4) cuerpoS('cara', 1.4); }
    /* lo que ve morir y a quién ayuda */ const E = {}; for (const k in VEC) { const q = S.npc[k]; if (q) E[k] = [q.m ? 1 : 0, q.sal || 0, q.por]; } const A = CUE.est; if (A && A.S == S) for (const k in E) { const a = A.E[k]; if (!a) continue; const e = N.ene.find(e => e.vec == k); if (E[k][0] && !a[0] && k != 'nic') { if (E[k][2] == 'simon') luego(.7, () => N.md == 'juego' && SENT.culpa()); else if (e && dist2(e.pos, p.pos) < 22) { miraS(e.pos, 3); luego(.6, () => N.md == 'juego' && SENT.luto()); } } else if (E[k][1] > a[1] && e && dist2(e.pos, p.pos) < 9) { miraS(e.pos, 2); SENT.si(); } } CUE.est = { S, E }; };
  /* oye su nombre en el altavoz y levanta la cabeza */ const e0 = emite; emite = (t, o = {}) => { e0(t, o); const p = N.p; if (N.S?.esp || N.md != 'juego' || !p || !viva(p) || !/Simón|leñador/.test(t) || p.vz > 3) return; luego(1.4, () => { if (N.md != 'juego' || N.ene.some(e => e.st == 'caza' && dist2(e.pos, p.pos) < 10)) return; const a = altV(p.pos), d = dirOf(p.yaw + rnd(-.7, .7)); miraS(a && a[1] < 40 ? v3(a[0].x, 5, a[0].z) : v3(p.pos.x + d.x * 8, 5, p.pos.z + d.z * 8), 2.6); cuerpoS('oye', 2.4); if (rnd() < .35) { gesto('sdol', .7, 1); NS.play('soplo', null, .5); } }); };
  const n0 = entra; entra = () => { CUE.k = null; CUE.w = 0; CUE.ap = 0; CUE.apc = 8; CUE.est = null; n0(); }; }

/* ---------- «Lo que sabes» guarda lo que has visto; las opciones y los mandos, en el menú ---------- */
{ const r0 = raidAct; raidAct = (a, ...r) => { const v = r0(a, ...r); if (a == 'nsab' && N.S?.dia?.length) $('nhil').insertAdjacentHTML('beforeend', '<h3>Lo último que has visto</h3>' + N.S.dia.slice().reverse().map(x => `<p>${x.replace(/</g, '&lt;')}</p>`).join('')); return v; };
  const o = OPTS.find(q => q[0] == 'gui'); if (o) { o[1] = 'Consejos al caer'; drawOpts(); } if (!I.touch) $('ndp').insertAdjacentHTML('afterend', '<p id="ndc"><kbd>WASD</kbd> andar · <kbd>Clic</kbd> golpe, mantenido carga · <kbd>Espacio</kbd> esquivar · <kbd>V</kbd> patada · <kbd>E</kbd> usar · <kbd>Q</kbd> vendarse</p>'); const s = document.createElement('style'); s.textContent = '#ndc{max-width:60ch;font-size:15px;line-height:1.7;color:#a89c84;margin:0 0 14px}'; document.head.append(s); }
