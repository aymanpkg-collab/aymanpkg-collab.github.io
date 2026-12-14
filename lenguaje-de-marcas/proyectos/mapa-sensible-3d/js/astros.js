import * as THREE from 'three';
import { ASTROS, ASTRO, ANILLOS_SATURNO, SISTEMAS } from '../datos/astros.js';
import { ELEMENTOS_HORIZONS, EPOCA_ELEMENTOS, VECTORES_SONDAS } from '../datos/horizons.js';
import { PLANETAS, posicionPlaneta, puntosOrbita, direccionLuna, orientacion, ROTACION, posicionKepler, puntosKepler, posicionSonda } from './orbitas.js';
import { distanciaEn, radioEn, distanciaLunaEn } from './escala.js';
import { texturaProcedural } from './procedural.js';
import { crearModeloSonda } from './sondas.js';
import { crearCola } from './cometa.js';
import { crearDetalles, GEOMETRIAS } from './detalles.js';
import { lunaEnSistema } from './sistemas.js';

// Sistema solar de la escena: Sol con halo y luz, planetas, lunas, planetas enanos, Halley, sondas, órbitas y fondo.
// Coordenadas: la eclíptica J2000 (x, y, z) pasa a la escena como (x, z, −y): el norte de la eclíptica queda arriba.

const RUTA = 'assets/texturas/';
const aEscena = (p, destino) => destino.set(p.x, p.z, -p.y);

// Fecha de lanzamiento de las sondas (día juliano, 0 h UTC): Voyager 2, 20/08/1977; Voyager 1, 05/09/1977;
// New Horizons, 19/01/2006. Antes no existen.
const LANZAMIENTO = {
  voyager1: Date.UTC(1977, 8, 5) / 86400000 + 2440587.5,
  voyager2: Date.UTC(1977, 7, 20) / 86400000 + 2440587.5,
  'new-horizons': Date.UTC(2006, 0, 19) / 86400000 + 2440587.5,
};
// Sondas fuera de sus dos fechas de Horizons (aproximado):
// después, la recta sigue (viajan casi en línea recta); antes, la recta las llevaría a cruzar el Sol,
// así que se acercan al Sol por la dirección de 2026 y no bajan de 1 UA. Antes de su lanzamiento: null (no se ven).
function posicionSondaSegura(id, jd) {
  const s = VECTORES_SONDAS[id];
  if (jd < LANZAMIENTO[id]) return null;
  if (jd >= s.jd[0]) return posicionSonda(s, jd);
  const [p, q] = s.p;
  const r0 = Math.hypot(...p);
  const vr = (Math.hypot(...q) - r0) / (s.jd[1] - s.jd[0]); // UA/día alejándose del Sol
  const r = Math.max(1, r0 + vr * (jd - s.jd[0]));
  return { x: p[0] / r0 * r, y: p[1] / r0 * r, z: p[2] / r0 * r };
}

// Cómo se calcula la posición heliocéntrica (UA) de cada astro que gira alrededor del Sol
export function posicionHelio(id, jd) {
  if (PLANETAS.includes(id)) return posicionPlaneta(id, jd);
  if (ELEMENTOS_HORIZONS[id]) return posicionKepler(ELEMENTOS_HORIZONS[id], jd, EPOCA_ELEMENTOS);
  if (VECTORES_SONDAS[id]) return posicionSondaSegura(id, jd);
  return null;
}
const ALREDEDOR_DEL_SOL = ASTROS.filter((a) => a.id !== 'sol' && !ASTRO[a.id].sistema && a.id !== 'luna').map((a) => a.id);

function halo(textura, tamano, opacidad) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({
    map: textura, transparent: true, opacity: opacidad,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  }));
  s.scale.setScalar(tamano);
  s.userData = { tamano, opacidad }; // para que palpite (detalles.js)
  return s;
}

// Degradado radial para el halo del Sol (como en A2)
function texturaHalo() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const d = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  d.addColorStop(0, 'rgba(255,240,210,1)');
  d.addColorStop(0.2, 'rgba(255,200,120,0.55)');
  d.addColorStop(0.5, 'rgba(255,160,70,0.12)');
  d.addColorStop(1, 'rgba(255,140,50,0)');
  g.fillStyle = d;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Anillo con u radial: la textura de Solar System Scope va del borde interior (izquierda) al exterior
