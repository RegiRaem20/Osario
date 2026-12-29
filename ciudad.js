'use strict';
/* OSARIO — Santa Cal: la ciudad de niebla y su pesadilla.
   Cada superficie tiene dos caras: la de la niebla y la de la Vigilia, que se extiende desde el jugador. */
const NU = { uVO: { value: v3() }, uVR: { value: 0 }, uLP: { value: v3() }, uLD: { value: v3(0, 0, -1) }, uLC: { value: v3() }, uNF: { value: new THREE.Vector2(3, 20) }, uMar: { value: 0 }, uInf: { value: 0 }, uCa: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 1, 0)) } };
const PZ = -65; /* dónde está la Puerta */
/* luz por píxel, relieve sacado del alfa de la textura y sombras de la lámpara */
const NVS = `attribute vec3 color; attribute float em; uniform vec3 uTint; uniform float uEm;
varying vec2 vU; varying vec3 vB,vW,vN; varying float vE;
#ifdef CORTE
varying float vX;
#endif
#ifdef HUES
attribute float hue; uniform vec4 uH[96]; uniform vec2 uFq;
#endif
void main(){
#ifdef HUES
 /* cada punto sigue a su hueso aquí, no en el procesador: antes se subían 37.000 puntos en cada imagen */
 vec4 p=vec4(position,1.); int b=int(hue)*3; if(fract(hue)>.25){ float y=min(-p.y,.5),z=p.z,Z=z,q=clamp(.5+p.x/.2,0.,1.),f=clamp(1.25-abs(p.x)/.3,0.,1.); q=q*q*(3.-2.*q); for(int s=0;s<2;s++){ float k=(s==1?q:1.-q)*f,t=-(s==1?uFq.y:uFq.x)*y; if(z<.02) Z+=min(0.,t-.125-z)*k*clamp((.02-z)/.12,0.,1.); else Z+=max(0.,t+.125-z)*k*clamp((z-.02)/.12,0.,1.); } p.y+=abs(Z-z)*.3; p.z=Z; }
 vec4 w=vec4(dot(uH[b],p),dot(uH[b+1],p),dot(uH[b+2],p),1.); vN=vec3(dot(uH[b].xyz,normal),dot(uH[b+1].xyz,normal),dot(uH[b+2].xyz,normal));
#else
 vec4 w=modelMatrix*vec4(position,1.); vN=mat3(modelMatrix)*normal;
#endif
 vE=max(em,uEm); vB=color*uTint; vW=w.xyz; vU=uv;
#ifdef CORTE
 vX=position.x;
#endif
 gl_Position=projectionMatrix*viewMatrix*w; }`;
