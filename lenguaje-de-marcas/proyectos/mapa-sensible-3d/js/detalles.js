import * as THREE from 'three';

// Detalles de cerca: capas que solo se dibujan cuando el astro se ve grande en la pantalla
// (nubes, luces de las ciudades, atmósferas) y animaciones propias (Sol que hierve, bandas de Júpiter y Saturno).
// Todo es visual: no cambia las posiciones ni el giro de orbitas.js.

// Píxeles de radio en pantalla a partir de los cuales se dibujan las capas de cerca
const UMBRAL_PX = 14;

// Geometrías de radio 1 según el detalle que hace falta (se comparten entre astros)
export const GEOMETRIAS = {
  alta: new THREE.SphereGeometry(1, 128, 64),   // el astro que se está mirando
  media: new THREE.SphereGeometry(1, 48, 24),   // astros con textura
  baja: new THREE.SphereGeometry(1, 24, 16),    // lunas y astros sin textura
};

// ---------- Atmósfera: halo fino en el borde (cáscara por dentro, más brillante junto al planeta) ----------
const verticeAtmosfera = /* glsl */ `
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
    #include <logdepthbuf_vertex>
  }`;
const fragmentoAtmosfera = /* glsl */ `
  #include <logdepthbuf_pars_fragment>
  uniform vec3 color;
  uniform vec3 dirSol;   // hacia el Sol, en coordenadas de la cámara
  uniform float fuerza;
  uniform float limite;  // |n·v| en el borde del planeta (depende del grosor de la cáscara)
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    #include <logdepthbuf_fragment>
    vec3 n = normalize(vN);
    float k = clamp(abs(dot(n, normalize(vV))) / limite, 0.0, 1.0);
    float luz = smoothstep(-0.3, 0.3, dot(n, dirSol));    // la cara de noche casi no tiene halo
    float a = k * k * luz * fuerza;
    gl_FragColor = vec4(color * a, a);
  }`;

function crearAtmosfera(color, grosor, fuerza) {
  const s = 1 + grosor;
  const material = new THREE.ShaderMaterial({
    uniforms: {
      color: { value: new THREE.Color(color) }, dirSol: { value: new THREE.Vector3(1, 0, 0) },
      fuerza: { value: fuerza }, limite: { value: Math.sqrt(1 - 1 / (s * s)) },
    },
    vertexShader: verticeAtmosfera, fragmentShader: fragmentoAtmosfera,
    side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
  });
  const malla = new THREE.Mesh(GEOMETRIAS.media, material);
  malla.scale.setScalar(s);
  malla.renderOrder = 2;
  return malla;
}

// ---------- Ruido 3D corto para el Sol ----------
const ruidoGLSL = /* glsl */ `
  float hash3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  float ruido3(vec3 x) {
    vec3 i = floor(x), f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash3(i), hash3(i + vec3(1, 0, 0)), f.x), mix(hash3(i + vec3(0, 1, 0)), hash3(i + vec3(1, 1, 0)), f.x), f.y),
               mix(mix(hash3(i + vec3(0, 0, 1)), hash3(i + vec3(1, 0, 1)), f.x), mix(hash3(i + vec3(0, 1, 1)), hash3(i + 1.0), f.x), f.y), f.z);
  }`;