function geometriaAnillo(interior, exterior) {
  const geo = new THREE.RingGeometry(interior, exterior, 128, 1);
  const pos = geo.attributes.position, uv = geo.attributes.uv, v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    uv.setXY(i, (v.length() - interior) / (exterior - interior), 0.5);
  }
  return geo;
}

// Línea de órbita con sus puntos en UA (se recolocan según la escala)
function lineaOrbita(puntos, material) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(puntos.length * 3), 3));
  const linea = new THREE.Line(geo, material);
  linea.frustumCulled = false;
  return { linea, puntos };
}

// alFallar: si una textura no carga (alCargar se llama igual al terminar todas)
export function crearSistema(escena, renderizador, alCargar, alFallar = () => {}) {
  const gestor = new THREE.LoadingManager(alCargar, undefined, alFallar);
  const cargador = new THREE.TextureLoader(gestor);
  const anisotropia = Math.min(8, renderizador.capabilities.getMaxAnisotropy());
  // color = false para las texturas que son datos (por ejemplo, la transparencia de las nubes)
  const textura = (archivo, color = true) => {
    const t = cargador.load(RUTA + archivo);
    if (color) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = anisotropia;
    return t; // con mipmaps (lo normal en Three.js)
  };

  // Fondo: la Vía Láctea de 8k reducida a 4k (menos memoria) y oscurecida
  new THREE.ImageLoader(gestor).load(RUTA + '8k_stars_milky_way.jpg', (imagen) => {
    const c = document.createElement('canvas');
    c.width = Math.min(4096, imagen.width);
    c.height = c.width / 2;
    c.getContext('2d').drawImage(imagen, 0, 0, c.width, c.height);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.mapping = THREE.EquirectangularReflectionMapping;
    escena.background = t;
    escena.backgroundIntensity = 0.28;
    // La Vía Láctea viene en coordenadas galácticas; se deja tal cual (ver resumen)
  });
  escena.background = new THREE.Color(0x020306);

  // Una sola luz principal en el Sol (sin caída con la distancia, para que Neptuno también se vea) y un poco de ambiente
  escena.add(new THREE.PointLight(0xfff1dd, 2.6, 0, 0));
  escena.add(new THREE.AmbientLight(0xffffff, 0.06));

  // Geometrías compartidas (radio 1: cada astro se escala a su tamaño). Los pequeños, con pocos segmentos.
  // El astro que se mira pasa a GEOMETRIAS.alta (detalles.js).
  const geoEsfera = GEOMETRIAS.media;
  const geoPequena = GEOMETRIAS.baja;
  const astros = {};
  ASTROS.forEach((a, i) => {
    const grupo = new THREE.Group();   // posición y tamaño
    const eje = new THREE.Group();     // orientación del eje y giro
    let malla;
    if (a.clase === 'sonda') {
      malla = crearModeloSonda(a.modelo);
    } else if (a.textura) {
      const material = a.id === 'sol'
        ? new THREE.MeshBasicMaterial({ map: textura(a.textura), toneMapped: false }) // brilla sin depender de la luz
        : new THREE.MeshStandardMaterial({ map: textura(a.textura), roughness: 0.95, metalness: 0 });
      malla = new THREE.Mesh(geoEsfera, material);
    } else {
      // Sin textura: tonos hechos con código (ver procedural.js)
      malla = new THREE.Mesh(geoPequena, new THREE.MeshStandardMaterial({ map: texturaProcedural(a.tono, i * 17), roughness: 1, metalness: 0 }));
    }
    malla.name = a.id;
    eje.add(malla);
    grupo.add(eje);
    escena.add(grupo);
    astros[a.id] = { grupo, eje, malla, geoBase: malla.geometry, radio: 1, visible: true };
  });

  const texHalo = texturaHalo();
  astros.sol.halos = [halo(texHalo, 5, 0.9), halo(texHalo, 11, 0.35)];
  astros.sol.grupo.add(...astros.sol.halos);

  // Un poco de brillo propio: con el Sol rasante (como en 2025-2027) los anillos casi no se verían
  const texAnillos = textura('2k_saturn_ring_alpha.png');
  const anillos = new THREE.Mesh(
    geometriaAnillo(ANILLOS_SATURNO.interiorKm / 58232, ANILLOS_SATURNO.exteriorKm / 58232),
    new THREE.MeshStandardMaterial({
      map: texAnillos, emissiveMap: texAnillos, emissive: 0xffffff, emissiveIntensity: 0.3,
      transparent: true, side: THREE.DoubleSide, depthWrite: false, roughness: 1,
    }),
  );
  anillos.rotation.x = -Math.PI / 2; // al plano del ecuador
  astros.saturno.eje.add(anillos);

  // Cola de Halley (fuera del grupo para que no la escale el tamaño del núcleo)
  const cola = crearCola(texHalo);
  escena.add(cola.grupo);

  // Capas y animaciones de cerca (nubes, luces, atmósferas, Sol, bandas, partículas)
  const detalles = crearDetalles({ astros, textura, anillos, cola });

  // Órbitas: líneas de 1 px. Se guardan los puntos en UA y se recolocan según la escala.
  const materialOrbita = new THREE.LineBasicMaterial({ color: 0x5fd7e8, transparent: true, opacity: 0.45, depthWrite: false });
  const materialOrbitaMenor = new THREE.LineBasicMaterial({ color: 0x5fd7e8, transparent: true, opacity: 0.22, depthWrite: false });
  const orbitas = {};
  const jdHoy = Date.now() / 86400000 + 2440587.5;
  const jdGiro = jdHoy;
  for (const p of PLANETAS) orbitas[p] = lineaOrbita(puntosOrbita(p, jdHoy), materialOrbita);
  for (const id in ELEMENTOS_HORIZONS) orbitas[id] = lineaOrbita(puntosKepler(ELEMENTOS_HORIZONS[id], id === 'halley' ? 512 : 256), materialOrbitaMenor);
  for (const id in orbitas) escena.add(orbitas[id].linea);

  const circulo = [];
  for (let i = 0; i <= 128; i++) { const a = (i / 128) * Math.PI * 2; circulo.push(Math.cos(a), 0, Math.sin(a)); }
  const geoCirculo = new THREE.BufferGeometry();
  geoCirculo.setAttribute('position', new THREE.Float32BufferAttribute(circulo, 3));
  const orbitaLuna = new THREE.Line(geoCirculo, new THREE.LineBasicMaterial({ color: 0x5fd7e8, transparent: true, opacity: 0.32, depthWrite: false }));
  escena.add(orbitaLuna);

  // Órbitas de las lunas de los sistemas: el mismo círculo, girado al ecuador del planeta y escalado
  const materialOrbitaLuna = new THREE.LineBasicMaterial({ color: 0x5fd7e8, transparent: true, opacity: 0.4, depthWrite: false });
  const orbitasLunas = {};
  for (const p in SISTEMAS) for (const id of SISTEMAS[p]) {
    const l = new THREE.Line(geoCirculo, materialOrbitaLuna);
    l.visible = false;
    escena.add(l);
    orbitasLunas[id] = l;
  }

  const v = new THREE.Vector3();
  const ejeX = new THREE.Vector3(), ejeY = new THREE.Vector3(), ejeZ = new THREE.Vector3();
  const base = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const masZ = new THREE.Vector3(0, 0, 1);
  let sOrbitas = null;

  function colocarOrbitas(s) {
    for (const id in orbitas) {
      const { linea, puntos } = orbitas[id];
      const atr = linea.geometry.attributes.position;
      puntos.forEach((p, i) => {
        const r = Math.hypot(p.x, p.y, p.z);
        aEscena(p, v).multiplyScalar(distanciaEn(r, s) / r);
        atr.setXYZ(i, v.x, v.y, v.z);
      });
      atr.needsUpdate = true;
    }
  }

  // Base del ecuador de un planeta: Y = polo; X y Z en el plano del ecuador (fijos, sin girar con el planeta)
  function baseEcuador(planeta, jd) {
    aEscena(orientacion(planeta, jd).polo, ejeY);
    ejeX.set(0, 1, 0).cross(ejeY);
    if (ejeX.lengthSq() < 1e-6) ejeX.set(1, 0, 0);
    ejeX.normalize();
    ejeZ.crossVectors(ejeX, ejeY);
    return base.makeBasis(ejeX, ejeY, ejeZ);
  }

  // Coloca todo para un día juliano y una escala s (0 comprimida, 1 real).
  // sistema = { nombre, k }: planeta cuyo sistema se ve y cuánto ha aparecido (0…1).
  // fechaDe(id): fecha propia de cada astro (modo Visual); si no se da, todos usan jd.
  function actualizar(jd, s, sistema = null, fechaDe = null) {
    const fecha = fechaDe || (() => jd);
    for (const id of ALREDEDOR_DEL_SOL) {
      const p = posicionHelio(id, fecha(id));
      if (!p) { // sonda antes de su lanzamiento
        astros[id].visible = astros[id].grupo.visible = false;
        continue;
      }
      if (VECTORES_SONDAS[id]) astros[id].visible = astros[id].grupo.visible = true;
      const r = Math.hypot(p.x, p.y, p.z);
      aEscena(p, astros[id].grupo.position).multiplyScalar(distanciaEn(r, s) / r);
      astros[id].r = r;
    }
    aEscena(direccionLuna(fecha('luna')), v).multiplyScalar(distanciaLunaEn(s));
    astros.luna.grupo.position.copy(astros.tierra.grupo.position).add(v);
    orbitaLuna.position.copy(astros.tierra.grupo.position);
    orbitaLuna.scale.setScalar(distanciaLunaEn(s));

    for (const id in astros) {
      const a = astros[id];
      a.radio = radioEn(id, s);
      a.grupo.scale.setScalar(a.radio);
      if (ROTACION[id]) {
        // Eje (polo) y meridiano 0 de la IAU: X local = meridiano 0, Y local = polo.
        // El meridiano se toma en el momento de abrir la web: el giro que se ve es visual (main.js gira la malla
        // sobre su polo), así no da vueltas locas con «1 mes/s». El polo no cambia con la fecha.
        const { polo, meridiano } = orientacion(id, jdGiro);
        aEscena(meridiano, ejeX);
        aEscena(polo, ejeY);
        ejeZ.crossVectors(ejeX, ejeY);
        a.eje.quaternion.setFromRotationMatrix(base.makeBasis(ejeX, ejeY, ejeZ));
      }
    }

    // Sondas: la antena mira hacia el Sol (y la Tierra, que desde allí se ve casi en el mismo sitio)
    for (const id in VECTORES_SONDAS) {
      v.copy(astros[id].grupo.position).negate().normalize();
      astros[id].eje.quaternion.setFromUnitVectors(masZ, v);
    }

    // Lunas de los sistemas: solo se ven (y solo cuestan) dentro de su sistema
    for (const p in SISTEMAS) {
      const dentro = !!sistema && sistema.nombre === p && sistema.k > 0;
      const k = dentro ? sistema.k : 0;
      if (dentro) q.setFromRotationMatrix(baseEcuador(p, jd));
      const R = astros[p].radio;
      for (const id of SISTEMAS[p]) {
        const a = astros[id], o = orbitasLunas[id];
        a.visible = a.grupo.visible = o.visible = dentro;
        if (!dentro) continue;
        const l = lunaEnSistema(id, fecha(id));
        a.radio = R * l.r * k;
        a.grupo.scale.setScalar(Math.max(a.radio, 1e-9));
        v.set(Math.cos(l.angulo), 0, -Math.sin(l.angulo)).multiplyScalar(R * l.d * k).applyQuaternion(q);
        a.grupo.position.copy(astros[p].grupo.position).add(v);
        a.eje.lookAt(astros[p].grupo.position); // siempre la misma cara hacia el planeta («S» en la NASA)
        o.position.copy(astros[p].grupo.position);
        o.quaternion.copy(q);
        o.scale.setScalar(Math.max(R * l.d * k, 1e-9));
      }
    }

    // Halley: la cola contraria al Sol, más larga cuanto más cerca está
    astros.halley.actividad = cola.actualizar(astros.halley.grupo.position, astros.halley.r, 6, astros.halley.radio);

    if (s !== sOrbitas) { colocarOrbitas(s); sOrbitas = s; }
  }

  return { astros, actualizar, orbitas, orbitaLuna, orbitasLunas, detalles, cola };
}
