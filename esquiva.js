/* OSARIO — La esquiva: Simón no rueda. Se encoge, se cubre la cabeza y se aparta como puede.
   Si el golpe pasa rozando, el mundo se frena un instante y la cámara se abre. */
{ Object.assign(NP_, {
    /* de lado, hacia su izquierda: se encoge, se tira y frena con la pierna de fuera */
    ezL0: P({ hy: -.27, hr: .1, t: [-.55, .1, .12], h: [.1, .1, .1], ar: [.9, 0, .55], er: 1.5, al: [1.7, 0, -.5], el: 1.7, ll: [.95, -.12], kl: -1.5, lr: [.6, .3], kr: -1.35 }),
    ezL1: P({ hy: -.38, hr: .3, t: [-.85, .15, .42], h: [.3, .25, .2], ar: [.5, 0, 1.15], er: .7, al: [2.35, 0, -.35], el: 1.85, ll: [.85, -.72], kl: -1.15, lr: [.25, .62], kr: -.55 }),
    ezL2: P({ hy: -.36, hr: -.06, t: [-.62, -.22, -.24], h: [.35, -.25, -.1], ar: [.35, 0, .85], er: .5, al: [.75, 0, -.95], el: .45, ll: [1.15, -.42], kl: -1.45, lr: [-.1, .3], kr: -1.25 }),
    ezB0: P({ hy: -.24, t: [-.45, .1, 0], h: [.05, 0, 0], ar: [1.1, 0, .45], er: 1.5, al: [1.6, 0, -.3], el: 1.7, ll: [.85, -.1], kl: -1.35, lr: [.55, .12], kr: -1.3 }),
    ezB1: P({ hy: -.33, t: [-.3, .35, .1], h: [-.1, -.2, 0], ar: [.6, 0, .95], er: .7, al: [1.6, 0, .25], el: 2.05, ll: [1.05, -.15], kl: -.75, lr: [-.35, .15], kr: -1.05 }),
    ezB2: P({ hy: -.33, t: [-.6, .15, -.08], h: [.35, 0, 0], ar: [.4, 0, .9], er: .5, al: [1.1, 0, -.75], el: .7, ll: [1.25, -.2], kl: -1.2, lr: [.1, .28], kr: -1.65 }),
    ezF0: P({ hy: -.27, t: [-.7, .15, 0], h: [.2, 0, 0], ar: [.7, 0, .5], er: 1.4, al: [1.9, 0, -.4], el: 1.8, ll: [1.1, -.1], kl: -1.5, lr: [.3, .1], kr: -1.2 }),
    ezF1: P({ hy: -.34, t: [-1.05, .2, .1], h: [.3, .1, 0], ar: [-.35, 0, .7], er: .5, al: [2.5, 0, -.3], el: 1.9, ll: [1.45, -.1], kl: -1.3, lr: [-.45, .12], kr: -.75 }),
    ezF2: P({ hy: -.3, t: [-.75, -.2, -.08], h: [.5, .15, 0], ar: [.2, 0, .8], er: .5, al: [.8, 0, -.8], el: .5, ll: [.2, -.15], kl: -1.35, lr: [1.15, .15], kr: -1.35 }),
  });
  /* hacia la derecha es el reflejo, menos los brazos: el hacha sigue en la misma mano */
  for (const i of [0, 1, 2]) { const L = NP_['ezL' + i], R = L.slice(); for (const j of [2, 4, 5, 7, 8]) R[j] *= -1; R[17] = L[20]; R[18] = -L[21]; R[19] = L[22]; R[20] = L[17]; R[21] = -L[18]; R[22] = L[19]; NP_['ezR' + i] = R; }
  for (const k in NP_) if (/^ez[LRBF]\d$/.test(k)) NP_[k].mq = [k[3] == '1' ? 34 : 52, 0, 0]; }

const EZ = { cur: 0, cl: 0, ult: -9, rol: 0, f0: 0 }, EZT = .56;
/* hacia dónde se aparta respecto a donde mira */
function esqIni(p) { const r = angDiff(p.yaw, p.ry), a = Math.abs(r); p.ez = p.atras && a > 2.35 ? 'B' : a > .75 && a <= 2.35 ? (r > 0 ? 'L' : 'R') : a > 2.35 ? 'B' : 'F'; p.ezp = 0; }
function esqUpd(p, dt) {
  if (!p.t || p.t <= dt * 1.5 || !p.ez) esqIni(p); const t = p.t, k = p.ez;
  if (k == 'F') p.turn(p.ry, dt, 16);
  if (!p.ezp && t > .3) { p.ezp = 1; NS.play('paso', null, 1.9); burst(v3(p.pos.x, .06, p.pos.z), 7, DUST, { sp: 1.5, size: .05 }); shake(.05); }
  const v = t < .06 ? 4.5 : t < .3 ? 8.4 : t < .4 ? 8.4 - (t - .3) * 58 : 1.4;
  return [v, NP_['ez' + k + (t < .075 ? 0 : t < .29 ? 1 : 2)], t < .075 ? 34 : t < .29 ? 22 : 15]; }

/* Por los pelos: medio segundo largo en el que todo va despacio menos la cabeza */
function rozaE() { const T = performance.now() / 1000, p = N.p; if (T - EZ.ult < 1.6) return 0; EZ.ult = T; EZ.cur = 1.05; EZ.rol = p.ez == 'L' ? 1 : p.ez == 'R' ? -1 : .4; NS.play('esquiva'); vib([12, 30, 22]); return 1; }
function ritmoE() { const c = EZ.cur; return c <= 0 ? 1 : c > .32 ? .24 : lerp(1, .24, smooth(c / .32)); }
{ const g0 = golpeaJ; golpeaJ = (e, dm, r, ...o) => { const p = N.p, d = e.pos ? dist2(e.pos, p.pos) : 9, si = viva(p) && p.st == 'rueda' && p.inv > 0 && p.t < .32 && d < r + 1.1; const q = g0(e, dm, r, ...o); if (si && viva(p)) { rozaE(); N.len = 0; } return q; };
  const n0 = nPaso; nPaso = raw => { if (EZ.cur > 0 && (N.md != 'juego' || !viva(N.p))) EZ.cur = 0; if (N.md == 'juego') EZ.cur = Math.max(0, EZ.cur - raw); const m = EZ.cur > .25 ? 1 : 0; EZ.cl += (m - EZ.cl) * (1 - Math.exp(-(m ? 11 : 5) * raw)); n0(raw); };
  /* la cámara se echa atrás y se tuerce un poco, sin meterse en la pared */
  const c0 = camara; camara = (p, dt) => { c0(p, dt); const c = EZ.cl; if (c < .01) { if (EZ.f0) { EZ.f0 = 0; } return; } EZ.f0 = 1; const f = v3(0, 0, 1).applyQuaternion(camera.quaternion), h = W.ray(camera.position, f, 1.2); camera.position.addScaledVector(f, Math.min(.75 * c, Math.max(0, (h.n ? h.t : 1.2) - .3))); camera.position.y -= .12 * c; camera.rotation.z += EZ.rol * .045 * c; camera.fov += 9 * c; camera.updateProjectionMatrix(); }; }
