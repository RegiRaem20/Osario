'use strict';
/* OSARIO — Fijar enemigos, volver al banco sin esperas y el hacha que crece contigo */

/* ---------- Fijar ---------- */
N.fij = null;
const NOF_ = ['npc', 'victima', 'cola', 'proc'], fijB = (e, D = 13) => viva(e) && !e.ocu && !NOF_.includes(e.st) && !(e.viv && e.st != 'caza' && !N.S.hostil) && !(e.st == 'falsa' && !e.toc) && dist2(e.pos, N.p.pos) < D + (e.sc - 1) * 2;
const fijL = () => N.ene.filter(e => fijB(e) && !tapado(e));
function fijaE(paso) { const L = fijL(), p = N.p, an = e => angDiff(CAM.yaw, yawTo(p.pos, e.pos)); if (!L.length) { N.fij = null; return; }
  if (!paso || !N.fij) { let m = 1e9, b = null; for (const e of L) { const s = dist2(e.pos, p.pos) + Math.abs(an(e)) * 3.2 + (['caza', 'atq', 'salto', 'alerta', 'gol'].includes(e.st) ? 0 : 3) - (e.K.jefe ? 4 : 0); if (s < m) { m = s; b = e; } } N.fij = b; }
  else { L.sort((a, b) => an(b) - an(a)); N.fij = L[(L.indexOf(N.fij) + 1) % L.length]; }
  N.fijT = 0; NS.play('clic'); vib(15); hud(1); if (!N.S.vis.includes('fij')) { N.S.vis.push('fij'); tip(I.touch ? 'Enemigo fijado. Cambiar: pasa al siguiente. Soltar: lo deja.' : I.pad ? 'Enemigo fijado. Palanca derecha: cambiar. Cruceta abajo: soltar.' : 'Enemigo fijado. C o rueda: cambiar. G: soltar.'); } }
function suelta_() { if (!N.fij) return; N.fij = null; NS.play('clic', null, .5); hud(1); }
{ const b0 = blanco; blanco = (r = 4.2, cone = 1.5) => { const e = N.fij; if (e && viva(e) && !e.ocu) { const d = dist2(e.pos, N.p.pos); if (d <= r * 1.2 + (e.sc - 1) || cone > 3 && d < 14) return e; } return b0(r, cone); }; }
{ const c0 = camara; camara = (p, dt) => { const e = N.fij, i = N.in; if (e && viva(p)) { i.lx = 0; i.ly *= .3; N.lk = 0; const y = yawTo(p.pos, e.pos), D = dist2(p.pos, e.pos); CAM.yaw += angDiff(CAM.yaw, y) * damp(D < 1 ? 3 : 8, dt); CAM.pitch = lerp(CAM.pitch, D < 4 ? -.24 : -.14, damp(3, dt)); } c0(p, dt); }; }
const FIJM = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.translate(32, 32); x.lineWidth = 5; for (const [k, l] of [['#1a0505', 9], ['#ffd9a0', 4]]) { x.strokeStyle = k; x.lineWidth = l; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(0, 0, 22, i * Math.PI / 2 + .35, (i + 1) * Math.PI / 2 - .35); x.stroke(); } } x.fillStyle = '#ffd9a0'; x.beginPath(); x.arc(0, 0, 4, 0, 7); x.fill(); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, depthWrite: false, transparent: true })); s.renderOrder = 9; s.visible = false; scene.add(s); return s; })();
{ const d0 = dir; dir = dt => { const q = N.in.p; if (q.fij) { q.fij = 0; fijaE(1); } if (q.sol) { q.sol = 0; suelta_(); } const e = N.fij;
    if (e) { if (!viva(e) || e.gone) { N.fij = null; const L = fijL().filter(o => ['caza', 'atq', 'salto', 'alerta', 'gol'].includes(o.st) && dist2(o.pos, N.p.pos) < 7); if (L.length) { L.sort((a, b) => dist2(a.pos, N.p.pos) - dist2(b.pos, N.p.pos)); N.fij = L[0]; } hud(1); } else { N.fijT = fijB(e, 15) && !tapado(e) ? 0 : (N.fijT || 0) + dt; if (N.fijT > 2.2) suelta_(); } }
    if ((N.fijq = (N.fijq || 0) - dt) <= 0) { N.fijq = .25; const n = fijL().length; if (n != N.fijn) { N.fijn = n; } } d0(dt); };
  const n0 = nPaso; nPaso = raw => { if (N.md == 'muerto') muertoP(raw); n0(raw); const e = N.fij, v = N.on && N.md == 'juego' && e && viva(e) && !e.gone; FIJM.visible = !!v; if (v) { const j = e.rig.j.torso; if (j) { j.getWorldPosition(FIJM.position); FIJM.position.y += .22 * e.sc; } else FIJM.position.copy(e.chest()); const d = camera.position.distanceTo(FIJM.position), s = clamp(d * .075, .2, .55) * (1 + Math.sin(U.uTime.value * 5) * .05); FIJM.scale.set(s, s, 1); FIJM.material.rotation = U.uTime.value * .8; } }; }
{ const h0 = hud, B = k => document.querySelector(`.nb[data-k=${k}]`); hud = f => { h0(f); if (N.md != 'juego' || !N.p || !N.S) return; const a = B('fij'), b = B('sol'), n = N.fijn || 0, on = !!N.fij, k = on + '|' + n; if (N.fijk == k && !f) return; N.fijk = k; a.style.display = n && !(on && n < 2) ? '' : 'none'; b.style.display = on ? '' : 'none'; a.innerHTML = on ? '<b>Cambiar</b><small>enemigo</small>' : '<b>Fijar</b><small>enemigo</small>'; }; }
Object.assign(nk, { KeyC: 'fij', KeyG: 'sol' });
addEventListener('mousedown', e => { if (enJ() && e.button == 1 && !e.target.closest('button')) { e.preventDefault(); nq('fij'); } });
{ let v = []; const n0 = nEntrada; nEntrada = dt => { n0(dt); const g = I.pad || navigator.getGamepads ? [...(navigator.getGamepads?.() || [])].find(p => p && p.connected && p.mapping == 'standard') : null; if (!g) return; const B = n => g.buttons[n]?.value > .4; if (B(11) && !v[11]) { N.in.p.fij = 1; N.in.p.luz = 0; } if (B(13) && !v[13]) N.in.p.sol = 1; v = [B(11), B(13)].reduce((a, q, i) => (a[i ? 13 : 11] = q, a), []); }; }

