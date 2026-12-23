// Gökyüzü, deniz (yansımalı) ve günün saatine göre ışık.
import * as T from 'three';
import { ara, kis, doku } from './alet.js';

const GLSL_GUR = /* glsl */ `
float kr(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float gr(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(kr(i),kr(i+vec2(1,0)),f.x), mix(kr(i+vec2(0,1)),kr(i+vec2(1,1)),f.x), f.y); }
`;

export function gokyuzu() {
  const m = new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false,
    uniforms: { tepe: { value: new T.Color() }, orta: { value: new T.Color() }, ufuk: { value: new T.Color() }, gunesRenk: { value: new T.Color() }, gunesYon: { value: new T.Vector3(0, 1, 0) }, hale: { value: 1 }, disk: { value: 0 }, yildiz: { value: 0 }, ayYon: { value: new T.Vector3(0.42, 0.165, -0.9).normalize() } },
    vertexShader: 'varying vec3 y; void main(){ y=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z=gl_Position.w*.99999; }',
    fragmentShader: /* glsl */ `
      varying vec3 y; uniform vec3 tepe,orta,ufuk,gunesRenk,gunesYon,ayYon; uniform float hale,disk,yildiz;
      ${GLSL_GUR}
      void main(){
        vec3 d=normalize(y); float h=d.y;
        vec3 c=mix(ufuk,orta,smoothstep(.035,.135,h)); c=mix(c,tepe,smoothstep(.1,.25,h));
        float g=max(dot(d,gunesYon),0.);
        c+=gunesRenk*(pow(g,14.)*.2+pow(g,70.)*.3+pow(g,420.)*.5)*hale;
        c=mix(c,vec3(1.,.93,.78),smoothstep(.99945,.9997,g)*disk);
        if(yildiz>.01 && h>.02){
          vec2 q=vec2(atan(d.x,-d.z),h)*230.; vec2 i=floor(q); float k=kr(i);
          float s=smoothstep(.985,1.,k)*smoothstep(.42,.0,length(fract(q)-.5-(vec2(kr(i+7.),kr(i+3.))-.5)*.5));
          c+=vec3(.85,.93,1.)*s*yildiz*smoothstep(.02,.12,h);
          float a=dot(d,ayYon); float dl=dot(d,normalize(ayYon+vec3(.018,.008,.0)));
          float ay=smoothstep(.6,1.,yildiz); c+=vec3(.55,.7,.78)*pow(max(a,0.),700.)*.2*ay;
          c=mix(c,vec3(1.,.97,.88),smoothstep(.99955,.99975,a)*(1.-smoothstep(.99945,.99975,dl))*ay);
        }
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  });
  const g = new T.Mesh(new T.SphereGeometry(1, 24, 16), m);
  g.scale.setScalar(2400); g.frustumCulled = false; g.renderOrder = -10;
  return g;
}

export function deniz() {
  const g = new T.PlaneGeometry(3600, 1500, 1, 1).rotateX(-Math.PI / 2);
  const m = new T.ShaderMaterial({
    fog: true,
    uniforms: T.UniformsUtils.merge([T.UniformsLib.fog, { t: { value: 0 }, yansima: { value: 0 }, derin: { value: new T.Color() }, ufuk: { value: new T.Color() }, orta: { value: new T.Color() }, gunesRenk: { value: new T.Color() }, gunesYon: { value: new T.Vector3(0, 1, 0) }, parilti: { value: 0 }, kopuk: { value: 0.2 }, dokuM: { value: new T.Matrix4() } }]),
    vertexShader: /* glsl */ `
      uniform mat4 dokuM; varying vec3 w; varying vec4 yu;
      #include <fog_pars_vertex>
      void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; yu=dokuM*p; vec4 mvPosition=viewMatrix*p; gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      uniform float t,yansima,parilti,kopuk; uniform vec3 derin,ufuk,orta,gunesRenk,gunesYon; uniform sampler2D yansi; varying vec3 w; varying vec4 yu;
      #include <fog_pars_fragment>
      ${GLSL_GUR}
      float H(vec2 q){ return gr(q*vec2(.11,.3)+vec2(t*.22,t*.1))*.6+gr(q*vec2(.42,.95)-vec2(t*.36,t*.2))*.27+gr(q*vec2(1.3,2.6)+vec2(t*.6,-t*.3))*.13; }
      void main(){
        vec2 p=w.xz; vec3 V=cameraPosition-w; float u=length(V); V/=u;
        float e=.4, h0=H(p), gc=mix(.62,.1,smoothstep(50.,600.,u))*(yansima>.5?1.:.45);
        vec3 N=normalize(vec3((h0-H(p+vec2(e,0.)))/e*gc,1.,(h0-H(p+vec2(0.,e)))/e*gc));
        float F=.05+.95*pow(1.-clamp(dot(N,V),0.,1.),3.4);
        vec3 R=reflect(-V,N); R.y=abs(R.y);
        vec3 g=mix(ufuk,orta,smoothstep(.0,.16,R.y));
        if(yansima>.5){ vec2 q=yu.xy/yu.w+N.xz*vec2(.05,.11); g=texture2D(yansi,clamp(q,.002,.998)).rgb; }
        vec3 c=mix(derin,g,clamp(F,0.,.9));
        c+=gunesRenk*pow(max(dot(R,gunesYon),0.),150.)*parilti;
        float k=gr(p*vec2(.05,.21)+vec2(t*.09,t*.03)), k2=gr(p*vec2(.021,.05)+4.);
        c=mix(c,vec3(1.),smoothstep(.012,.0,abs(k-.52))*smoothstep(.45,.62,k2)*kopuk*(1.-smoothstep(70.,330.,u)));
        gl_FragColor=vec4(c,1.);
        #include <fog_fragment>
        #include <colorspace_fragment>
      }`,
  });
  m.uniforms.yansi = { value: null };
  const d = new T.Mesh(g, m); d.position.set(700, 0, 0); d.frustumCulled = false;

  // Aynadan bakan kamera: kıyı ve ışıklar suda görünsün
  const ayna = new T.PerspectiveCamera(), hedef = new T.WebGLRenderTarget(8, 8, { type: T.HalfFloatType });
  const cp = [new T.Plane(new T.Vector3(0, 1, 0), 0.02)], bos = [], _h = new T.Vector3(), _r = new T.Matrix4(), B = new T.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  d.boyut = (w, h) => hedef.setSize(Math.max(8, w | 0), Math.max(8, h | 0));
  d.yansit = (r, sahne, kam) => {
    _r.extractRotation(kam.matrixWorld);
    _h.set(0, 0, -1).applyMatrix4(_r).add(kam.position);
    ayna.position.set(kam.position.x, -kam.position.y, kam.position.z);
    ayna.up.set(0, 1, 0).applyMatrix4(_r); ayna.up.y *= -1;
    ayna.lookAt(_h.x, -_h.y, _h.z);
    ayna.near = kam.near; ayna.far = kam.far; ayna.updateMatrixWorld(); ayna.projectionMatrix.copy(kam.projectionMatrix); ayna.projectionMatrixInverse.copy(kam.projectionMatrixInverse);
    m.uniforms.dokuM.value.copy(B).multiply(ayna.projectionMatrix).multiply(ayna.matrixWorldInverse);
    const g0 = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
    d.visible = false; r.clippingPlanes = cp; r.setRenderTarget(hedef); r.clear(); r.render(sahne, ayna); r.setRenderTarget(null); r.clippingPlanes = bos; d.visible = true;
    r.shadowMap.autoUpdate = g0;
    m.uniforms.yansi.value = hedef.texture; m.uniforms.yansima.value = 1;
  };
  d.yansimasiz = () => { m.uniforms.yansima.value = 0; m.uniforms.yansi.value = null; };
  return d;
}

/* ---------- günün saatleri ---------- */

// gunes: ışığın geldiği yön. kamera güneye bakar: doğu solda, batı sağda.
const SAAT = [
  { u: 0, tepe: '#0b3a47', orta: '#5f8a88', ufuk: '#f6ad7c', renk: '#ffb27c', guc: 1.7, yon: [-0.86, 0.17, 0.42], gok: '#7fb0b8', yer: '#55645c', ort: 1.95, derin: '#0a323c', hale: 0.9, disk: 0, lamba: 1, yildiz: 0.3, sis: 0.00125, parilti: 0.5, kopuk: 0.1 },
  { u: 1, tepe: '#8cc3c6', orta: '#f1dcb6', ufuk: '#ffcf93', renk: '#ffd09a', guc: 3.3, yon: [-0.74, 0.4, 0.55], gok: '#cfe6e4', yer: '#8a8266', ort: 1.75, derin: '#2a6f78', hale: 0.7, disk: 1, lamba: 0.45, yildiz: 0, sis: 0.0012, parilti: 0.7, kopuk: 0.25 },
  { u: 2, tepe: '#86c8d6', orta: '#c5e6e6', ufuk: '#eef5ec', renk: '#fff0d6', guc: 3.7, yon: [-0.42, 0.72, 0.58], gok: '#d6eef0', yer: '#8b9478', ort: 1.8, derin: '#1f7480', hale: 0.35, disk: 0, lamba: 0, yildiz: 0, sis: 0.001, parilti: 0.5, kopuk: 0.4 },
  { u: 3, tepe: '#7cc4d6', orta: '#bfe3e6', ufuk: '#eaf4ee', renk: '#fff6e4', guc: 3.8, yon: [0.16, 0.84, 0.55], gok: '#d8eff2', yer: '#90957f', ort: 1.8, derin: '#1b727f', hale: 0.25, disk: 0, lamba: 0, yildiz: 0, sis: 0.00095, parilti: 0.5, kopuk: 0.4 },
  { u: 4, tepe: '#88c4cf', orta: '#cfe5de', ufuk: '#fbeed4', renk: '#ffe9c4', guc: 3.6, yon: [0.5, 0.6, 0.6], gok: '#d3e8e6', yer: '#8d917b', ort: 1.7, derin: '#1a6673', hale: 0.4, disk: 0, lamba: 0, yildiz: 0, sis: 0.0008, parilti: 0.8, kopuk: 0.45 },
  { u: 5, tepe: '#12394a', orta: '#a4504a', ufuk: '#ffb25e', renk: '#ffa262', guc: 2.7, yon: [0.785, 0.066, -0.61], gok: '#9a9796', yer: '#6a5148', ort: 1.85, derin: '#123c49', hale: 1.2, disk: 1, lamba: 0.75, yildiz: 0.05, sis: 0.0008, parilti: 1.7, kopuk: 0.22 },
  { u: 5.55, tepe: '#0a2a37', orta: '#2b5563', ufuk: '#e08d68', renk: '#e8b39a', guc: 1.5, yon: [0.55, 0.5, 0.6], gok: '#6f8f9b', yer: '#43474a', ort: 1.9, derin: '#0b2e39', hale: 0.35, disk: 0, lamba: 1, yildiz: 0.4, sis: 0.001, parilti: 0.5, kopuk: 0.12 },
  { u: 6, tepe: '#051a22', orta: '#0d3541', ufuk: '#27636d', renk: '#b9dbe4', guc: 1.55, yon: [-0.45, 0.62, 0.64], gok: '#5a8c99', yer: '#2c484d', ort: 2.0, derin: '#07252e', hale: 0, disk: 0, lamba: 1, yildiz: 1, sis: 0.0013, parilti: 0.25, kopuk: 0.07 },
  { u: 6.55, tepe: '#4d8b9b', orta: '#d9b79a', ufuk: '#ffd1a1', renk: '#ffd3a8', guc: 2.4, yon: [-0.7, 0.42, 0.58], gok: '#bcd2d2', yer: '#7f7a68', ort: 1.8, derin: '#1f606b', hale: 0.6, disk: 0, lamba: 0.5, yildiz: 0, sis: 0.0012, parilti: 0.5, kopuk: 0.2 },
  { u: 7, tepe: '#9ad2dc', orta: '#dcefe9', ufuk: '#fff3df', renk: '#fff0d2', guc: 3.6, yon: [-0.55, 0.66, 0.6], gok: '#dcf0ef', yer: '#9a937d', ort: 1.85, derin: '#2b7f88', hale: 0.35, disk: 0, lamba: 0, yildiz: 0, sis: 0.0011, parilti: 0.5, kopuk: 0.35 },
].map((k) => ({ ...k, ...Object.fromEntries(['tepe', 'orta', 'ufuk', 'renk', 'gok', 'yer', 'derin'].map((a) => [a, new T.Color(k[a])])), yon: new T.Vector3(...k.yon).normalize() }));

const durum = { tepe: new T.Color(), orta: new T.Color(), ufuk: new T.Color(), renk: new T.Color(), gok: new T.Color(), yer: new T.Color(), derin: new T.Color(), yon: new T.Vector3() };
export function saatAl(u) {
  u = kis(u, 0, 7);
  let i = 0; while (i < SAAT.length - 2 && u > SAAT[i + 1].u) i++;
  const a = SAAT[i], b = SAAT[i + 1];
  // durakta ışık sabit kalsın, geçiş yolda olsun
  let t = kis(((u - a.u) / (b.u - a.u) - 0.1) / 0.8); t = t * t * (3 - 2 * t);
  for (const k of ['tepe', 'orta', 'ufuk', 'renk', 'gok', 'yer', 'derin']) durum[k].copy(a[k]).lerp(b[k], t);
  for (const k of ['guc', 'ort', 'hale', 'disk', 'lamba', 'yildiz', 'sis', 'parilti', 'kopuk']) durum[k] = ara(a[k], b[k], t);
  durum.yon.copy(a.yon).lerp(b.yon, t).normalize();
  return durum;
}

/* ---------- lamba haleleri ve yere düşen ışık ---------- */

export function haleler(liste) {
  const g = new T.BufferGeometry(), n = liste.length, p = new Float32Array(n * 3), c = new Float32Array(n * 3), s = new Float32Array(n), _c = new T.Color();
  liste.forEach(([x, y, z, b, r = '#ffcf87'], i) => { p.set([x, y, z], i * 3); _c.set(r); c.set([_c.r, _c.g, _c.b], i * 3); s[i] = b; });
  g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('renk', new T.BufferAttribute(c, 3)); g.setAttribute('boy', new T.BufferAttribute(s, 1));
  const m = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { guc: { value: 0 }, olcek: { value: 500 } },
    vertexShader: 'attribute vec3 renk; attribute float boy; uniform float olcek; varying vec3 r; void main(){ r=renk; vec4 v=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*v; gl_PointSize=min(boy*olcek/-v.z,220.); }',
    fragmentShader: 'varying vec3 r; uniform float guc; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=pow(max(1.-d,0.),2.6)*.75+smoothstep(.16,.0,d)*.8; gl_FragColor=vec4(r*a*guc,1.);\n#include <colorspace_fragment>\n}',
  });
  const h = new T.Points(g, m); h.frustumCulled = false; h.renderOrder = 5;
  return h;
}

let havuzDoku;
export function isikHavuzu(liste) {
  havuzDoku ??= doku(128, 128, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.45, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = '#000'; c.fillRect(0, 0, w, w); c.fillStyle = g; c.fillRect(0, 0, w, w); });
  const m = new T.MeshBasicMaterial({ map: havuzDoku, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  const I = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), m, liste.length), o = new T.Object3D(), c = new T.Color();
  liste.forEach(([x, y, z, sx, sz, r = '#c98a45'], i) => { o.position.set(x, y, z); o.scale.set(sx, 1, sz); o.updateMatrix(); I.setMatrixAt(i, o.matrix); I.setColorAt(i, c.set(r)); });
  I.frustumCulled = false; I.renderOrder = 3;
  return I;
}

/* ---------- ovaya çöken sabah sisi ---------- */

export function sabahSisi(liste) {
  const d = doku(256, 64, (c, w, h) => { const i = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = Math.sin((x / w) * Math.PI) ** 0.8, b = Math.sin((y / h) * Math.PI) ** 1.6, k = (y * w + x) * 4; i.data[k] = i.data[k + 1] = i.data[k + 2] = 255; i.data[k + 3] = 255 * a * b; } c.putImageData(i, 0, 0); });
  const m = new T.MeshBasicMaterial({ map: d, transparent: true, depthWrite: false, fog: false, opacity: 0 }), g = new T.Group();
  liste.forEach(([x, y, z, w, h], n) => { const p = new T.Mesh(new T.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.renderOrder = 4; p.userData = { x, n }; g.add(p); });
  g.guncelle = (t, renk, guc) => { g.visible = guc > 0.01; m.opacity = guc; m.color.copy(renk); g.children.forEach((p) => { p.position.x = p.userData.x + Math.sin(t * 0.04 + p.userData.n * 2) * 14; }); };
  return g;
}
