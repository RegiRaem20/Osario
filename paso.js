'use strict';
/* OSARIO — El paso de Simón: el pie que apoya se queda quieto en el suelo y el cuerpo pasa por encima.
   Antes las piernas eran un balanceo que no dependía de lo que avanzaba, y con la palanca a medias patinaba. */
/* pasos por segundo según la velocidad */
function zancada(v) { return 1.3 + .55 * v - .02 * v * v; }
const PIE_ = { v: v3(), m: new THREE.Matrix4() };
{ const p0 = pasos; pasos = (p, ps, vf, vs, dt) => { const r = p0(p, ps, vf, vs, dt), v = Math.hypot(vf, vs), R = p.rig, z = R.zan ||= { w: 0, t: 0, f: 1, l: 0 }; if (v > .3) { const n = zancada(v), ci = 2 * v / n, k = damp(14, dt || .016); z.D = clamp(.8 / ci, .2, .62); z.S = z.D * ci; z.v = v; z.ph = p.ph; z.f = lerp(z.f, vf / v, k); z.l = lerp(z.l, vs / v, k); z.on = clamp((v - .3) / .5, 0, 1); } else z.on = 0; z.t = U.uTime.value; return r; }; }
/* dónde va cada pie: apoyo que retrocede a la velocidad del cuerpo y vuelo que lo adelanta */
function pieEn(z, u, o) { u -= Math.floor(u); const run = clamp((z.v - 3) / 2, 0, 1); if (u < z.D) { o.a = z.S * (.5 - u / z.D); o.h = 0; } else { const w = (u - z.D) / (1 - z.D), e = w * w * (3 - 2 * w); o.a = z.S * (e - .5); o.h = (.09 + .035 * z.v * (.4 + run)) * Math.sin(Math.PI * Math.pow(w, .8)); o.a -= run * .1 * Math.sin(Math.PI * w); } return o; }
{ const a0 = Rig.prototype.apply, o = { a: 0, h: 0 }, A1 = .46, A2 = .46; Rig.prototype.apply = function () {
  a0.call(this); const z = this.zan; if (!z || !N.p || N.p.rig != this || !z.v) return; const T = U.uTime.value, dt = clamp(T - (z.u ?? T), 0, .1); z.u = T; const q = T - z.t < .03 && !this.hor && !N.p.rd ? z.on : 0; z.w += clamp(q - z.w, -dt * 9, dt * 9); if (z.w < .01 || this.lost.lL || this.lost.lR) return;
  const H = this.j.hips; H.position.y -= .035 * z.w; H.updateMatrix(); PIE_.m.copy(H.matrix).invert(); const u0 = (z.ph - Math.PI / 2) / (Math.PI * 2);
  for (const [n, s, c] of [['L', -1, 0], ['R', 1, .5]]) { const l = this.j['l' + n], k = this.j['k' + n]; if (!l || !k) continue; pieEn(z, u0 + c, o); const t = PIE_.v.set(s * .085 + z.l * o.a, .02 + o.h, .012 - z.f * o.a).applyMatrix4(PIE_.m).sub(l.position), d = clamp(t.length(), .3, A1 + A2 - .006); t.setLength(d);
    const ka = -Math.acos(clamp((d * d - A1 * A1 - A2 * A2) / (2 * A1 * A2), -1, 1)), M = A1 + A2 * Math.cos(ka), rz = Math.asin(clamp(t.x / M, -.9, .9)), y0 = -Math.cos(rz) * M, z0 = -A2 * Math.sin(ka); let ra = Math.atan2(t.z, t.y) - Math.atan2(z0, y0); ra = Math.atan2(Math.sin(ra), Math.cos(ra));
    l.rotation.set(lerp(l.rotation.x, ra, z.w), 0, lerp(l.rotation.z, rz, z.w)); k.rotation.x = lerp(k.rotation.x, ka, z.w); } }; }