/* ---------- Morir: del suelo al banco, sin cargar el pueblo otra vez ---------- */
{ const e0 = entra; entra = () => { e0(); N.fij = null; N.fijn = 0; N.fijk = ''; N.mp = 0; N.mt = 0; if (W && !W.foto) W.foto = { g: new Set(W.g.children), l: LIGHTS.fixed.slice(), c: W.cols.slice(), v: W.vel?.slice() }; }; }
function muertoP(raw) { N.mp = 1; N.fij = null; if (N.mt > 1.7) { G.fin = 0; G.fade = 1 - clamp((N.mt - 1.7) / .55, 0, 1); } if (N.mt > 2.35) { try { vuelve(); } catch (e) { console.error(e); noche(1); } } }
{ const f = () => { if (N.on && N.md == 'muerto' && N.mt > .7 && N.mt < 1.7) N.mt = 1.7; }; addEventListener('pointerdown', f); addEventListener('keydown', f); }
function vuelve() {
  LIM.fuera(); const S = N.S, F = W.foto, v = N.p; for (const e of N.ene) if (!e.gone) { e.gone = 1; e.rig.dispose(); } N.ene = []; limpia(); v.gone = 1; v.rig.dispose(); G.agents = []; N.p = null;
  for (const o of [...W.g.children]) if (!F.g.has(o)) { W.g.remove(o); o.traverse(q => q.geometry?.dispose()); } LIGHTS.fixed = F.l.slice(); LIGHTS.dyn = []; W.cols = F.c.slice(); if (F.v) W.vel = F.v.slice(); if (!S.fl.jefe) S.fl.fila = 0; N.cho.forEach(c => c.m && scene.remove(c.m));
  W.esp_ = 0; N.p = v; entra(); const p = PL = N.p = rigN(new Agent('neli', 0, S.pos[0], S.pos[1], S.pos[2])); p.max = vidaM(); p.ag = agM(); p.agt = 0; p.hp = p.max; p.set('libre'); p.vz = 0; p.inv = 1; p.lh = 9; W.regrid(); W.push(p.pos, .45); CAM.yaw = p.yaw; CAM.pitch = -.06;
  if (N.lm) { scene.remove(N.lm); N.lm = null; } poblar(); cosas(); if (S.vig) { N.vig = 1; N.vt = 1; N.vr = 260; NU.uVO.value.copy(p.pos); } G.mode = 'pesa'; G.fin = 1; G.fade = 0; POST.uHurt.value = 0; POST.uSmear.value = 0; NT.blk = NT.atq = NT.man = 0; I.k = {}; show(null); N.md = 'juego'; NS.play('brasa'); hud(1); lock();
  if ((S.caid || 0) <= 3) dq([1, () => decir('', S.tum ? `Tus ${S.tum[2]} cenizas te esperan donde caíste.` : 'El brasero sigue encendido.', 2.8)]); }

