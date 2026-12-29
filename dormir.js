'use strict';
/* OSARIO — En el móvil, de los 300 que hay en el pueblo solo cuentan los que pueden importar.
   El que está quieto, lejos de Simón y lejos de cualquier vecino sale de las listas (ni piensa, ni se dibuja, ni lo recorre nadie) y vuelve, tal cual estaba, antes de que se le pueda ver.
   Los vecinos, la mujer, los élites y los jefes nunca duermen: el pueblo sigue vivo donde hay alguien. En el ordenador no se usa. */
if (MOV) {
  const PAS = ['quieta', 'observa', 'llora', 'reza', 'come', 'bajo', 'colg'], R0 = () => Math.max(42, NU.uNF.value.y + 12); let t = 0;
  const duerme = e => { e.dor = 1; LIM.L.push(e); scene.remove(e.rig.root, e.rig.shadow); };
  const vuelveE = e => { e.dor = 0; e.dtA = e.dtB = 0; if (e.gone) return; scene.add(e.rig.root, e.rig.shadow); N.ene.push(e); G.agents.push(e); };
  LIM.todos = () => { const L = LIM.L; LIM.L = []; L.forEach(vuelveE); t = 6; };
  const puede = e => viva(e) && PAS.includes(e.st) && !e.viv && !e.vec && !e.vm && !e.mu && !e.hue && !e.rd && !e.gone && !e.K.jefe && !e.K.elit && !e.K.flo && e.kind != 'emud' && !e.qid && !e.acom && !e.eco && !e.cebo && e != N.fij && e != N.jefe && e != N.elx;
  function revisa() { const p = N.p.pos, c = camera.position, V = N.ene.filter(e => e.viv && viva(e)), R = R0(), S = R + 7, cerca = (e, r, v) => { const x = e.pos.x, z = e.pos.z; let a = x - p.x, b = z - p.z; if (a * a + b * b < r * r) return 1; a = x - c.x; b = z - c.z; if (a * a + b * b < r * r) return 1; for (const o of V) { a = x - o.pos.x; b = z - o.pos.z; if (a * a + b * b < v * v) return 1; } return 0; };
    if (LIM.L.length) { const Q = []; LIM.L = LIM.L.filter(e => { if (e.gone) return false; if (!cerca(e, R, 11)) return true; Q.push(e); return false; }); Q.forEach(vuelveE); }
    const D = new Set; for (const e of N.ene) if (puede(e) && !cerca(e, S, 14)) { D.add(e); duerme(e); } if (D.size) { N.ene = N.ene.filter(e => !D.has(e)); G.agents = G.agents.filter(e => !D.has(e)); } }
  { const n0 = nPaso; nPaso = raw => { n0(raw); if (N.md == 'juego' && N.p && N.S?.hacha && (t -= raw) <= 0) { t = .25; revisa(); } }; }
  const CF_ = { x: 0, z: -1 }; { const n0 = nPaso; nPaso = raw => { const e = camera.matrixWorld.elements, l = Math.hypot(e[8], e[10]) || 1; CF_.x = -e[8] / l; CF_.z = -e[10] / l; n0(raw); }; }
  /* tras la niebla, o a la espalda de la cámara, no hace falta mover los huesos de nadie */
  { const s0 = Agent.prototype.sync; Agent.prototype.sync = function () { if (this != N.p && N.on && N.md == 'juego' && !this.rd && !this.K.jefe && this.st != 'dead') { const x = this.pos.x - camera.position.x, z = this.pos.z - camera.position.z, F = NU.uNF.value.y + 7, d = x * x + z * z; if (d > F * F || d > 49 && this != N.p.gr && this != N.p.ob && x * CF_.x + z * CF_.z < -3) { this.rig.root.position.set(this.pos.x, this.y, this.pos.z); this.rig.root.rotation.y = this.yaw; return; } } s0.call(this); }; }
  /* los marcadores no necesitan treinta repasos por segundo */
  { const h0 = hud; let k = 0; hud = f => { if (f || N.md != 'juego' || ++k % 3 == 0) h0(f); }; }
}
