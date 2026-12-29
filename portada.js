'use strict';
/* OSARIO — La portada: continuar, partida nueva, cargar partida, controles y opciones. Cada partida guardada enseña una foto del momento, el sitio y la hora */

const POR = { sel: 0, de: 'menu', modo: 'carga', mini: 0, ult: 0 };
{ const st = document.createElement('style'); st.textContent = `
#menu .list.pri{gap:2px}#menu button[hidden],.opt[hidden]{display:none!important}#menu .list.pri button{min-width:300px}#menu #pcon small{max-width:34ch;white-space:normal}
#ncar>div{width:min(980px,calc(100vw - 32px))}#ncar .car{display:grid;grid-template-columns:minmax(0,1fr) minmax(260px,360px);gap:18px;align-items:start}
#ncl{display:grid;gap:6px;max-height:58vh;overflow-y:auto;overscroll-behavior:contain;padding-right:4px}
#ncl button{display:grid;grid-template-columns:112px minmax(0,1fr);gap:12px;align-items:center;margin:0;padding:6px;text-align:left;border:1px solid #6b5c3a55;background:#0d0b0a99;box-shadow:none;min-height:75px;width:100%;color:inherit;font:inherit}
#ncl button.on{border-color:#d9c48f;background:#241a14cc}#ncl button:hover{border-color:#c9b98f}#ncl button:focus-visible{outline:2px solid #d9c48f;outline-offset:1px}#ncl b{display:block;font-size:18px;line-height:1.2}#ncl small{display:block;font-size:14px;line-height:1.35;opacity:.8}
.mini{display:block;width:112px;height:63px;object-fit:cover;background:#0a0807}#ncfi .mini{width:100%;height:auto;aspect-ratio:16/9;border:1px solid #6b5c3a66}
#ncfi dl{display:grid;grid-template-columns:auto 1fr;gap:3px 14px;margin:10px 0 12px;font-size:16px}#ncfi dt{opacity:.65}#ncfi dd{margin:0}#ncfi h3{margin:10px 0 0;font-size:21px}#ncfi{min-width:0}#ncfi dd{overflow-wrap:anywhere}#ncfi .rgo{display:flex;flex-wrap:wrap;gap:8px}#ncfi .rgo button{margin:0}#ncfi .si{color:#ffb4a2}
@media(max-width:760px){#ncar .car{grid-template-columns:minmax(0,1fr)}#ncfi{order:-1;display:grid;grid-template-columns:minmax(0,1fr)}#ncl{max-height:none;overflow:visible}#ncfi dl{font-size:15px;margin:8px 0}}
@media(orientation:landscape) and (max-height:560px){#ncar h2{font-size:34px;margin:0 0 6px}#ncl{max-height:62vh}#ncfi h3{font-size:18px;margin-top:6px}#ncfi dl{font-size:14px;margin:6px 0 8px}#ncfi .mini{max-height:26vh}#ncar .car{gap:12px;grid-template-columns:minmax(0,1fr) minmax(220px,300px)}#menu .list.pri{grid-template-columns:auto auto}#menu .list.pri button{min-width:230px}}`; document.head.append(st); }

const leeN = n => { try { return JSON.parse(localStorage.getItem('osario.' + claveR('ngp', n))); } catch (e) { return null; } };
const miniR = n => { try { return localStorage.getItem('osario.mini' + n) || ''; } catch (e) { return ''; } };
const ranuras_ = () => Array.from({ length: NRAN }, (_, i) => ({ n: i + 1, s: leeR(i + 1), g: leeN(i + 1) })).filter(q => q.s || q.g);
/* la última de verdad: por fecha; las de versiones viejas no la llevan y van detrás, con la que tuvieras elegida primero */
const ultimaR = () => ranuras_().filter(q => q.s).sort((a, b) => (b.s.fe || 0) - (a.s.fe || 0) || (b.n == RAN_.n) - (a.n == RAN_.n))[0];
const fechaR = t => { if (!t) return 'Sin fecha'; const d = new Date(t), h = new Date(), H = d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }), a = new Date(h - 864e5); return d.toDateString() == h.toDateString() ? 'Hoy, ' + H : d.toDateString() == a.toDateString() ? 'Ayer, ' + H : d.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' }) + ', ' + H; };
const nivelR = s => 1 + Object.values(s.niv || {}).reduce((a, b) => a + b, 0);
const sitioR = s => s.esp ? 'Al otro lado de la Puerta' : zonaR(s);
const salvR = s => Object.keys(s.npc || {}).filter(k => k != 'nic' && s.npc[k]?.san && !s.npc[k].m).length;
const fotoR = n => { const m = miniR(n); return m.startsWith('data:image/jpeg') ? `<img class="mini" src="${m}" alt="">` : '<span class="mini"></span>'; };