/* ---------- El hacha: siempre la misma, cada vez mejor ---------- */
const TEMPLE = [['Hacha de zapador', 1], ['Hacha afilada', 1.22, 1, 150], ['Hacha acanalada', 1.46, 3, 320], ['Hacha de campana', 1.72, 5, 620], ['Hacha del guarda', 2, 7, 1000], ['Hacha que cierra puertas', 2.35, 9, 1600]];
const tem = () => clamp(N.S?.filo | 0, 0, 5);
fuerza = () => (1 + .07 * nv('fu')) * (N.S && N.S.arma && N.S.arma != 'hacha' ? 1 + .06 * tem() : TEMPLE[tem()][1]);
function forjaH() { const S = N.S, t = tem(), a = TEMPLE[t], b = TEMPLE[t + 1], arm = S.arma; S.arma = 'hacha'; const d = Math.round(26 * fuerza()); S.filo = t + 1; const d2 = b ? Math.round(26 * fuerza()) : 0; S.filo = t; S.arma = arm; const no = b && (S.met < b[2] || S.turnos < b[3]);
  charla(a[0], b ? `Cada tajo hace ${d} de daño. Templada, haría ${d2}. Llevas ${S.met} de acero de campana y ${S.turnos} cenizas.` : `Cada tajo hace ${d} de daño. No hay acero que la mejore.`, b ? [['Templarla: ' + b[0], `Cuesta ${b[2]} de acero y ${b[3]} cenizas`, () => { S.met -= b[2]; S.turnos -= b[3]; S.filo = t + 1; S.arma = 'hacha'; sigue(); const p = N.p, y = W.P.he.y[0], m = v3(y.x, 1, y.z); [0, .45, .9].forEach((q, i) => dq([i ? .45 : .05, () => { NS.play('metal'); NS.play('pala'); burst(m, 40, SPARK, { sp: 6, size: .05 }); popLight(m, 12, [2.6, 1.3, .5], .3); shake(.4); vib(40); }])); dq([.5, () => { NS.play('rotulo'); rotulo(b[0], `${d2} de daño por tajo`, 'v'); guarda(); hud(1); }]); }, no]] : []); }
function yunque() { const y = W.P.he.y[0]; cosa('yunque', y.x, y.z, ['Forjar', 'el hacha'], () => forjaH(), { nb: 1, r: 1.9 }); }
{ const s0 = S0, g0 = store.get.bind(store); S0 = () => ({ ...s0(), hacha: 1, arms: ['hacha'], arma: 'hacha', fj: 1 });
  store.get = (k, d) => { const s = g0(k, d); if (k == 'fila' && s && !s.fj) { s.fj = 1; s.filo = [0, 1, 1, 2, 3, 3, 4, 4][Math.min(7, s.filo | 0)]; s.hacha = 1; s.arms ||= []; if (!s.arms.includes('hacha')) s.arms.unshift('hacha'); s.arma ||= 'hacha'; } return s; }; }
{ const p0 = pintaB; pintaB = () => { p0(); const S = N.S; $('nbi').innerHTML += `<br>${TEMPLE[tem()][0]} &nbsp; Acero <b>${S.met}</b>`; }; }

/* ---------- Empezar: nadie cuenta nada ---------- */
intro = () => { const p = N.p; p.set('libre'); p.pos.set(-31, 0, 55); CAM.yaw = p.yaw; N.md = 'juego'; N.luz = 1; G.fin = 1; G.fade = 0; rotulo('Santa Cal'); N.zo = 'Calle del Sur'; dq([7, () => tip(I.touch ? 'Toca Atacar para un tajo. Mantenlo pulsado para cargar y suelta para pegar fuerte.' : 'Clic: tajo. Mantén el clic para cargar y suelta para pegar fuerte.')], [13, () => tip(I.touch ? 'Toca Esquivar para apartarte. Mantenlo pulsado para bloquear.' : 'Espacio: apartarte. Mantenlo pulsado para bloquear.')]); };

/* ---------- Combate justo ----------
   Antes, cada tajo clavaba al enemigo: machacar Atacar ganaba siempre. Ahora aguantan: dos tajos seguidos los frenan, luego responden; y quien ya está soltando el golpe no se para salvo que le des fuerte.
   A cambio: nunca dos golpes a la vez y, si te atacan por fuera de la pantalla, te avisa el borde. */
