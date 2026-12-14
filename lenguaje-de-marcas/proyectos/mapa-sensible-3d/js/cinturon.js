import * as THREE from 'three';
import { U_POR_UA, EXPONENTE_DISTANCIA } from './escala.js';
import { BASE_SOL, EXPONENTE, P_MERCURIO } from './visual.js';

// Cinturón de asteroides real: 63 977 rocas de la NASA/JPL Small-Body Database (H < 15, sin Ceres).
// datos/cinturon.bin: Float32, 6 números por roca: a (UA), e, i, Ω, ω, M (°) en la época JD 2461200,5
// (ver datos/fuentes/LEEME-cinturon.txt). Un solo THREE.Points: la ecuación de Kepler se resuelve en el shader
// de vértices en cada fotograma. Sin perturbaciones (dos cuerpos): bien para unos años alrededor de la época.

const ARCHIVO = 'datos/cinturon.bin';
export const EPOCA = 2461200.5;
const K_GAUSS = 0.9856076686; // movimiento medio a 1 UA, °/día

// position = (a, e, i): los tres primeros elementos van en «position», que Three.js necesita para contar los puntos
const vertice = /* glsl */ `
  #include <common>
  #include <logdepthbuf_pars_vertex>
  attribute vec3 angulos;   // Ω, ω, M en la época (°)
  uniform float dias;       // días desde la época
  uniform float tVisual;    // segundos de modo Visual
  uniform float kVisual;    // cuánto del desfase visual se aplica (1 en Visual, 0 en tiempo real)
  uniform float s;          // escala: 0 comprimida, 1 real
  uniform float tamano;     // píxeles
  uniform float uPorUA, expDistancia, baseSol, pMercurio, expVisual;
  varying float vBrillo;
  void main() {
    float a = position.x, e = position.y;
    float n = ${K_GAUSS.toFixed(10)} / pow(a, 1.5);
    // Ritmo visual (como visual.js): T = baseSol · (P / P_Mercurio)^0,4
    float tv = baseSol * pow((360.0 / n) / pMercurio, expVisual);
    float x = tVisual / tv;
    float M = angulos.z + n * dias + kVisual * 360.0 * (x - floor(x + 0.5));
    M = radians(mod(M + 180.0, 360.0) - 180.0);
    // Kepler: M = E − e·sen E (Newton; con e ≤ 0,6 bastan 6 pasos)
    float E = M + e * sin(M);
    for (int k = 0; k < 6; k++) E -= (E - e * sin(E) - M) / (1.0 - e * cos(E));
    float xp = a * (cos(E) - e), yp = a * sqrt(1.0 - e * e) * sin(E);
    float O = radians(angulos.x), w = radians(angulos.y), I = radians(position.z);
    float cO = cos(O), sO = sin(O), cw = cos(w), sw = sin(w), cI = cos(I), sI = sin(I);
    vec3 p = vec3(
      (cw * cO - sw * sO * cI) * xp + (-sw * cO - cw * sO * cI) * yp,
      (cw * sO + sw * cO * cI) * xp + (-sw * sO + cw * cO * cI) * yp,
      (sw * sI) * xp + (cw * sI) * yp);
    // Eclíptica → escena (x, z, −y), con la misma distancia que los planetas (escala.js)
    float r = length(p);
    float d = mix(uPorUA * pow(r, expDistancia), uPorUA * r, s);
    vec3 q = vec3(p.x, p.z, -p.y) * (d / r);
    vec4 mv = modelViewMatrix * vec4(q, 1.0);
    gl_Position = projectionMatrix * mv;
    // Un poco más grandes solo de muy cerca
    gl_PointSize = clamp(tamano * 40.0 / -mv.z, tamano, tamano * 2.5);
    // Variación de brillo (visual, no es el brillo real de cada roca)
    vBrillo = 0.45 + 0.55 * fract(sin(dot(vec2(angulos.z, a), vec2(12.9898, 78.233))) * 43758.5453);
    #include <logdepthbuf_vertex>
  }`;