// Sol: la superficie «hierve» (dos capas de ruido que cambian con el tiempo, visual)
function hervir(material, uniformes) {
  material.onBeforeCompile = (sh) => {
    sh.uniforms.tiempo = uniformes.tiempo;
    sh.vertexShader = 'varying vec3 vPosSol;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vPosSol = position;');
    sh.fragmentShader = 'uniform float tiempo;\nvarying vec3 vPosSol;\n' + ruidoGLSL + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      float grano = ruido3(vPosSol * 14.0 + vec3(0.0, tiempo * 0.35, 0.0));
      float celdas = ruido3(vPosSol * 5.0 - vec3(tiempo * 0.12));
      diffuseColor.rgb *= 0.8 + 0.28 * grano + 0.2 * celdas;`);
  };
}

// Júpiter y Saturno: las bandas se desplazan por latitud (velocidades visuales, no reales).
// Para que la textura no se emborrone con el tiempo, se lee dos veces con fases desfasadas medio ciclo
// y se mezclan (cada lectura vuelve a empezar cuando su peso es 0).
function bandas(material, uniformes, { velocidad, mancha = null }) {
  material.map.wrapS = THREE.RepeatWrapping;
  material.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniformes);
    sh.fragmentShader = `uniform float tiempo;
      #define CICLO 24.0
      #define VEL ${velocidad.toFixed(5)}
      ${mancha ? `#define MANCHA
      const vec2 centroMancha = vec2(${mancha.centro.map((n) => n.toFixed(4)).join(', ')});
      const vec2 radioMancha = vec2(${mancha.radio.map((n) => n.toFixed(4)).join(', ')});
      #define GIRO_MANCHA ${mancha.giro.toFixed(4)}` : ''}
      vec2 flujo(vec2 uv, float p) {
        // Velocidad de cada banda (u por segundo), según la latitud: unas hacia el este y otras al oeste
        float vel = VEL * (0.6 * sin(uv.y * 41.0) + 0.4 * sin(uv.y * 17.0 + 1.3));
        #ifdef MANCHA
          vec2 q = (uv - centroMancha) / radioMancha;
          float r = length(q);
          vel *= smoothstep(0.8, 1.6, r);   // la banda no arrastra la mancha
          // La mancha gira sobre sí misma en sentido antihorario (anticiclón del hemisferio sur)
          float a = -GIRO_MANCHA * p * (1.0 - smoothstep(0.55, 1.0, r));
          float c = cos(a), s = sin(a);
          uv = centroMancha + vec2(c * q.x - s * q.y, s * q.x + c * q.y) * radioMancha;
        #endif
        uv.x += vel * p;
        return uv;
      }
    ` + sh.fragmentShader.replace('#include <map_fragment>', `
      #ifdef USE_MAP
        float f = fract(tiempo / CICLO);
        vec4 c1 = texture2D(map, flujo(vMapUv, f * CICLO));
        vec4 c2 = texture2D(map, flujo(vMapUv, fract(f + 0.5) * CICLO));
        diffuseColor *= mix(c2, c1, 1.0 - abs(1.0 - 2.0 * f));
      #endif`);
  };
}

// Tierra: luces de las ciudades solo en la cara de noche, con transición suave en el terminador
function lucesDeNoche(material, uniformes) {
  material.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniformes);
    sh.fragmentShader = 'uniform vec3 dirSol;\nuniform float fuerzaLuces;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `
      #ifdef USE_EMISSIVEMAP
        float noche = 1.0 - smoothstep(-0.2, 0.12, dot(normal, dirSol));
        totalEmissiveRadiance *= texture2D(emissiveMap, vEmissiveMapUv).rgb * noche * fuerzaLuces;
      #endif`);
  };
}