const ATA_ = ['atq', 'gol', 'salto', 'brinco', 'agarra'], fuerte = dm => dm > 40 * fuerza();
function cede(e, dm) { if (e.K.jefe || e.K.cri || grande(e)) return true; const T = U.uTime.value, f = fuerte(dm); if (ATA_.includes(e.st) && e.st != 'agarra' && e.t > .16 && !f) { burst(e.chest(), 5, SPARK, { sp: 2, size: .03 }); return false; }
  if (T - (e.tzT || -9) > 2.2) e.tzN = 0; e.tzT = T; e.tzN = (e.tzN || 0) + 1; if (e.tzN >= [4, 3, 2, 2][OPT.dif] + (f ? 1 : 0)) { e.tzN = 0; e.fir = T + [1.1, 1.5, 1.8, 2.1][OPT.dif]; e.cool = Math.min(e.cool, .05); if (f) return true; e.tzR = 1; return false; } return true; }
const BORD = (() => { const d = document.createElement('div'); d.id = 'nborde'; d.style.cssText = 'position:fixed;top:0;bottom:0;width:26%;pointer-events:none;opacity:0;transition:opacity .12s;z-index:4'; document.body.appendChild(d); return d; })();
function avisa(e) { const a = angDiff(CAM.yaw, yawTo(N.p.pos, e.pos)), izq = a > 0; BORD.style.left = izq ? '0' : 'auto'; BORD.style.right = izq ? 'auto' : '0'; BORD.style.background = `linear-gradient(to ${izq ? 'right' : 'left'},rgba(190,16,20,.75),rgba(190,16,20,0))`; BORD.style.opacity = 1; clearTimeout(BORD.q); BORD.q = setTimeout(() => BORD.style.opacity = 0, 520); vib(30); NS.play('gime', e.pos); }
{ const u0 = eneUpd; eneUpd = (e, dt) => { const a = e.st, T = U.uTime.value; u0(e, dt); if (e.gone || !viva(e) || !N.p || N.md != 'juego') return;
    if (a == 'tamb' && e.st == 'caza' || e.tzR) { if (e.fir > T) e.cool = Math.min(e.cool, .12); e.tzR = 0; }
    if (e.st == a || !ATA_.includes(e.st) || ATA_.includes(a) || a == 'gol') return; const j = e.K.jefe || e.K.elit, D = dist2(e.pos, N.p.pos), fv = D < 7 && Math.abs(angDiff(CAM.yaw, yawTo(camera.position, e.pos))) > Math.atan(Math.tan(camera.fov * Math.PI / 360) * camera.aspect) + .1;
    if (!j && OPT.dif < 3 && (T - (N.ulA || -9) < [.8, .6, .4, 0][OPT.dif] && N.ulE != e || fv && !e.avi)) { e.set('caza'); e.cool = rnd(.45, .8); if (fv) e.avi = 1; return; }
    N.ulA = T; N.ulE = e; e.avi = 0; if (fv) avisa(e); }; }
/* esquivar en el último momento: recuperas aliento y tu siguiente golpe entra de lleno */
{ const g0 = golpeaJ; golpeaJ = (e, dm, r = 1.7, kb) => { const p = N.p, T = U.uTime.value, d = e.pos ? dist2(e.pos, p.pos) : 9; if (viva(p) && p.st == 'rueda' && p.inv > 0 && d < r + 1.3 && !(e.epT > T)) { e.epT = T + .9; e.fir = 0; e.tzN = 0; e.cool = Math.max(e.cool, 1.1); N.con_ = T + 1.7; p.ag = Math.min(agM(), p.ag + 30); p.agt = 0; N.len = .28; NS.play('esquiva'); flash(p.chest(), 1.6, 0xbfd8ff); vib([15, 20, 15]); if (!N.S.vis.includes('cont')) { N.S.vis.push('cont'); tip('Esquiva justa: recuperas aliento y tu próximo golpe entra de lleno.'); } } return g0(e, dm, r, kb); };
  const h0 = herir; herir = (e, dm, t, d, o) => { const T = U.uTime.value; if (N.con_ > T && viva(e) && t != 't') { N.con_ = 0; dm *= 1.7; e.fir = 0; e.tzN = -1; if (!e.K.jefe && !grande(e)) { esI(e); e.es -= e.em * .35; e.cool = 1.2; } G.hs = Math.max(G.hs, .09); shake(.6); vib(40); burst(e.chest(), 22, SPARK, { sp: 5, size: .045 }); } h0(e, dm, t, d, o); }; }