const NCAB = `precision highp float;
${LEVE ? '#define uBar 1.' : 'uniform float uBar;'}
uniform vec3 uFogC,uVO,uLP,uLD,uLC,uAmb,uSunD,uSunC; uniform vec4 uPL[${NL}]; uniform vec3 uPC[${NL}]; uniform float uFlash,uTime; uniform vec2 uNF; uniform sampler2D uSM; uniform mat4 uSV; uniform float uSO;
varying vec2 vU; varying vec3 vB,vW,vN; varying float vE;
float hs(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y); }
float dp(vec2 u){ return dot(texture2D(uSM,u),vec4(1.,1./255.,1./65025.,0.)); }
float sombra(vec3 w,vec3 n){ if(uBar>.5||uSO<.5) return 1.; vec4 q=uSV*vec4(w+n*.05,1.); if(q.w<.2) return 1.; vec2 u=q.xy/q.w*.5+.5; vec2 b=step(vec2(.004),u)*step(u,vec2(.996)); float z=q.w/16.-.0045, r=1.4/1024.; vec2 k=fract(u*1024.)-.5;
 float s=step(z,dp(u+vec2(-r,-r*.4)))+step(z,dp(u+vec2(r*.4,-r)))+step(z,dp(u+vec2(r,r*.4)))+step(z,dp(u+vec2(-r*.4,r))); return mix(1.,s*.25,b.x*b.y); }
vec3 relieve(vec3 N,vec2 u,float hx,float hy,float k){ if(k<=0.||uBar>.5) return N; vec3 px=dFdx(vW),py=dFdy(vW); vec2 ux=dFdx(u),uy=dFdy(u); vec3 a=cross(py,N),b=cross(N,px); vec3 T=a*ux.x+b*uy.x,B=a*ux.y+b*uy.y; float m=max(dot(T,T),dot(B,B)); if(m<1e-14) return N; return normalize(N-(T*hx+B*hy)*inversesqrt(m)*k); }
/* x: difusa acumulada; el brillo húmedo va en brillo */
vec3 luces(vec3 N,vec3 V,float g,out vec3 brillo){ vec3 L=uAmb*(.8+.3*N.y)+uSunC*max(dot(N,uSunD),0.); brillo=vec3(0.);
 for(int i=0;i<${LEVE ? 4 : NL};i++){ if(uBar>.5&&i>3) break; vec3 d=uPL[i].xyz-vW; float l=length(d),a=1.-l/uPL[i].w; if(a<=0.) continue; d/=max(l,.01); vec3 c=uPC[i]*a*a; L+=c*(.2+.95*max(0.,dot(N,d))); if(uBar<.5||i<1) brillo+=c*pow(max(0.,dot(N,normalize(d-V))),26.)*g; }
 return L; }
vec3 lampara(vec3 N,vec3 V,float g,vec3 alb,inout vec3 brillo){ if(uLC.x<=0.) return vec3(0.); vec3 L=uLP-vW; float l=length(L); L/=l; float k=smoothstep(.62,.95,dot(-L,uLD)),a=max(0.,1.-l/19.); float s=k*a>.001?sombra(vW,N):0.; vec3 c=uLC*k*a*smoothstep(-.6,4.2,l)*1.05*mix(.08,1.,s); brillo+=c*pow(max(0.,dot(N,normalize(L-V))),30.)*g; return alb*c*(.16+1.05*max(0.,dot(N,L))); }
vec3 niebla(vec3 c,vec3 V,float d,float t){ float f=clamp((d-uNF.x)/(uNF.y-uNF.x),0.,1.); f=1.-(1.-f)*(1.-f); if(uBar>.5) return mix(c,uFogC+uLC*.05*pow(max(0.,dot(V,uLD)),12.),f*(1.-t*.25)); vec2 q=vW.xz*.22+vec2(uTime*.11,uTime*.05); float m=ns(q+vW.y*.35)*.65+ns(q*2.3-uTime*.07)*.35; f=clamp(f+(m-.5)*.42*f*(1.-f)*2.,0.,1.); vec3 F=uFogC*(.9+m*.2)+uLC*.05*pow(max(0.,dot(V,uLD)),12.); return mix(c,F,f*(1.-t*.25)); }
`;
const NFS = NCAB + `uniform sampler2D map,map2; uniform float uVR,uOne,uFo,uInf; uniform vec4 uCa[4];
/* el infierno por debajo de todo: basalto, carne y lava en las juntas */
vec3 infierno(inout vec4 t,vec3 w,vec3 N){ float lu=dot(t.rgb,vec3(.3,.59,.11)),ve=clamp((max(t.g,t.b)-t.r)*3.2,0.,1.); vec3 c=mix(vec3(.04,.03,.036),vec3(.21,.125,.12),smoothstep(.06,.42,lu)); c=mix(c,vec3(.36,.17,.13),smoothstep(.4,.62,lu)); c=mix(c,vec3(.72,.58,.46),smoothstep(.6,.95,lu)); t.rgb=mix(c,t.rgb*vec3(.9,.62,.55),.3*(1.-ve));
 vec2 q=mix(w.xz,vec2(w.x+w.z,w.y),step(abs(N.y),.6)); float z=uBar>.5?ns(q*.31+3.):ns(q*.31+3.)*.62+ns(q*.93+uTime*.02)*.38, zo=smoothstep(.43,.66,z), gr=(1.-smoothstep(.19,.36,t.a))*(1.-smoothstep(.1,.3,lu)), v=0.; if(uBar<.5){ float k=abs(ns(q*1.7+ns(q*3.1)*.7)-.5); v=(1.-smoothstep(.0,.035,k))*smoothstep(.54,.74,z); }
 float pu=.62+.38*sin(uTime*1.1+z*24.), h=clamp(max(gr,v)*zo,0.,1.)*pu; t.rgb*=1.-.55*zo*(1.-h); return mix(vec3(.75,.06,.01),vec3(1.7,.72,.16),h*h)*h+vec3(.85,.2,.03)*ve*.42*pu; }
float h2(vec3 p){ p=floor(p*3.); return fract(sin(dot(p,vec3(12.98,78.23,37.7)))*43758.5); }
float ns3(vec3 p){ return ns(p.xy+p.z*1.7)*.5+ns(p.zy-p.x*1.3)*.5; }
void main(){ vec2 u=vU,x=vec2(1./400.,0.); vec4 t; float hx=0.,hy=0.; vec3 e=vec3(0.);
 if(uOne>.5||uVR<=0.){ t=texture2D(map,u); if(uBar<.5&&uFo>.5) { hx=texture2D(map,u+x.xy).a-t.a; hy=texture2D(map,u+x.yx).a-t.a; } }
 else { vec4 a=texture2D(map,u),b=texture2D(map2,u); vec2 ha=vec2(texture2D(map,u+x.xy).a,texture2D(map,u+x.yx).a)-a.a,hb=vec2(texture2D(map2,u+x.xy).a,texture2D(map2,u+x.yx).a)-b.a; float q=uVR-distance(vW,uVO)-ns3(vW*2.2)*2.6; float m=smoothstep(0.,.12,q); t=mix(a,b,m); vec2 h=mix(ha,hb,m); hx=h.x; hy=h.y; e=vec3(1.3,.2,.05)*step(0.,q)*max(0.,1.-q/.7); }
 float gl=mix(t.a,clamp((t.a-.66)/.34,0.,1.),uFo); vec3 V=vW-cameraPosition; float d=length(V); V/=d; vec3 N=normalize(vN)*(gl_FrontFacing?1.:-1.); N=relieve(N,u,hx,hy,uFo*6.5*clamp(1.-d/16.,0.,1.));
 if(uOne<.5){ if(uInf>.5) e+=infierno(t,vW,vN); else { float ca=0.; for(int i=0;i<4;i++){ if(uCa[i].w<=0.) continue; ca=max(ca,uCa[i].w*(1.-smoothstep(uCa[i].z*.72,uCa[i].z,distance(vW.xz,uCa[i].xy)))); } if(ca>.01){ vec2 cq=mix(vW.xz,vec2(vW.x+vW.z,vW.y),step(abs(vN.y),.6)); float cn=ns(cq*.23+7.)*.6+ns(cq*.9)*.4, ck=smoothstep(cn-.05,cn+.1,ca*1.15-.12); if(ck>0.){ vec4 t1=t; vec3 e1=infierno(t1,vW,vN); t=mix(t,t1,ck); e+=e1*ck; e+=vec3(.5,.05,.02)*ck*(1.-ck)*.9; } } } } if(uBar<.5&&d<9.){ vec2 gq=mix(vW.xz,vec2(vW.x+vW.z,vW.y),step(abs(vN.y),.6)); float g1=ns(gq*13.)*.5+ns(gq*37.)*.32+ns(gq*83.)*.18, su=ns(gq*vec2(.55,.8)+3.)*.6+ns(gq*2.1)*.4; float pi=smoothstep(.5,.0,vW.y-.05-su*.7)*step(abs(vN.y),.6); t.rgb*=mix(1.,(.62+.76*g1)*(.82+.36*su)*(1.-pi*.38),smoothstep(9.,3.5,d)); } vec3 alb=t.rgb*vB; float mo=uFo*(.22+.6*(1.-min(1.,t.a*1.7)))+.05; vec3 br; vec3 L=luces(N,V,mo,br); vec3 c=alb*L; c+=lampara(N,V,mo*.8,alb,br); c+=br*(.35+alb); c=mix(c,t.rgb*1.1,max(gl*(1.-vE),0.)); c=mix(c,alb,vE);
 c=mix(c+e,vec3(1.,.9,.8),uFlash); gl_FragColor=vec4(niebla(c,V,d,gl),1.); }`;
const SOMB = { uSM: { value: null }, uSV: { value: new THREE.Matrix4() }, uSO: { value: 0 }, uBar: { value: 0 } };
const suave = t => { if (!t || t.suav) return t; t.suav = 1; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = LEVE ? 2 : 4; t.needsUpdate = true; return t; };
function nmat(a, b, o = {}) { suave(a); suave(b); return new THREE.ShaderMaterial({ vertexShader: NVS, fragmentShader: NFS, side: o.side || THREE.FrontSide, uniforms: { ...U, ...NU, ...SOMB, map: { value: a }, map2: { value: b || a }, uTint: { value: v3(1, 1, 1) }, uEm: { value: 0 }, uFlash: { value: 0 }, uFo: { value: 0 }, uOne: { value: b ? 0 : 1 } } }); }