// astros: los de astros.js · textura(archivo, color): carga con el gestor de la escena
export function crearDetalles({ astros, textura, anillos, cola }) {
  const capas = {};     // nombre → { astro, objetos: [mallas], activa }
  const uniformes = {}; // por astro
  const giros = {};     // desfase visual de las nubes respecto a la superficie (rad)

  const capa = (nombre, astro, ...objetos) => {
    objetos.forEach((o) => { o.visible = false; astros[astro].eje.add(o); });
    capas[nombre] = { astro, objetos, activa: false };
  };

  // ---- Tierra ----
  const tierra = astros.tierra.malla.material;
  const uTierra = { dirSol: { value: new THREE.Vector3(1, 0, 0) }, fuerzaLuces: { value: 0 } };
  uniformes.tierra = uTierra;
  tierra.emissiveMap = textura('2k_earth_nightmap.jpg');
  tierra.emissive.set(0xffd9a0);
  tierra.emissiveIntensity = 1.6;
  lucesDeNoche(tierra, uTierra);
  const nubesTierra = new THREE.Mesh(GEOMETRIAS.media, new THREE.MeshStandardMaterial({
    color: 0xffffff, alphaMap: textura('2k_earth_clouds.jpg', false), transparent: true, depthWrite: false, roughness: 1, metalness: 0,
  }));
  nubesTierra.scale.setScalar(1.008);
  nubesTierra.renderOrder = 1;
  capa('tierra.nubes', 'tierra', nubesTierra);
  capas['tierra.luces'] = { astro: 'tierra', objetos: [], activa: false };
  const atmTierra = crearAtmosfera(0x5aa8ff, 0.035, 1.3);
  capa('tierra.atmosfera', 'tierra', atmTierra);
  giros.tierra = { malla: nubesTierra, desfase: 0 };

  // ---- Venus: las nubes sobre la propia imagen de su atmósfera, más claras y medio transparentes ----
  const texVenus = textura('2k_venus_atmosphere.jpg');
  const nubesVenus = new THREE.Mesh(GEOMETRIAS.media, new THREE.MeshStandardMaterial({
    map: texVenus, alphaMap: texVenus, color: 0xfff4e0,
    transparent: true, opacity: 0.55, depthWrite: false, roughness: 1, metalness: 0,
  }));
  nubesVenus.scale.setScalar(1.01);
  nubesVenus.renderOrder = 1;
  capa('venus.nubes', 'venus', nubesVenus);
  giros.venus = { malla: nubesVenus, desfase: 0 };

  // ---- Halos finos de atmósfera ----
  const atmosferas = { 'tierra.atmosfera': atmTierra };
  for (const [astro, color, grosor, fuerza] of [['marte', 0xff8a5c, 0.025, 0.55], ['titan', 0xffa040, 0.09, 1.1], ['triton', 0xbfd8ff, 0.02, 0.22]]) {
    const m = crearAtmosfera(color, grosor, fuerza);
    capa(`${astro}.atmosfera`, astro, m);
    atmosferas[`${astro}.atmosfera`] = m;
  }

  // ---- Sol: hervor y halo que palpita ----
  uniformes.sol = { tiempo: { value: 0 } };
  hervir(astros.sol.malla.material, uniformes.sol);

  // ---- Júpiter y Saturno: bandas (y la Gran Mancha Roja en Júpiter) ----
  // Mancha medida en 2k_jupiter.jpg (2048×1024): centro (745, 622) px, unos 110 × 50 px
  uniformes.jupiter = { tiempo: { value: 0 } };
  bandas(astros.jupiter.malla.material, uniformes.jupiter, {
    velocidad: 0.0016, mancha: { centro: [745 / 2048, 1 - 622 / 1024], radio: [0.031, 0.029], giro: 0.05 },
  });
  capas['jupiter.bandas'] = { astro: 'jupiter', objetos: [], activa: false };
  uniformes.saturno = { tiempo: { value: 0 } };
  bandas(astros.saturno.malla.material, uniformes.saturno, { velocidad: 0.0004 });
  capas['saturno.bandas'] = { astro: 'saturno', objetos: [], activa: false };
  capas['saturno.anillos'] = { astro: 'saturno', objetos: [], activa: false };

  // ---------- Cada fotograma ----------
  const frustum = new THREE.Frustum();
  const matriz = new THREE.Matrix4();
  const esfera = new THREE.Sphere();
  const v = new THREE.Vector3(), polo = new THREE.Vector3();
  const pantalla = {}; // radio en píxeles de cada astro (0 si no se ve)
  const esEsfera = (n) => astros[n].geoBase?.type === 'SphereGeometry'; // las sondas son modelos, no esferas
  let reloj = 0;
  let particulas = 0;
  capas['halley.particulas'] = { astro: 'halley', objetos: [], activa: false };
  let brilloAnillos = anillos.material.emissiveIntensity;

  // Radio en pantalla (px) del astro n, o 0 si está fuera de la pantalla o no existe en la escena
  function radioPx(n, camara, altoPx) {
    const a = astros[n];
    if (a.visible === false || !a.grupo.visible) return 0;
    a.grupo.getWorldPosition(v);
    esfera.set(v, a.radio * 1.1);
    if (!frustum.intersectsSphere(esfera)) return 0;
    const d = Math.max(camara.position.distanceTo(v), 1e-9);
    return a.radio / d * (altoPx / 2) / Math.tan(THREE.MathUtils.degToRad(camara.fov / 2));
  }
  // Dirección hacia el Sol (en el origen) desde el astro n, en coordenadas de la cámara
  const dirSolVista = (n, camara, destino) => destino.copy(astros[n].grupo.position).negate().normalize().transformDirection(camara.matrixWorldInverse);

  // dt: segundos · camara · altoPx: alto del lienzo · cerca: astro que se mira (ficha o centrado)
  // quieto: prefers-reduced-motion · giro(n): velocidad visual de la superficie (rad/s, con signo)
  function actualizar(dt, { camara, altoPx, cerca, quieto, giro }) {
    camara.updateMatrixWorld();
    matriz.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse);
    frustum.setFromProjectionMatrix(matriz);
    for (const n in astros) pantalla[n] = esEsfera(n) ? radioPx(n, camara, altoPx) : 0;

    // Más segmentos solo en el astro que se mira (o si se ve muy grande)
    for (const n in astros) {
      const m = astros[n].malla;
      if (!esEsfera(n)) continue;
      const base = astros[n].geoBase;
      const g = n === cerca || pantalla[n] > 220 ? GEOMETRIAS.alta : n === 'sol' ? GEOMETRIAS.media : base;
      if (m.geometry !== g) m.geometry = g;
    }

    if (!quieto) reloj += dt;
    // Capas: solo si el astro se ve lo bastante grande y está en la pantalla
    for (const nombre in capas) {
      const c = capas[nombre];
      c.activa = pantalla[c.astro] > UMBRAL_PX || (c.astro === cerca && pantalla[c.astro] > 0);
      const geo = astros[c.astro].malla.geometry;
      for (const o of c.objetos) { o.visible = c.activa; if (c.activa && o.geometry !== geo) o.geometry = geo; }
    }

    // Tierra: luces y halo con la dirección del Sol; las nubes giran algo más deprisa que la superficie (visual)
    for (const n in giros) {
      const gn = giros[n];
      if (!quieto) gn.desfase = (gn.desfase + (n === 'tierra' ? 0.25 : 0.6) * giro(n) * dt + Math.sign(giro(n) || 1) * (n === 'tierra' ? 0.004 : 0.008) * dt) % (2 * Math.PI);
      gn.malla.rotation.y = astros[n].malla.rotation.y + gn.desfase;
    }
    capas['tierra.luces'].activa = capas['tierra.nubes'].activa;
    uTierra.fuerzaLuces.value = capas['tierra.luces'].activa ? 1 : 0;
    if (capas['tierra.luces'].activa) dirSolVista('tierra', camara, uTierra.dirSol.value);
    for (const nombre in atmosferas) if (capas[nombre].activa) dirSolVista(capas[nombre].astro, camara, atmosferas[nombre].material.uniforms.dirSol.value);

    // Sol: hierve y su halo palpita despacio (visual)
    uniformes.sol.tiempo.value = reloj;
    const latido = 1 + 0.035 * Math.sin(reloj * 0.9) + 0.015 * Math.sin(reloj * 2.3);
    astros.sol.halos.forEach((h, i) => {
      h.scale.setScalar(h.userData.tamano * latido);
      h.material.opacity = h.userData.opacidad * (0.92 + 0.08 * Math.sin(reloj * 0.9 + i));
    });

    // Halley: partículas solo si la cola está en la pantalla y mide algo más de unos píxeles
    const puntos = cola.particulas.puntos, uP = cola.particulas.uniforms;
    const escalaPx = altoPx / 2 / Math.tan(THREE.MathUtils.degToRad(camara.fov / 2));
    puntos.updateWorldMatrix(true, false);
    const largoPx = puntos.scale.x / Math.max(camara.position.distanceTo(astros.halley.grupo.position), 1e-9) * escalaPx;
    const cHalley = capas['halley.particulas'];
    cHalley.activa = puntos.visible = cola.numero > 0 && largoPx > 8 && frustum.intersectsObject(puntos);
    particulas = cHalley.activa ? cola.numero : 0;
    uP.escalaPx.value = escalaPx;
    if (!quieto) uP.tiempo.value += dt;

    // Bandas: solo avanzan de cerca
    for (const n of ['jupiter', 'saturno']) if (capas[`${n}.bandas`].activa && !quieto) uniformes[n].tiempo.value += dt;

    // Anillos de Saturno: más brillantes cuanto más alto está el Sol sobre su plano
    const cAnillos = capas['saturno.anillos'];
    if (cAnillos.activa) {
      polo.set(0, 1, 0).applyQuaternion(astros.saturno.eje.quaternion);
      const senB = Math.abs(v.copy(astros.saturno.grupo.position).negate().normalize().dot(polo));
      brilloAnillos = 0.22 + 0.55 * senB;
      anillos.material.emissiveIntensity = brilloAnillos;
      cAnillos.elevacionSol = Math.asin(senB) * 180 / Math.PI;
    }
  }

  // Para revisar: capas activas, objetos y uniformes
  function estado() {
    const activas = Object.keys(capas).filter((n) => capas[n].activa);
    const objetos = Object.values(capas).reduce((s, c) => s + c.objetos.filter((o) => o.visible).length, 0);
    return {
      capas: Object.fromEntries(Object.keys(capas).map((n) => [n, capas[n].activa])),
      activas, objetos: objetos + (particulas ? 1 : 0), particulas,
      segmentos: Object.fromEntries(Object.keys(astros).filter(esEsfera).map((n) => [n, astros[n].malla.geometry.parameters.widthSegments])),
      tierra: { giroNubes: giros.tierra.desfase, luces: uTierra.fuerzaLuces.value },
      venus: { giroNubes: giros.venus.desfase },
      sol: { tiempo: uniformes.sol.tiempo.value },
      jupiter: { tiempo: uniformes.jupiter.tiempo.value },
      saturno: { tiempo: uniformes.saturno.tiempo.value, brilloAnillos, elevacionSol: capas['saturno.anillos'].elevacionSol ?? null },
    };
  }

  return { actualizar, estado, capas };
}