/* ---------- Portada ---------- */
{ const L = document.querySelector('#menu .list'), oc = L.querySelector('span[hidden]'); $('menu').querySelectorAll('.list>button').forEach(b => b.remove()); $('mran').remove(); L.classList.add('pri'); L.insertAdjacentHTML('beforeend', '<button data-a="pcon" id="pcon">Continuar<small></small></button><button data-a="pnue">Nueva partida</button><button data-a="pcar" id="pcar">Cargar partida</button><button data-a="ctrl">Controles</button><button data-a="opt">Opciones</button>'); oc.insertAdjacentHTML('beforeend', '<div id="mran"></div>');
  const s = document.createElement('section'); s.id = 'ncar'; s.className = 'scr panel'; s.innerHTML = '<div><h2 id="nch">Cargar partida</h2><p id="ncp" hidden></p><div class="car"><div id="ncl"></div><div id="ncfi"></div></div><button class="bk" data-a="pvol">Volver</button></div>'; $('nini').after(s);
  const P = $('npausa').querySelector('[data-a="ctrl"]'); P.insertAdjacentHTML('beforebegin', '<button data-a="pcarj">Cargar partida</button>'); const D = $('ndead').querySelector('[data-a="menu"]'); D?.insertAdjacentHTML('beforebegin', '<button data-a="pcarj">Cargar otra partida</button>'); }
function pintaP() { const u = ultimaR(), c = $('pcon'); c.hidden = !u; $('pcar').hidden = !ranuras_().length; if (u) c.querySelector('small').textContent = `${sitioR(u.s)}. Nivel ${nivelR(u.s)}. ${fechaR(u.s.fe)}`; }
function pintaC() { const L = ranuras_().sort((a, b) => (b.s?.fe || 0) - (a.s?.fe || 0) || a.n - b.n); if (!L.some(q => q.n == POR.sel)) POR.sel = L[0]?.n || 0; const el = POR.modo == 'pisa'; $('nch').textContent = el ? 'Elige cuál se borra' : 'Cargar partida'; $('ncp').hidden = !el; $('ncp').textContent = 'Los ocho huecos están llenos. La partida nueva ocupará el sitio de la que elijas.';
  $('ncl').innerHTML = L.map(({ n, s }) => `<button data-a="pel${n}" class="${n == POR.sel ? 'on' : ''}" aria-pressed="${n == POR.sel}">${fotoR(n)}<span><b>${s ? sitioR(s) : 'Terminada'}</b><small>${s ? `Nivel ${nivelR(s)}. ${duraR(s.t || 0)} jugados<br>${fechaR(s.fe)}` : 'Lista para empezar otra vuelta'}</small></span></button>`).join('') || '<p>No hay ninguna partida guardada.</p>';
  const q = L.find(q => q.n == POR.sel), s = q?.s; $('ncfi').innerHTML = !q ? '' : `${fotoR(q.n)}<h3>Partida ${q.n}</h3><dl>${s ? `<dt>Sitio</dt><dd>${sitioR(s)}</dd><dt>Nivel</dt><dd>${nivelR(s)}</dd><dt>Caras</dt><dd>${6 - faltan(s).length} de 6</dd><dt>A salvo</dt><dd>${salvR(s) ? salvR(s) + (salvR(s) == 1 ? ' vecino' : ' vecinos') : 'Nadie todavía'}</dd><dt>Dificultad</dt><dd>${['Recluta', 'Veterano', 'Osario', 'Leyenda'][s.dif ?? 1]}</dd><dt>Tiempo</dt><dd>${duraR(s.t || 0)}</dd><dt>Guardada</dt><dd>${fechaR(s.fe)}</dd>` : '<dt>Estado</dt><dd>Terminada</dd>'}</dl><div class="rgo">${el ? '<button class="bk go" data-a="ppis">Borrar y empezar</button>' : `<button class="bk go" data-a="pok">${s ? 'Cargar' : 'Otra vuelta'}</button><button class="bk${RBOR == q.n ? ' si' : ''}" data-a="pbo">${RBOR == q.n ? 'Sí, borrar para siempre' : 'Borrar'}</button>`}</div>`; }
