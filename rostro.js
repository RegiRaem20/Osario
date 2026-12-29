'use strict';
/* OSARIO — Simón es humano: la cara le cambia de verdad (miedo, dolor, grito, jadeo, llanto, ojos que se cierran), la mandíbula se le abre,
   tiembla, se encoge, suspira cuando pasa el peligro y vuelve la cabeza cuando no hay nadie. Todo sale de lo que le está pasando, no de una escena. */
const ROS = { g: 'csim', q: 0, mb: 0, par: 2, sus: 14, alto: 0, atr: 0, v: 0, cam: 0, gem: 0 };
const GESTO = { csim: [0, 0], smie: [.1, 1], sdol: [.06, 0], sgri: [.27, 1], scer: [.05, 0], sjad: [.2, 0], sllo: [.12, 1] };
Object.assign(NX, {
  suspira(p, v) { AU.noise(.5, 1500, .07 * v, { ty: 'bandpass', a: .3, r: .7 }); const t = AU.ctx.currentTime; AU.noise(1.3, 900, .16 * v, { t: t + .62, ty: 'bandpass', a: .1, f2: 380, r: .5 }); AU.tone('triangle', 128, .8, .03 * v, { t: t + .66, f2: 88, lp: 420, a: .08 }); },
  gemido(p, v) { const f = rnd(142, 176), t = AU.ctx.currentTime; AU.tone('sawtooth', f, .34, .11 * v, { f2: f * .62, lp: 820, a: .015 }); AU.tone('sawtooth', f * 1.01, .3, .06 * v, { f2: f * .6, lp: 2100, a: .02 }); AU.noise(.3, 1300, .1 * v, { ty: 'bandpass', a: .02, f2: 600 }); if (v > .8) AU.noise(.3, 1800, .05 * v, { t: t + .36, ty: 'bandpass', a: .14 }); },
  alarido(p, v) { const f = rnd(215, 250), t = AU.ctx.currentTime; AU.tone('sawtooth', f * .8, .16, .13 * v, { f2: f * 1.35, lp: 1500, a: .01, rev: 1 }); AU.tone('sawtooth', f * 1.35, .75, .15 * v, { t: t + .14, f2: f * .7, lp: 1700, a: .01, rev: 1 }); AU.tone('square', f * 1.37, .6, .035 * v, { t: t + .14, f2: f * .72, lp: 2600 }); AU.noise(.7, 1700, .13 * v, { t: t + .1, ty: 'bandpass', a: .05, f2: 800 }); },
  gimotea(p, v) { const t = AU.ctx.currentTime; for (let i = 0; i < 4; i++) { const f = rnd(180, 230) - i * 10; AU.tone('triangle', f, .13, .07 * v, { t: t + i * .19, f2: f * .82, lp: 900, a: .03 }); AU.noise(.12, 1500, .045 * v, { t: t + i * .19 + .1, ty: 'bandpass', a: .05 }); } }
});
/* la celda de la cara se cambia moviendo sus coordenadas en la malla ya montada */
const rosDes = k => { const a = pielUV(k), b = pielUV('csim'); return [a[0] - b[0], a[1] - b[1]]; };
function rosPrep(m, R) { const d = m.ud, uv = m.geometry.attributes.uv, u = pielUV('csim'), x0 = u[0] - 1; d.ca = []; d.mb = []; d.fr = d.lp.slice(); for (const [o, b, n] of d.P) if (o.parent == R.j.head) for (let i = b; i < b + n; i++) { const U_ = uv.getX(i), V_ = uv.getY(i), y = d.lp[i * 3 + 1], z = d.lp[i * 3 + 2]; if (U_ >= x0 - .001 && U_ <= x0 + u[2] + .001 && V_ >= u[1] - .001 && V_ <= u[1] + u[3] + .001) d.ca.push(i, U_, V_); const w = smooth(clamp((.0665 - y) / .02, 0, 1)) * smooth(clamp((.012 - z) / .05, 0, 1)); if (w > .01 && y > -.16) d.mb.push([i, w]); } }
function rostroMalla(R) { for (const m of SIMON.m) { const d = m.ud; if (!d.a) continue; if (!d.ca) rosPrep(m, R); if (d.gs != ROS.g) { d.gs = ROS.g; const [x, y] = rosDes(ROS.g), uv = m.geometry.attributes.uv; for (let j = 0; j < d.ca.length; j += 3) uv.setXY(d.ca[j], d.ca[j + 1] + x, d.ca[j + 2] + y); uv.needsUpdate = true; } if (Math.abs((d.mq ?? -1) - ROS.mb) > .003) { d.mq = ROS.mb; const a = ROS.mb, { lp, fr } = d; for (const [i, w] of d.mb) { const y = fr[i * 3 + 1] - .1, z = fr[i * 3 + 2] - .03, s = Math.sin(a * w), c = Math.cos(a * w); lp[i * 3 + 1] = .1 + y * c + z * s; lp[i * 3 + 2] = .03 + z * c - y * s * .55; } } } }
{ const f0 = faldon; faldon = R => { f0(R); rostroMalla(R); }; }
/* qué cara pone */
function gesto(g, t, p = 1) { if (p >= (ROS.fp || 0) || ROS.ft <= 0) { ROS.fg = g; ROS.ft = t; ROS.fp = p; } }
const FRm = { solo: ['¿Hola? ¿Hay alguien?', 'Había algo ahí. Lo he visto.', 'No estoy solo.', 'Tranquilo. Tranquilo, Simón.'], alivio: ['Ya está. Ya está.', 'Sigo vivo. No sé cómo.', 'Dios mío...', 'Un momento. Solo un momento.'], dolor: ['¡Agh!', '¡Ah, joder!', '¡No!', '¡Me ha dado!'], mal: ['No quiero morir aquí.', 'Me desangro...', 'No siento los dedos.', 'Por favor. Por favor, no.'] };
function rostroUpd(p, dt) {
  const R = ROS, vivo = viva(p), mie = N.mie || 0, fat = N.fat || 0, hp = p.hp / p.max, st = p.st; R.ft = Math.max(0, (R.ft || 0) - dt); R.gem -= dt; R.v -= dt; let g = 'csim', q = 0;
  if (!vivo) { g = p.cor?.head ? 'csim' : 'smie'; q = .3; }
  else {
    if (R.hp0 != null && p.hp < R.hp0 - 1) { const d = R.hp0 - p.hp; gesto(d > 22 ? 'sgri' : 'sdol', d > 22 ? .75 : .55, 3); if (R.gem <= 0) { R.gem = .5; NS.play(d > 26 || hp < .25 ? 'alarido' : 'gemido', null, clamp(d / 22, .55, 1.15)); } N.mie = Math.min(1, mie + d / 90); if (R.v <= 0 && rnd() < .22 && $('sub').className != 'on') { R.v = 16; decir('SIMÓN', pick(FRm.dolor), .9); } } R.hp0 = p.hp;
    const jad = .5 + .5 * Math.sin((N.res || 0) / lerp(3.1, .62, clamp(Math.max(mie, fat), 0, 1)) * TAU);
    if (st == 'presa' || st == 'pierna') { const a = Math.sin(p.t * 5.2); g = a > -.1 ? 'sgri' : 'sdol'; q = a > -.1 ? .12 * Math.sin(p.t * 31) : 0; if (R.gem <= 0) { R.gem = rnd(.7, 1.3); NS.play(rnd() < .45 ? 'alarido' : 'gemido', null, .8); } }
    else if (R.ft > 0) { g = R.fg; q = g == 'sgri' ? .05 * Math.sin(U.uTime.value * 40) : 0; }
    else if (['giro', 'carga', 'patea', 'golpazo', 'placa', 'machaca'].includes(st) || st == 'golpe' && p.c == 2 || st == 'remate') g = 'sdol';
    else if (fat > .5 && fat > mie * .8) { g = 'sjad'; q = jad * .16 - .05; }
    else if (mie > .52) { g = hp < .3 || mie > .9 ? 'sllo' : 'smie'; q = jad * .1 + rnd(-.012, .012); }
    else if (hp < .32) { g = 'sjad'; q = jad * .1 - .04; }
    /* parpadeo: más rápido con miedo; el terror no lo deja cerrar los ojos */
    R.par -= dt; if (R.par < 0) { if (R.par < -.11) R.par = mie > .75 ? rnd(3, 7) : rnd(1.6, 4.6); else if (!['sgri', 'sdol'].includes(g) && R.ft <= 0) { g = 'scer'; q -= .05; } }
    /* el suspiro de después */
    R.alto = Math.max(R.alto - dt * .02, mie); R.sus -= dt; if (st == 'libre' && mie < .22 && R.sus <= 0 && p.vz < 3 && (R.alto > .62 || R.sus < -22)) { const al = R.alto > .62; R.sus = rnd(18, 34); R.alto = 0; R.su = 1.9; NS.play('suspira', null, 1); if (al && R.v <= 0 && rnd() < .5 && $('sub').className != 'on') { R.v = 30; decir('SIMÓN', pick(hp < .35 ? FRm.mal : FRm.alivio), 1.9); } }
    if (R.su > 0) { R.su -= dt; if (R.su > .3) { g = 'scer'; q = R.su < 1.3 ? .1 : 0; } if (R.su < 1.3 && !R.sv) { R.sv = 1; vaho(p, 12, .8); } } else R.sv = 0;
    /* cuerpo: se encoge, tiembla y mira atrás */
    const c = p.rig.cur; if (['libre', 'lee', 'venda'].includes(st)) { const e = clamp((mie - .45) * .9 + (N.tmb || 0) * .6, 0, 1); c[3] -= e * 2.4 * dt; c[6] += e * 1.1 * dt; c[9] += e * 3.2 * dt; c[13] += e * 2 * dt; c[12] += e * 2.4 * dt; c[11] -= e * .8 * dt; c[0] -= e * .25 * dt; if (R.su > 0) { const u = R.su > 1.3 ? 1 : -1; c[3] += u * .9 * dt; c[6] -= u * 1.1 * dt; } if (hp < .32) { c[3] -= 1.2 * dt; c[5] += .7 * dt; }
      if (N.tmb > .05) { const T = U.uTime.value * 1.0, a = N.tmb * .022; for (const [i, f] of [[7, 43], [8, 37], [9, 51], [11, 47], [13, 55], [15, 41], [4, 33]]) c[i] += Math.sin(T * f + i) * a; } }
    if (R.enc > 0) { R.enc -= dt; if (st == 'libre') { const k = R.enc * 2.2; c[3] -= k * dt * 7; c[6] += k * dt * 6; c[9] += k * dt * 16; c[13] += k * dt * 16; c[12] += k * dt * 14; c[16] += k * dt * 14; c[0] -= k * dt * 1.6; } }
    R.at = (R.at ?? 9) - dt; if (R.atr > 0) R.atr -= dt; if (R.at < 0) { R.at = rnd(5, 14) * (1.6 - mie); if (mie > .28 && st == 'libre') { R.atr = rnd(.6, 1.1); R.as = rnd() < .5 ? -1 : 1; if (R.v <= 0 && rnd() < .3 && !sueltas().some(e => dist2(e.pos, p.pos) < 12) && $('sub').className != 'on') { R.v = 38; decir('SIMÓN', pick(hp < .35 ? FRm.mal : FRm.solo), 1.8); } if (hp < .3 && rnd() < .5) NS.play('gimotea', null, .8); } }
  }
  R.g = g; const [m] = GESTO[g]; R.mb = lerp(R.mb, Math.max(0, m + q), damp(g == 'sgri' ? 26 : 16, dt));
}
{ const m0 = mira_; mira_ = (e, y, h) => { if (e == N.p && ROS.atr > 0) { y = ROS.as * 1.25; h = 0; } m0(e, y, h); }; }
{ const j0 = jugUpd; jugUpd = (p, dt) => { j0(p, dt); rostroUpd(p, dt); p.tiemb = (N.tmb || 0) * .035; }; }
{ const s0 = susto; susto = (f = 1) => { s0(f); if (N.p && viva(N.p)) { gesto(f > .6 ? 'sgri' : 'smie', .35 + f * .5, 2); ROS.enc = Math.min(.55, .25 + f * .3); if (f > .75 && ROS.gem <= 0) { ROS.gem = 1.2; NS.play('alarido', null, .55); } } }; }
/* la cámara enseña la cara: al agarrarte, y despacio cuando te quedas quieto sin nadie cerca */
{ const c0 = camara; camara = (p, dt) => {
  const R = ROS, i = N.in, toca = Math.abs(i.lx) + Math.abs(i.ly) > .0005 || Math.hypot(i.x, i.z) > .1 || Object.values(i.p).some(Boolean), pre = p.st == 'presa' && p.gr; if (toca || N.md != 'juego' || p.st != 'libre' || N.ctx || (N.mie || 0) > .5) R.qui = 0; else R.qui = (R.qui || 0) + dt; c0(p, dt);
  const qu = R.qui > 9 && !N.fij && p.rig.cur && !sueltas().some(e => dist2(e.pos, p.pos) < 14), on = pre || qu; R.cam = on ? Math.min(1, R.cam + dt * (pre ? 3.2 : .4)) : Math.max(0, R.cam - dt * 5); if (R.cam <= 0) { R.cl = 0; return; }
  const h = p.rig.wpos('head'); if (on) { const v = camera.aspect < 1; let mj = null; const lej = pre && dist2(p.gr.pos, p.pos) > 1.9; for (const s of lej ? [2.45, -2.45, 2, -2] : pre ? [1.05, -1.05, 1.5, -1.5] : [.55, -.55, .95, -.95]) { const f = dirOf(p.yaw + s), d = lej ? (v ? 2.9 : 2.3) : pre ? (v ? 2.3 : 1.75) * (p.gr.sc > 1.2 ? 1.2 : 1) : v ? 1.5 : 1.15, t = Math.min(d, W.ray(v3(h.x, 1.5, h.z), f, d + .3).t - .22); if (!mj || t > mj.t + .25) mj = { s, t }; } if (!R.cl || Math.abs(mj.t - R.ct) > .5 || R.clj != lej) { R.cs = mj.s; R.cl = 1; R.clj = lej; } R.ct = mj.t; if (mj.t < .6) { R.cam = 0; return; } const f = dirOf(p.yaw + R.cs + (qu ? Math.sin(U.uTime.value * .12) * .12 : 0)); const np = v3(h.x + f.x * mj.t, h.y + (lej ? .25 : pre ? .12 : .03), h.z + f.z * mj.t); if (R.cp && R.cam > .5) R.cp.lerp(np, damp(7, dt)); else R.cp = np; R.ch = pre ? h.clone().lerp(p.gr.rig.wpos('head'), lej ? .3 : .42).setY(h.y - .08) : h.clone().setY(h.y - .02); }
  if (!R.cp) return; const k = smooth(R.cam), q0 = camera.quaternion.clone(), p0 = camera.position.clone(); camera.position.lerpVectors(p0, R.cp, k); const o = new THREE.Object3D(); o.position.copy(camera.position); const M = new THREE.Matrix4().lookAt(camera.position, R.ch, UP); camera.quaternion.copy(q0).slerp(new THREE.Quaternion().setFromRotationMatrix(M), k); camera.fov = lerp(camera.fov, pre ? 54 : 40, k); p.rig.root.visible = true; N.dd = Math.max(N.dd, .6 * k); }; }