/* ---------- Texturas: [niebla, Vigilia] ---------- */
const carne = (x, y, s = 0) => { const n = fbm(x, y + Math.sin(x / 7) * 4, 60 + s), v = Math.abs(vnoise(x / 9, y / 9, 7, 61 + s) - .5), w = Math.abs(vnoise(x / 5, y / 13, 13, 63 + s) - .5); if (v < .035) return [74, 14, 16]; if (w < .03) return [150, 96, 84]; return [92 + n * 70, 26 + n * 26, 24 + n * 20]; };
const oxido = (x, y, s = 0) => { const n = fbm(x, y, 70 + s), g = vnoise(x, y / 14, 64, 71 + s); return [44 + n * 74 + g * 18, 22 + n * 34 + g * 6, 16 + n * 18]; };
const mugre = (x, y) => .55 + fbm(x, y, 44) * .7 - (vnoise(x, y / 20, 64, 45) > .72 ? .16 : 0);
const NTEX = {
  suelo: [mkTex(64, 64, (x, y) => { const r = y >> 3, X = x + (r & 1 ? 4 : 0), g = hash((X >> 3) & 7, r, 2), n = .5 + fbm(x, y, 5) * .6; if (y % 8 == 0 || X % 8 == 0) return mul([40, 42, 44], n); const c = 78 + g * 26; return fbm(x, y, 88) > .6 ? mul([168, 168, 160], n) : mul([c, c + 1, c + 2], n * (y % 8 == 1 ? 1.25 : 1)); }),
    mkTex(64, 64, (x, y) => { const X = x % 8, Y = y % 8; if (X < 2 || Y < 2) return mul(oxido(x, y), X == 0 || Y == 0 ? 1.5 : .9); return fbm(x, y, 92) > .55 ? [70, 8, 10] : [12, 6, 7]; })],
  fach: [mkTex(64, 64, (x, y) => { const n = mugre(x, y), X = x % 32, id = x >> 5; if (X > 7 && X < 25 && y > 12 && y < 50) { if (X < 9 || X > 23 || y < 14 || y > 48) return mul([128, 126, 118], n); if (id) return mul([62, 74, 70], n * (y % 4 < 1 ? .45 : 1) * (X == 16 ? .3 : 1)); if ((y + X * .5 | 0) % 13 < 5 && y > 18) return mul([92, 78, 62], n * ((y + X * .5 | 0) % 13 == 0 ? .5 : 1)); if (X == 16 || y == 30) return [60, 58, 54]; return [16, 18, 20]; } if (y > 50 && y < 54 && X > 5 && X < 27) return mul([140, 138, 128], n); if (y < 4) return mul([96, 95, 90], n); return mul([128, 126, 118], n * (hash(x >> 1, y >> 1, 8) > .94 ? .7 : 1)); }),
    mkTex(64, 64, (x, y) => { const X = x % 32; if (X > 7 && X < 25 && y > 12 && y < 50) { const r = Math.hypot((X - 16) / 8.5, (y - 31) / 19); if (r < .72) return y % 7 < 2 && r > .3 ? [120, 96, 78] : [10, 3, 4]; if (r < 1) return mul(carne(x, y, 4), 1.35); } return (y % 22 < 2) ? oxido(x, y) : carne(x, y); })],
  lad: [mkTex(64, 64, (x, y) => { const r = y >> 3, X = x + (r & 1 ? 8 : 0), g = hash(X >> 4 & 3, r, 3), n = mugre(x, y); if (y % 8 == 0 || X % 16 == 0) return mul([62, 62, 60], n); return mul(mixc([104, 74, 66], [84, 82, 78], g), n * (y % 8 == 1 ? 1.2 : 1)); }),
    mkTex(64, 64, (x, y) => { const r = y >> 3, X = x + (r & 1 ? 8 : 0); if (y % 8 == 0 || X % 16 == 0) return hash(x >> 2, y) > .5 ? [120, 14, 16] : [30, 6, 8]; return oxido(x, y, 3); })],
  enl: [mkTex(64, 64, (x, y) => { const n = mugre(x, y); if (y > 40) { if (y < 43) return mul([70, 62, 52], n); return mul([72, 92, 84], n * (x % 16 == 0 ? .6 : 1)); } const p = fbm(x, y, 47) > .62; return mul(p ? [110, 100, 88] : [158, 156, 142], n); }),
    mkTex(64, 64, (x, y) => { if (y > 40) return x % 8 < 1 ? [18, 8, 8] : oxido(x, y, 1); const p = fbm(x, y, 47) > .5; return p ? carne(x, y, 2) : mul([118, 92, 78], .4 + fbm(x, y, 9) * .7); })],
  azul: [mkTex(64, 64, (x, y) => { const n = mugre(x, y); if (x % 8 == 0 || y % 8 == 0) return mul([96, 98, 92], n); if (hash(x >> 3, y >> 3, 7) > .93) return mul([70, 66, 58], n); return mul(y > 44 ? [94, 124, 116] : [176, 180, 168], n * (y % 8 == 1 ? 1.12 : 1)); }),
    mkTex(64, 64, (x, y) => { const b = vnoise(x / 2, y / 18, 32, 77) > .58; if (x % 8 == 0 || y % 8 == 0) return [34, 12, 12]; if (hash(x >> 3, y >> 3, 7) > .8) return carne(x, y, 5); return b ? mul([120, 16, 18], .6 + fbm(x, y) * .7) : mul([112, 88, 70], .45 + fbm(x, y) * .7); })],
  losa: [mkTex(64, 64, (x, y) => { const k = ((x >> 4) + (y >> 4)) & 1, n = mugre(x, y); if (x % 16 == 0 || y % 16 == 0) return [36, 36, 36]; return mul(k ? [126, 124, 114] : [58, 60, 60], n); }),
    mkTex(64, 64, (x, y) => { const X = (x + y) % 10, Y = (x - y + 64) % 10; if (X < 2 || Y < 2) return oxido(x, y, 6); return fbm(x, y, 95) > .52 ? [84, 10, 12] : [16, 5, 6]; })],
  mad: [mkTex(64, 64, (x, y) => { const p = x >> 4, n = .5 + vnoise(x, y / 12, 64, p) * .6; if (x % 16 == 0) return [24, 20, 18]; return mul([96, 78, 60], n * (.85 + hash(p, 1) * .3)); }),
    mkTex(64, 64, (x, y) => { const p = x >> 4; if (x % 16 == 0) return [70, 8, 8]; if (x % 16 == 8 && y % 16 == 8) return [180, 160, 130]; return mul(oxido(x, y, 8), .55 + hash(p, 3) * .4); })],
  hier: [mkTex(64, 64, (x, y) => { const n = mugre(x, y), r = fbm(x, y, 12); if (x % 32 == 0 || y % 32 == 0) return [30, 32, 34]; return mul(r > .58 ? [108, 74, 56] : [92, 98, 98], n); }), mkTex(64, 64, (x, y) => x % 32 == 0 || y % 32 == 0 ? [90, 10, 10] : oxido(x, y, 9))],
  pied: [mkTex(64, 64, (x, y) => { const r = y >> 4, X = x + (r & 1 ? 16 : 0), n = mugre(x, y); if (y % 16 == 0 || X % 32 == 0) return mul([52, 54, 54], n); return mul([122, 122, 116], n * (.88 + hash(X >> 5 & 1, r) * .2)); }),
    mkTex(64, 64, (x, y) => { const r = y >> 4, X = x + (r & 1 ? 16 : 0); if (y % 16 < 2 || X % 32 < 2) return carne(x, y, 7); return mul([88, 66, 60], .35 + fbm(x, y, 21) * .9); })],
  cal: [mkTex(64, 64, (x, y) => mul([206, 204, 196], .62 + fbm(x, y, 51) * .5)), mkTex(64, 64, (x, y) => fbm(x, y, 53) > .56 ? [96, 18, 18] : mul([150, 120, 106], .5 + fbm(x, y, 51) * .6))],
  tela: [mkTex(64, 64, (x, y) => mul([176, 172, 160], .5 + vnoise(x / 3, y / 16, 21, 5) * .5 + fbm(x, y, 5) * .25)), mkTex(64, 64, (x, y) => { const b = fbm(x, y, 15); return b > .5 ? [104, 12, 14] : mul([150, 128, 108], .4 + vnoise(x / 3, y / 16, 21, 5) * .7); })],
  osc: [mkTex(16, 16, () => [6, 7, 8]), mkTex(16, 16, (x, y) => hash(x, y) > .8 ? [60, 6, 8] : [8, 3, 4])]
};
function letrero(t, c = [206, 200, 180], f = [34, 40, 42]) { const k = document.createElement('canvas'); k.width = 512; k.height = 96; const x = k.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#000'; x.fillRect(0, 0, 512, 96); x.fillStyle = '#fff'; x.font = 'bold 60px Georgia,serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 256, 52, 480); const d = x.getImageData(0, 0, 512, 96).data; const T = mkTex(512, 96, (a, b) => { const v = d[(b * 512 + a) * 4] / 255 * (fbm(a / 2, b / 2, 9) > .34 ? 1 : .35), n = .55 + fbm(a / 4, b / 4, 4) * .5 + fbm(a, b, 6) * .25; return a < 7 || a > 504 || b < 7 || b > 88 ? mul(c, n * .6) : mul(mixc(f, c, v), n); }); T.txt = d; return T; }
const letroj = q => mkTex(512, 96, (a, b) => { const v = q.txt[(b * 512 + a) * 4] / 255; return [...mixc(oxido(a / 4, b / 4, 4), [200, 22, 22], v), v * .7]; });
for (const k in NTEX) MATS['n_' + k] = nmat(...NTEX[k]);
const LETR = { correos: 'CORREOS', socorro: 'CASA DE SOCORRO', iglesia: 'SANTA CAL', turno: 'ESPERE SU TURNO', pan: 'PANADERÍA', puerta: 'PORTÓN NORTE', quir: 'QUIRÓFANO', v0: 'CARTAS', v1: 'GIROS', v2: 'DIFUNTOS', v3: 'EXTRANJERO' };
for (const k in LETR) { const t = letrero(LETR[k]); MATS['n_l_' + k] = nmat(t, letroj(t)); }

/* ---------- Mundo ---------- */
class Ciudad extends Paramo {
  at(x, z) { this.ck = Math.floor(x / 14) + ',' + Math.floor(z / 14); return this; }
  solid(k, x, z, w, d, h, o = {}) { this.at(x, z); return super.solid('n_' + k, x, z, w, d, h, { step: 3, ...o }); }
  deco(k, x, y, z, w, h, d, o) { this.at(x, z); return super.deco('n_' + k, x, y, z, w, h, d, { step: 3, ...(o || {}) }); }
  piso(k, x0, z0, x1, z1, y = 0, s = 2, c, flip) { for (let x = x0; x < x1; x += 14) for (let z = z0; z < z1; z += 14) { const a = Math.min(x1, x + 14), b = Math.min(z1, z + 14); this.at((x + a) / 2, (z + b) / 2); super.floor('n_' + k, x, z, a, b, y, s, c, flip); } }
  rot(k, x, y, z, w, h, ry = 0) { this.at(x, z); const c = Math.cos(ry), s = Math.sin(ry), q = (a, b) => v3(x + a * c, y + b, z - a * s), W2 = w / 2, H = h / 2; this.G('n_l_' + k).quad(q(-W2, -H), q(W2, -H), q(W2, H), q(-W2, H), [0, 0, 1, 1], [1, 1, 1], 0, 4, 1); }
  finish() { super.finish(); for (const m of this.cm) { const b = m[0].geometry.boundingSphere; m[1] = b.center.x; m[2] = b.center.z; m[3] = b.radius; } return this; }
  ver(p, far) { if (LEVE) { const V = this.vV ||= [1e9, 0, 0]; if (V[3] === this.cm.length && Math.abs(V[0] - p.x) < .7 && Math.abs(V[1] - p.z) < .7 && Math.abs(V[2] - far) < .5) return; this.vV = [p.x, p.z, far, this.cm.length]; far += 1.5; } for (const [m, x, z, r] of this.cm) m.visible = Math.hypot(x - p.x, z - p.z) < far + r; }
}
const PLANO = {
  correos: ['#######NN#######', '#....h#..#b...b#', '#.....#..#.....#', '#..x..A..B..x..#', '#.....#..#.....#', '#t....#..#....t#', '#######..#######', '#s...s#..#.....#', '#.....C..G..F..#', '#s...s#..#.....#', '#######..#######', '#.1..2....3..4.#', '#..............#', '#..............#', '#..x..x..x..x..#', '#..............#', '#..x..x..x..x..#', '#..............#', '#######SS#######'],
  socorro: ['################', '#e...e#..#.....#', '#.....#..#.....#', '#..o..D..E..R..#', '#.....#..#.....#', '#e...e#..#.....#', '#######..#######', '#.....#..#m...m#', '#..k..H..I.....#', '#.....#..#m...m#', '#######..#######', '#5.6.7#..#.....#', '#.....#..#.....#', '#.....J..L..q..#', '#.....#..#.....#', '#.8.9.#..#.....#', '#######..#######', '#..............#', '#######SS#######'],
  iglesia: ['#######NN#######', '#......aa......#', '#..............#', '#y............y#', '#..............#', '#...P......P...#', '#..............#', '#y............y#', '#...P.w..w.P...#', '#.....w..w.....#', '#.....w..w.....#', '#...P.w..w.P...#', '#.....w..w.....#', '#.....w..w.....#', '#...P.w..w.P...#', '#..............#', '#..............#', '#..............#', '#######SS#######'],
  patio: ['################', '################', '################', '################', '####........####', '####..g..g..####', '####........####', '####..g..g..####', '............####', 'P...........####', '####..g..g..####', '####........####', '####..g..g..####', '####.......x####', '################', '################', '################', '################', '################']
};
function bloque(w, n, X, Z, o) {
  const R = PLANO[n], C = 2, H = o.h || 4, mk = {}, seen = {}, at = (i, j) => R[j]?.[i], add = (c, x, z) => (mk[c] ||= []).push(v3(x, 0, z)); const nx = R[0].length, nz = R.length;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const c = at(i, j), x = X + (i + .5) * C, z = Z + (j + .5) * C; if (c != '#') { if (c != '.') add(c, x, z); continue; } if (seen[i + ',' + j]) continue; let a = 1, b = 1; while (at(i + a, j) == '#' && !seen[i + a + ',' + j]) a++; for (; ;) { let ok = 1; for (let q = 0; q < a; q++) if (at(i + q, j + b) != '#' || seen[i + q + ',' + (j + b)]) ok = 0; if (!ok) break; b++; } for (let p = 0; p < a; p++) for (let q = 0; q < b; q++) seen[i + p + ',' + (j + q)] = 1;
    w.solid(o.wall, X + (i + a / 2) * C, Z + (j + b / 2) * C, a * C, b * C, H, { s: 4, notop: !!o.techo });
  }
  if (o.piso) w.piso(o.piso, X, Z, X + nx * C, Z + nz * C, .012, o.ps || 2);
  if (o.techo) { w.piso(o.techo, X, Z, X + nx * C, Z + nz * C, H - .02, 3, [.5, .5, .5], 1); }
  /* piel exterior y plantas altas */
  const ex = (x, z, a, d) => w.deco(o.ext, x, 0, z, a, H + 7, d, { s: 5 }), top = o.top ?? 7;
  if (o.ext) for (const [j, z, s] of [[0, Z, -1], [nz - 1, Z + nz * C, 1]]) { let i = 0; while (i < nx) { if (at(i, j) != '#') { i++; continue; } let a = i; while (a < nx && at(a, j) == '#') a++; ex(X + (i + a) / 2 * C, z + s * .08, (a - i) * C, .16); i = a; } }
  if (o.ext) for (const [i, x, s] of [[0, X, -1], [nx - 1, X + nx * C, 1]]) { let j = 0; while (j < nz) { if (at(i, j) != '#') { j++; continue; } let a = j; while (a < nz && at(i, a) == '#') a++; ex(x + s * .08, Z + (j + a) / 2 * C, .16, (a - j) * C); j = a; } }
  if (o.techo) for (const [c, z, s] of [['N', Z, -1], ['S', Z + nz * C, 1]]) if (mk[c]) { const l = mk[c].length * 2, x = (mk[c][0].x + mk[c].at(-1).x) / 2; w.deco(o.ext, x, 2.9, z + s * .08, l, H + 4.1, .16, { s: 5, bottom: 1 }); w.deco(o.wall, x, 2.9, z - s * 1, l, H - 2.9, 2, { bottom: 1 }); for (const e of [-1, 1]) w.deco('pied', x + e * (l / 2 + .1), 0, z + s * .25, l > 3 ? .5 : .3, 3.2, .5); w.deco('pied', x, 2.9, z + s * .3, l + .8, .4, .6, { bottom: 1 }); }
  if (o.techo) for (const [c, x, s] of [['<', X, -1], ['>', X + nx * C, 1]]) if (mk[c]) { const l = mk[c].length * 2, z = (mk[c][0].z + mk[c].at(-1).z) / 2; w.deco(o.ext, x + s * .08, 2.9, z, .16, H + 4.1, l, { s: 5, bottom: 1 }); w.deco(o.wall, x - s, 2.9, z, 2, H - 2.9, l, { bottom: 1 }); for (const e of [-1, 1]) w.deco('pied', x + s * .25, 0, z + e * (l / 2 + .1), .5, 3.2, l > 3 ? .5 : .3); w.deco('pied', x + s * .3, 2.9, z, .6, .4, l + .8, { bottom: 1 }); }
  mk.X = X; mk.Z = Z; mk.an = nx * C; mk.fo = nz * C; mk.ab = !o.techo; return mk;
}
/* puerta batiente: dos hojas si es ancha */
function puerta(w, id, x, z, o = {}) {
  const g = new THREE.Group(), wd = o.w || 2, k = o.k || 'mad', H = o.H || 2.6, n = wd > 2.5 ? 2 : 1, L = []; for (let i = 0; i < n; i++) { const p = new THREE.Group(), s = i ? -1 : 1, W1 = wd / n; p.position.x = -s * wd / 2; const gb = new GB().box(s * W1 / 2, 0, 0, W1 - .04, H, .14, { s: 2, ao: .8 }), m = new THREE.Mesh(gb.build(), MATS['n_' + k]); p.add(m); const kn = new THREE.Mesh(new GB().box(s * (W1 - .22), 1.05, 0, .1, .1, .34, { s: 1, ao: 1 }).box(s * W1 / 2, .25, 0, W1 * .7, .12, .2, { s: 1, ao: 1 }).box(s * W1 / 2, 1.7, 0, W1 * .7, .12, .2, { s: 1, ao: 1 }).build(), MATS.n_hier); p.add(kn); g.add(p); L.push([p, s]); }
  g.position.set(x, 0, z); if (o.r) g.rotation.y = Math.PI / 2; w.g.add(g); if (H < (o.h || 4) && !o.nl) w.deco(o.lk || 'enl', x, H, z, o.r ? 2 : wd, (o.h || 4) - H, o.r ? wd : 2, { bottom: 1, s: 4 });
  const c = w.col(x, z, o.r ? .3 : wd, o.r ? wd : .3, H), d = { id, g, L, c, p: v3(x, 0, z), open: 0, a: 0, lock: o.lock || 0, r: o.r, tx: o.tx, on: o.on, wd }; w.puertas.push(d); return d;
}
const NP = { /* mobiliario */
  farola(w, x, z, on) { w.solid('hier', x, z, .26, .26, 4.6, { taper: .6 }); w.deco('hier', x, 0, z, .5, .5, .5, { taper: .7 }); w.deco('hier', x, 4.5, z, .5, .1, .5, { bottom: 1 }); w.deco('hier', x, 5.1, z, .6, .12, .6, { bottom: 1, taper: .4 }); w.at(x, z); MATS.n_luz ||= nmat(mkTex(8, 8, () => [255, 226, 170, 1])); w.G(on ? 'n_luz' : 'n_osc').box(x, 4.6, z, .34, .5, .34, { ao: 1 }); if (on) addLight(x, 4.2, z, 11, [1.1, .92, .62], { fl: on > 1 ? 23 : 0 }); },
  coche(w, x, z, r = 0, c = [.7, .75, .8]) { const S = (dx, dz, a, d, h, y, o = {}) => r ? (y ? w.deco('hier', x + dz, y, z + dx, d, h, a, { c, ...o }) : w.solid('hier', x + dz, z + dx, d, a, h, { c, ...o })) : (y ? w.deco('hier', x + dx, y, z + dz, a, h, d, { c, ...o }) : w.solid('hier', x + dx, z + dz, a, d, h, { c, ...o })); S(0, 0, 1.8, 4.2, .95, 0); S(0, .4, 1.6, 2, .7, .95, { taper: .82, c: [.2, .22, .24] }); S(0, .4, 1.4, 1.7, .08, 1.62); w.deco('nieve', x + (r ? .4 : 0), 1.68, z + (r ? 0 : .4), r ? 1.7 : 1.4, .13, r ? 1.4 : 1.7, { taper: .8, ao: 1 }); w.deco('nieve', x + (r ? -1.35 : 0), .95, z + (r ? 0 : -1.35), r ? 1 : 1.6, .1, r ? 1.6 : 1, { taper: .85, ao: 1 }); for (const a of [-1, 1]) for (const b of [-1.35, 1.35]) S(a * .85, b, .25, .75, .7, .001, { c: [.2, .2, .2] }); S(-.6, -2.12, .3, .1, .25, .55, { c: [1.4, 1.4, 1.2] }); S(.6, -2.12, .3, .1, .25, .55, { c: [1.4, 1.4, 1.2] }); },
  banco(w, x, z, r) { w.solid('mad', x, z, r ? .6 : 2, r ? 2 : .6, .5); w.deco('mad', x + (r ? .25 : 0), .5, z + (r ? 0 : .25), r ? .1 : 2, .5, r ? 2 : .1); },
  maletas(w, x, z, n = 3) { for (let i = 0; i < n; i++) { const a = hash(i, x) * 1.6 - .8, b = hash(z, i) * 1.4 - .7; w.deco(i % 2 ? 'mad' : 'tela', x + a, 0, z + b, .7, .45 + hash(i, z) * .25, .28, { s: 1, m: new THREE.Matrix4().makeRotationY(hash(x, z, i) * 3) }); } w.col(x, z, .9, .7, .5); },
  valla(w, x, z, r, L = 3) { w.solid('hier', x, z, r ? .12 : L, r ? L : .12, .1); for (const y of [.5, .95]) w.deco('hier', x, y, z, r ? .06 : L, .07, r ? L : .06, { bottom: 1 }); for (let i = 0; i <= 3; i++) { const t = (i / 3 - .5) * (L - .1); w.deco('hier', x + (r ? 0 : t), 0, z + (r ? t : 0), .07, 1, .07); } w.col(x, z, r ? .3 : L, r ? L : .3, 1); },
  arbol(w, x, z) { w.solid('mad', x, z, .4, .4, 3.4, { taper: .5, c: [.45, .45, .45] }); for (let i = 0; i < 5; i++) { const a = i * 1.35 + x; sweep(w.at(x, z).G('n_mad'), [v3(x, 2 + i * .3, z), v3(x + Math.cos(a) * 1, 3 + i * .35, z + Math.sin(a) * 1), v3(x + Math.cos(a + .4) * 1.7, 4.4 + i * .3, z + Math.sin(a + .4) * 1.7)], [.09, .06, .02], [.4, .4, .4]); } },
  escombro(w, x, z, a, d, h = 2.2) { w.col(x, z, a, d, 6); for (let i = 0; i < a * d / 1.6; i++) { const u = hash(i, x) - .5, v = hash(z, i) - .5, s = .6 + hash(i, i, 3) * 1.3; w.deco(['lad', 'cal', 'mad', 'pied'][i % 4], x + u * (a - s), 0, z + v * (d - s), s, (.5 + hash(i, z, 2)) * h * (1 - Math.abs(v) * .8), s * .9, { taper: .7, m: new THREE.Matrix4().makeRotationY(i) }); } },
  cama(w, x, z, bulto) { w.solid('hier', x, z, 1, 2.1, .5); w.deco('tela', x, .5, z, 1.02, .16, 2.1, { s: 1.5 }); w.deco('hier', x, 0, z - 1.05, 1.04, 1.15, .08); if (bulto) w.deco('tela', x, .64, z + .1, .55, .3, 1.7, { taper: .7, s: 1 }); },
  mesa(w, x, z, a = 1.6, d = .8) { w.solid('mad', x, z, a, d, .85); w.deco('tela', x + .3, .85, z, .35, .05, .28); },
  silla(w, x, z, r = 0) { const m = new THREE.Matrix4().makeRotationY(r), q = v3(0, 0, .2).applyMatrix4(m); w.deco('mad', x, .42, z, .45, .07, .45, { m, bottom: 1 }); w.deco('mad', x + q.x, .45, z + q.z, .45, .55, .06, { m }); w.deco('mad', x, 0, z, .36, .42, .36, { m, c: [.4, .4, .4], taper: 1.1 }); },
  bulto(w, x, z, r = 0) { const m = new THREE.Matrix4().makeRotationY(r); w.deco('tela', x, 0, z, .62, .34, 1.8, { taper: .75, m, s: 1 }); w.at(x, z); }
};
LEVELS.santacal = () => {
  const w = new Ciudad({ x0: -128, x1: 154, z0: -78, z1: 262, fogC: [.6, .62, .62], skyT: [.52, .54, .55], fog: [3, 20], amb: [.5, .52, .53], sun: [.16, .16, .16], sunD: [.2, 1, .3], ashC: [.86, .86, .84], cloud: .1, spawn: v3(-31, 0, 55), puertas: [], P: {} });
  w.piso('suelo', -48, -78, 48, 62, 0, 2.6);
  /* manzanas exteriores */
  const fila = (x0, x1, z0, z1, k = 'fach') => { const lx = x1 - x0, lz = z1 - z0, n = Math.max(1, Math.round((lx > lz ? lx : lz) / 12)); for (let i = 0; i < n; i++) { const t = (i + .5) / n, h = 9 + hash(i, x0 + z0) * 6; w.solid(i % 3 == 1 ? 'lad' : k, lx > lz ? x0 + lx * t : (x0 + x1) / 2, lx > lz ? (z0 + z1) / 2 : z0 + lz * t, lx > lz ? lx / n : lx, lx > lz ? lz : lz / n, h, { s: 5, notop: 1 }); } };
  fila(-54, -47, 12, 51);
  /* aceras */
  for (const [x, z, a, d] of [[-21, 51, 32, 1.6], [21, 51, 32, 1.6], [-21, 11, 32, 1.6], [21, 11, 32, 1.6], [-21, 3, 32, 1.6], [21, 3, 32, 1.6], [-21, -37, 32, 1.6], [21, -37, 32, 1.6], [0, 59.2, 94, 1.6]]) w.deco('pied', x, 0, z, a, .1, d, { ao: 1 });
  const P = w.P;
  P.co = bloque(w, 'correos', 5, 12, { wall: 'enl', ext: 'fach', piso: 'losa', techo: 'enl' });
  P.so = bloque(w, 'socorro', -37, -36, { wall: 'azul', ext: 'lad', piso: 'losa', techo: 'azul' });
  P.ig = bloque(w, 'iglesia', 5, -36, { wall: 'pied', ext: 'pied', piso: 'losa', techo: 'pied', h: 8 });
  P.pa = bloque(w, 'patio', -37, 12, { wall: 'lad', ext: 'fach', piso: 'cal', h: 11 });
  /* cortes de calle */
  
  /* tranvía de la llegada */
  { const x = -41, z = 55; w.solid('hier', x, z, 9, 2.6, 1.1, { c: [.9, .55, .5] }); w.deco('osc', x, 1.1, z, 8.8, 1, 2.5); w.deco('hier', x, 2.1, z, 9.2, .5, 2.7, { c: [.9, .55, .5], taper: .95, bottom: 1 }); for (let i = 0; i < 6; i++) w.deco('hier', x - 4.2 + i * 1.7, 1.1, z, .16, 1, 2.62, { c: [.9, .55, .5] }); w.G('n_luz'); w.at(x, z); MATS.n_luz ||= nmat(mkTex(8, 8, () => [255, 226, 170, 1])); w.G('n_luz').box(x + 4.55, .75, z, .08, .3, .3, { ao: 1 }); addLight(x + 6, 1.2, z, 7, [1, .85, .55], { fl: 17 }); for (const s of [-.75, .75]) w.deco('hier', 0, .005, z + s, 94, .03, .1, { ao: 1 }); }
  const f = NP; [[-26, 51.5, 2], [-6, 58.5, 0], [12, 51.4, 1], [30, 58.6, 0], [-10, 11.2, 2], [14.5, 3, 0], [-26, 3, 1], [-40, 9.5, 0], [34, 10.6, 1], [-38.4, 40, 0], [-38.4, 22, 2], [0, -45, 0], [-20, -38, 0], [24, -38, 2], [-14, -56, 1], [14, -56, 1], [-14, -70, 1], [14, -70, 1]].forEach(a => f.farola(w, ...a));
  f.coche(w, -20, 57.6, 1); f.coche(w, 8, 57, 1, [.6, .4, .38]); f.coche(w, 33, 53, 0, [.5, .56, .5]); f.coche(w, -31, 6, 1, [.5, .5, .56]); f.coche(w, 30, 7.4, 1); f.coche(w, -43.6, 26, 0); f.coche(w, 12, -42, 1, [.6, .4, .38]); f.coche(w, -9, -40, 0);
  for (const a of [[-14, 52.2], [3, 52], [27, 52.2], [16, 50.9], [25.5, 11.2], [-6, 10.8], [-13, 3.4], [16, 3.5], [-41, 34], [9, -38.5], [-3, -50], [6, -54], [-8, -62], [9, -66]]) f.maletas(w, ...a);
  f.banco(w, -10, 51.4); f.banco(w, 41, 58.8); f.banco(w, -36, 3.4); f.banco(w, -7, 3.3); f.arbol(w, 0, 55); f.arbol(w, -40, 50.4); f.arbol(w, 37.5, 6); f.arbol(w, -2.5, 7); f.arbol(w, -12, -48); f.arbol(w, 12, -48);
  for (const a of [[-24, 55, 1], [24, 9.2, .3], [-27, 9, 1.5], [6, -41, 0], [-4, -58, 2], [5, -61, .6], [-7, -70, 1.2]]) f.bulto(w, ...a);
  /* cancela del oeste: atajo entre la calle del sur y la del medio */
  puerta(w, 'cancela', -42, 13, { w: 5, k: 'hier', H: 3, nl: 1, lock: 'lado', tx: 'El cerrojo está por el otro lado.' }); w.solid('lad', -45.75, 13, 2.6, .8, 4); w.solid('lad', -38.2, 13, 2.6, .8, 4);
  /* Correos */
  const C = P.co, d2 = (m, a) => (m[a][0].x + m[a][1].x) / 2;
  puerta(w, 'co_s', d2(C, 'S'), C.S[0].z, { w: 4, H: 2.9, nl: 1 }); puerta(w, 'co_n', d2(C, 'N'), C.N[0].z, { w: 4, H: 2.9, nl: 1, lock: 'tranca', tx: 'Atrancada desde fuera. Algo sostiene la puerta. Algo con muchas manos.' });
  for (const k of 'ABC') puerta(w, 'co_' + k, C[k][0].x, C[k][0].z, { r: 1 }); puerta(w, 'co_G', C.G[0].x, C.G[0].z, { r: 1, k: 'hier', lock: 'timbres', tx: 'La cámara de valores. Sin cerradura: cuatro cables suben desde los timbres de las ventanillas.' });
  C[1].concat(C[2], C[3], C[4]).forEach((p, i) => { w.solid('mad', p.x, p.z + .1, 2.4, .7, 1.1); w.deco('hier', p.x, 1.1, p.z + .1, 2.3, .05, .6); w.rot('v' + [1, 0, 3, 2][i], p.x, 2.5, p.z - .97, 1.9, .42); w.deco('osc', p.x, 1.3, p.z - .98, 1.7, .9, .06); w.deco('hier', p.x + .5, 1.14, p.z + .1, .16, .12, .16, { taper: .5 }); });
  for (const p of C.x) f.banco(w, p.x, p.z); for (const p of [...C.s, ...C.b]) { w.solid('mad', p.x, p.z, 1.5, .7, 2.2); for (let y = 0; y < 4; y++) w.deco('tela', p.x, .3 + y * .5, p.z, 1.3, .22, .74, { s: .6 }); } for (const p of [...C.h, ...C.t]) f.mesa(w, p.x, p.z);
  w.rot('correos', d2(C, 'S'), 3.9, 50.2, 5, .95); w.rot('correos', d2(C, 'N'), 3.9, 11.8, 5, .95, Math.PI); w.rot('turno', d2(C, 'S'), 3.45, 34.04, 3.4, .6); addLight(d2(C, 'S'), 3.2, 41, 9, [.75, .72, .5], { fl: 19 });
  /* Casa de Socorro */
  const S = P.so; puerta(w, 'so_s', d2(S, 'S'), S.S[0].z, { w: 4, H: 2.9, nl: 1 }); for (const k of 'DHIJL') puerta(w, 'so_' + k, S[k][0].x, S[k][0].z, { r: 1, lk: 'azul' }); puerta(w, 'so_E', S.E[0].x, S.E[0].z, { r: 1, lk: 'azul', k: 'hier', lock: 'quir', tx: 'Quirófano. Cerrado con llave. Dentro, unas tijeras se abren y se cierran despacio.' });
  S[5].concat(S[6], S[7]).forEach((p, i) => f.cama(w, p.x, p.z + .3, i != 1)); S[8].concat(S[9]).forEach((p, i) => f.cama(w, p.x, p.z - .3, 0)); for (const p of S.e) f.cama(w, p.x, p.z, 1); for (const p of S.m) { w.solid('hier', p.x, p.z, 1.6, 1, 2, { c: [.9, 1, 1] }); } f.mesa(w, S.k[0].x, S.k[0].z - 1); f.mesa(w, S.q[0].x, S.q[0].z); for (let i = 0; i < 4; i++) { f.silla(w, -29 + i * 1.4, -1.6, 0); f.silla(w, -14 + i * 1.4, -1.6, 0); }
  w.rot('socorro', d2(S, 'S'), 3.9, 2.2, 5.4, .95); w.rot('quir', S.E[0].x - 1.03, 3.2, S.E[0].z, 1.8, .4, -Math.PI / 2); { const p = S.R[0]; w.solid('hier', p.x + 1, p.z, .9, 2.2, .9, { c: [1, 1, 1] }); w.deco('tela', p.x + 1, .9, p.z, 1, .1, 2.2); addLight(p.x, 3, p.z, 7, [.9, .95, .8], { fl: 13 }); }
  /* iglesia */
  const E = P.ig; puerta(w, 'ig_s', d2(E, 'S'), E.S[0].z, { w: 4, H: 2.9, nl: 1, lock: 'sac', tx: 'Cerrada. Han clavado tablas y luego las han arrancado, por dentro.' }); puerta(w, 'ig_n', d2(E, 'N'), E.N[0].z, { w: 4, H: 2.9, nl: 1, lock: 'mudo', tx: 'La puerta del norte. La cerradura está llena de cal seca.' });
  for (const p of E.P) { w.solid('pied', p.x, p.z, 1.3, 1.3, 8, { s: 3 }); w.deco('pied', p.x, 0, p.z, 1.7, .5, 1.7); } { const s = {}; for (const p of E.w) { const k = p.x < 21 ? -1 : 1; if (s[p.z]) continue; s[p.z] = 1; for (const q of [-1, 1]) { w.solid('mad', 21 + q * 5, p.z, 5, .5, .5); w.deco('mad', 21 + q * 5, .5, p.z + .22, 5, .5, .09); } } } { const x = d2(E, 'a'), z = E.a[0].z; w.solid('pied', x, z + 1.4, 4, 1.2, 1.05); w.deco('tela', x, 1.05, z + 1.4, 4.1, .06, 1.3); w.deco('cal', x, 4, z - .4, .5, 3, .3); w.deco('cal', x, 5.4, z - .4, 2.2, .5, .3); }
  E.y.forEach((p, i) => { w.solid('mad', p.x, p.z, 1.5, 2, 2.7); w.deco('osc', p.x + (p.x < 21 ? .76 : -.76), .2, p.z, .06, 2, 1.2); }); w.rot('iglesia', d2(E, 'S'), 5, 2.2, 5.6, 1); w.deco('pied', 21, 11, -1, 7, 12, 6, { s: 3 }); w.deco('pied', 21, 23, -1, 7.4, 6, 6.4, { taper: .05 });
  /* patio de las lápidas */
  for (const p of P.pa.g) { w.solid('pied', p.x, p.z, 1, .3, 1.2, { taper: .85 }); w.deco('cal', p.x, 0, p.z + 1, 1, .16, 1.8); }
  /* la cola de la panadería */
  w.rot('pan', 3, 3.2, 11.84, 4, .8, Math.PI); w.deco('osc', 0, .7, 12.2, .1, .1, .1); w.solid('fach', 0, 13.2, 10, 1.6, 9, { s: 5, notop: 1 }); w.deco('osc', 1.5, .8, 12.36, 4, 1.7, .08);
  /* plaza y puerta */
  w.solid('pied', -10.5, -77, 13, 3, 13, { s: 3 }); w.solid('pied', 10.5, -77, 13, 3, 13, { s: 3 }); /* la carretera sigue, pero la niebla no deja */ w.piso('suelo', -17, -106, 17, -78, 0, 2.6); puerta(w, 'norte', 0, -76.4, { w: 8, k: 'hier', H: 7, nl: 1, lock: 'fichas', tx: '' }).g.visible = false;
  for (const [x, z, r] of [[-7, -52, 1], [7, -52, 1], [-11, -60, 0], [11, -64, 0]]) f.valla(w, x, z, r); w.solid('mad', 8.5, -72.5, 2, 2, 2.6); w.deco('osc', 7.46, 1.1, -72.5, .06, .9, 1.4);
  barrio(w, fila); casas(w, fila);
  return w.finish();
};