const usaR = n => { RAN_.n = n; store.set('ran', n); };
const borraR = n => { for (const k of [claveR('fila', n), claveR('ngp', n), 'mini' + n]) localStorage.removeItem('osario.' + k); };
{ const r0 = raidAct; raidAct = (a, ...r) => {
  if (a == 'pcon') { const u = ultimaR(); if (u) { usaR(u.n); r0('ncont'); } return true; }
  if (a == 'pnue') { let n = 0; for (let i = 1; i <= NRAN && !n; i++) if (!leeR(i) && !leeN(i)) n = i; if (n) { usaR(n); r0('nnew'); } else { POR.modo = 'pisa'; POR.de = 'menu'; pintaC(); show('ncar'); } return true; }
  if (a == 'pcar' || a == 'pcarj') { POR.modo = 'carga'; POR.de = a == 'pcar' ? 'menu' : N.md == 'pausa' ? 'npausa' : 'ndead'; POR.sel = a == 'pcar' ? 0 : RAN_.n; RBOR = 0; pintaC(); show('ncar'); return true; }
  if (/^pel\d$/.test(a)) { const n = +a[3]; if (POR.sel == n && POR.modo == 'carga' && leeR(n)) return raidAct('pok'); POR.sel = n; RBOR = 0; pintaC(); $('ncl').querySelector('.on')?.focus({ preventScroll: true }); return true; }
  if (a == 'pok') { const n = POR.sel; if (!n) return true; usaR(n); if (leeR(n)) r0('ncont'); else r0('nnew'); return true; }
  if (a == 'pbo') { const n = POR.sel; if (RBOR != n) RBOR = n; else { RBOR = 0; borraR(n); if (POR.de == 'npausa' && n == RAN_.n) guarda(); } pintaC(); return true; }
  if (a == 'ppis') { borraR(POR.sel); usaR(POR.sel); r0('nnew'); return true; }
  if (a == 'pvol') { RBOR = 0; show(POR.de); return true; }
  return r0(a, ...r); };
  const s0 = show; show = (id, ...r) => { if (id == 'ncar') { COLA_DE.length = 0; $('sub').classList.remove('on'); } if (id == 'menu') { pintaP(); COLA_DE.length = 0; $('sub').classList.remove('on'); } return s0(id, ...r); }; pintaP(); }
{ const n0 = ndif; ndif = () => { n0(); $('nborra').textContent = 'Se guarda sola mientras juegas.'; }; }
/* Escape cierra la lista */
document.addEventListener('keydown', e => { if (e.code == 'Escape' && $('ncar').classList.contains('on')) { e.preventDefault(); e.stopImmediatePropagation(); raidAct('pvol'); } }, true);

/* ---------- La hora y la foto de cada guardado ---------- */
{ const g0 = guarda, b0 = guardaB, m = () => { if (N.S) N.S.fe = Date.now(); POR.mini = 1; }; guarda = (...a) => { m(); return g0(...a); }; guardaB = (...a) => { m(); return b0(...a); };
  const c = document.createElement('canvas'); c.width = 256; c.height = 144; const x = c.getContext('2d'); const d0 = draw; draw = (...a) => { d0(...a); /* la foto obliga a parar y esperar a la gráfica: solo con el juego en pausa o sentado */ if (!POR.mini || !N.on || !['pausa', 'banco'].includes(N.md)) return; const t = performance.now(); POR.mini = 0; if (POR.ult && t - POR.ult < 15e3) return; POR.ult = t; try { const v = $('view'), W_ = v.width, H_ = v.height, k = Math.max(256 / W_, 144 / H_), w = 256 / k, h = 144 / k; x.filter = 'brightness(1.5)'; x.drawImage(v, (W_ - w) / 2, (H_ - h) / 2, w, h, 0, 0, 256, 144); localStorage.setItem('osario.mini' + RAN_.n, c.toDataURL('image/jpeg', .62)); } catch (e) { } }; const e0 = entra; entra = () => { POR.ult = 0; POR.mini = 0; e0(); }; }
