import * as THREE from 'three';

// Cola del cometa: un cono abierto que sale del núcleo y apunta siempre en dirección contraria al Sol.
// Es más larga y brillante cerca del Sol (actividad = 1 / (1 + r²), r en UA): en el afelio casi no hay cola.

const vertice = /* glsl */ `
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying float vLargo;
  varying float vBorde;
  void main() {
    vLargo = position.y; // 0 en el núcleo, 1 al final de la cola
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vec3 n = normalize(normalMatrix * normal);
    vBorde = abs(dot(n, normalize(-mv.xyz))); // de canto se ve más tenue
    gl_Position = projectionMatrix * mv;
    #include <logdepthbuf_vertex>
  }`;
const fragmento = /* glsl */ `
  #include <logdepthbuf_pars_fragment>
  uniform vec3 color;
  uniform float brillo;
  varying float vLargo;
  varying float vBorde;
  void main() {
    #include <logdepthbuf_fragment>
    float a = 1.8 * pow(1.0 - vLargo, 1.3) * smoothstep(0.0, 0.04, vLargo) * pow(vBorde, 0.6) * brillo;
    gl_FragColor = vec4(color * a, a);
  }`;

// Partículas de la cola: salen del núcleo y se alejan del Sol. Todo el movimiento se calcula en el shader
// (el búfer se crea una vez y no se toca); el número que se dibuja depende de la actividad (setDrawRange).
// La velocidad y la vida de las partículas son visuales, no reales.
export const PARTICULAS_MAX = 2000;
const verticeParticulas = /* glsl */ `
  #include <common>
  #include <logdepthbuf_pars_vertex>
  attribute vec4 semilla;   // x, z: dispersión · y: velocidad relativa · w: fase de salida
  uniform float tiempo;
  uniform float tamano;     // tamaño de cada partícula en unidades de escena
  uniform float escalaPx;   // píxeles por unidad a distancia 1
  varying float vEdad;
  void main() {
    float edad = fract(semilla.w + tiempo * (0.07 + 0.06 * semilla.y));
    vEdad = edad;
    float d = pow(edad, 0.85);
    float abre = 0.12 * (0.1 + d);  // la cola se abre al alejarse (como el cono)
    vec3 p = vec3(semilla.x * abre, d, semilla.z * abre);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = clamp(tamano * escalaPx / -mv.z, 1.0, 3.0);
    #include <logdepthbuf_vertex>
  }`;
const fragmentoParticulas = /* glsl */ `
  #include <logdepthbuf_pars_fragment>
  uniform vec3 color;
  uniform float brillo;
  varying float vEdad;
  void main() {
    #include <logdepthbuf_fragment>
    vec2 c = gl_PointCoord - 0.5;
    float r = dot(c, c) * 4.0;
    if (r > 1.0) discard;
    float a = (1.0 - r) * (1.0 - vEdad) * smoothstep(0.0, 0.05, vEdad) * brillo;
    gl_FragColor = vec4(color * a, a);
  }`;

function crearParticulas() {
  const semillas = new Float32Array(PARTICULAS_MAX * 4);
  for (let i = 0; i < PARTICULAS_MAX; i++) {
    // Dispersión en un disco (más densa en el centro)
    const ang = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * (Math.random() < 0.8 ? 0.6 : 1);
    semillas.set([Math.cos(ang) * r, Math.random(), Math.sin(ang) * r, i / PARTICULAS_MAX], i * 4);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PARTICULAS_MAX * 3), 3)); // no se usa: todo va en el shader
  geo.setAttribute('semilla', new THREE.BufferAttribute(semillas, 4));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.5, 0), 0.6); // la cola va de y = 0 a y = 1
  const uniforms = {
    tiempo: { value: 0 }, tamano: { value: 0.01 }, escalaPx: { value: 600 },
    color: { value: new THREE.Color(0xcfe9ff) }, brillo: { value: 0.8 },
  };
  const puntos = new THREE.Points(geo, new THREE.ShaderMaterial({
    uniforms, vertexShader: verticeParticulas, fragmentShader: fragmentoParticulas,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
  }));
  puntos.renderOrder = 3;
  return { puntos, uniforms };
}

export function crearCola(texturaHalo) {
  const geo = new THREE.ConeGeometry(1, 1, 20, 6, true);
  geo.rotateX(Math.PI);        // la punta abajo...
  geo.translate(0, 0.5, 0);    // ...y en el origen: la cola va de y = 0 a y = 1
  const uniforms = { color: { value: new THREE.Color(0x9fd8ff) }, brillo: { value: 1 } };
  const cola = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    uniforms, vertexShader: vertice, fragmentShader: fragmento,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false,
  }));
  cola.frustumCulled = false;
  const coma = new THREE.Sprite(new THREE.SpriteMaterial({
    map: texturaHalo, color: 0xbfe6ff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
  }));
  const grupo = new THREE.Group();
  const particulas = crearParticulas();
  grupo.add(cola, coma, particulas.puntos);
  const arriba = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3();
  let numero = 0; // partículas que tocan según la actividad

  // posicion: núcleo en la escena; r: distancia al Sol en UA; largoMax y radioNucleo en unidades de escena
  function actualizar(posicion, r, largoMax, radioNucleo) {
    const actividad = 1 / (1 + r * r);
    grupo.position.copy(posicion);
    dir.copy(posicion).normalize();
    cola.quaternion.setFromUnitVectors(arriba, dir);
    const largo = largoMax * actividad;
    cola.scale.set(largo * 0.12 + radioNucleo, largo, largo * 0.12 + radioNucleo);
    cola.visible = largo > radioNucleo * 0.5;
    uniforms.brillo.value = Math.min(1, 0.25 + actividad * 1.5);
    coma.scale.setScalar(radioNucleo * (2.5 + 9 * actividad));
    coma.material.opacity = Math.min(0.7, 0.1 + actividad);
    // Partículas: más y más largas cerca del perihelio; lejos del Sol, casi ninguna
    const p = particulas.puntos;
    p.quaternion.copy(cola.quaternion);
    p.scale.setScalar(Math.max(largo * 1.1, 1e-9));
    numero = Math.round(PARTICULAS_MAX * Math.min(1, actividad * 1.35));
    p.geometry.setDrawRange(0, numero);
    particulas.uniforms.tamano.value = radioNucleo * 0.3;
    particulas.uniforms.brillo.value = Math.min(0.7, 0.3 + actividad);
    return actividad;
  }
  return { grupo, actualizar, particulas, get numero() { return numero; } };
}