const fragmento = /* glsl */ `
  #include <logdepthbuf_pars_fragment>
  uniform vec3 color;
  uniform float opacidad;
  varying float vBrillo;
  void main() {
    #include <logdepthbuf_fragment>
    vec2 c = gl_PointCoord - 0.5;
    float r2 = dot(c, c) * 4.0;
    if (r2 > 1.0) discard;
    gl_FragColor = vec4(color, opacidad * vBrillo * (1.0 - 0.5 * r2));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

// La misma posición que el shader, en JavaScript (UA, heliocéntrica, eclíptica J2000), sin desfase visual
function posicionRoca(el, i, jd) {
  const R = Math.PI / 180;
  const [a, e, inc, O, w, M0] = el.subarray(i * 6, i * 6 + 6);
  const n = K_GAUSS / Math.pow(a, 1.5);
  const Mg = ((M0 + n * (jd - EPOCA) + 180) % 360 + 360) % 360 - 180;
  const M = Mg * R;
  let E = M + e * Math.sin(M);
  for (let k = 0; k < 6; k++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const xp = a * (Math.cos(E) - e), yp = a * Math.sqrt(1 - e * e) * Math.sin(E);
  const cO = Math.cos(O * R), sO = Math.sin(O * R), cw = Math.cos(w * R), sw = Math.sin(w * R), cI = Math.cos(inc * R), sI = Math.sin(inc * R);
  return {
    x: (cw * cO - sw * sO * cI) * xp + (-sw * cO - cw * sO * cI) * yp,
    y: (cw * sO + sw * cO * cI) * xp + (-sw * sO + cw * cO * cI) * yp,
    z: (sw * sI) * xp + (cw * sI) * yp,
  };
}

export function crearCinturon(escena, alCargar, alFallar = () => {}) {
  let elementos = null;
  let puntos = null;
  const uniforms = {
    dias: { value: 0 }, tVisual: { value: 0 }, kVisual: { value: 0 }, s: { value: 0 },
    tamano: { value: 1.3 * Math.min(window.devicePixelRatio, 2) },
    uPorUA: { value: U_POR_UA }, expDistancia: { value: EXPONENTE_DISTANCIA },
    baseSol: { value: BASE_SOL }, pMercurio: { value: P_MERCURIO }, expVisual: { value: EXPONENTE },
    color: { value: new THREE.Color(0xb9ab96) }, // gris con un toque cálido
    opacidad: { value: 0.2 }, // 64 000 puntos se amontonan: muy tenues cada uno, para no tapar los planetas
  };

  fetch(ARCHIVO)
    .then((r) => { if (!r.ok) throw new Error(`No se pudo cargar ${ARCHIVO}`); return r.arrayBuffer(); })
    .then((datos) => {
      elementos = new Float32Array(datos);
      const n = elementos.length / 6;
      const pos = new Float32Array(n * 3), ang = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        pos.set(elementos.subarray(i * 6, i * 6 + 3), i * 3);
        ang.set(elementos.subarray(i * 6 + 3, i * 6 + 6), i * 3);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('angulos', new THREE.BufferAttribute(ang, 3));
      puntos = new THREE.Points(geo, new THREE.ShaderMaterial({
        uniforms, vertexShader: vertice, fragmentShader: fragmento,
        transparent: true, depthWrite: false,
      }));
      puntos.name = 'cinturon';
      puntos.frustumCulled = false; // las posiciones salen del shader
      puntos.renderOrder = 1;
      escena.add(puntos);
      alCargar();
    })
    .catch(() => alFallar()); // sin cinturón, el resto de la web sigue

  // jd: fecha del mapa; peso: { t, k } del modo Visual (o null); visible: false dentro de un sistema
  function actualizar(jd, s, peso, visible) {
    if (!puntos) return;
    uniforms.dias.value = jd - EPOCA;
    uniforms.tVisual.value = peso ? peso.t : 0;
    uniforms.kVisual.value = peso ? peso.k : 0;
    uniforms.s.value = s;
    puntos.visible = visible;
  }

  return {
    actualizar,
    get rocas() { return elementos ? elementos.length / 6 : 0; },
    get visible() { return !!puntos && puntos.visible; },
    get objetos() { let k = 0; escena.traverse((o) => { if (o.name === 'cinturon') k++; }); return k; },
    // Cuántas rocas tienen el semieje a en cada tramo [desde + k·paso, desde + (k+1)·paso) (UA)
    histograma(desde, hasta, paso) {
      const n = Math.round((hasta - desde) / paso), cuenta = new Array(n).fill(0);
      if (elementos) for (let i = 0; i < elementos.length; i += 6) {
        const k = Math.floor((elementos[i] - desde) / paso);
        if (k >= 0 && k < n) cuenta[k]++;
      }
      return cuenta;
    },
    posicion(i, jd) { return elementos && i >= 0 && i < elementos.length / 6 ? posicionRoca(elementos, i, jd) : null; },
  };
}
