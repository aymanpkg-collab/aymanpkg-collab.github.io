import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Modelos sencillos de las sondas, hechos con piezas de Three.js.
// Cada modelo se une en una sola geometría con colores por vértice: 1 llamada de dibujo por sonda.
// Medidas en «radios» del modelo (cabe en una esfera de radio ~1). La antena mira hacia +Z.

const BLANCO = new THREE.Color(0xe8e6e0), GRIS = new THREE.Color(0x8d8f94), ORO = new THREE.Color(0xc9a24a), OSCURO = new THREE.Color(0x3a3c40);

export function pieza(geo, color, { pos = [0, 0, 0], rot = [0, 0, 0] } = {}) {
  const g = geo.toNonIndexed();
  g.deleteAttribute('uv');
  g.rotateX(rot[0]); g.rotateY(rot[1]); g.rotateZ(rot[2]);
  g.translate(...pos);
  const n = g.attributes.position.count, col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) color.toArray(col, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}
const brazo = (largo, color, pos, rot) => pieza(new THREE.CylinderGeometry(0.02, 0.02, largo, 5), color, { pos, rot });

function voyager() {
  const R = Math.PI / 2;
  return mergeGeometries([
    // Antena parabólica grande (cono muy abierto) y su receptor
    pieza(new THREE.ConeGeometry(0.62, 0.16, 24, 1, true), BLANCO, { pos: [0, 0, 0.3], rot: [-R, 0, 0] }),
    pieza(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 6), GRIS, { pos: [0, 0, 0.42], rot: [R, 0, 0] }),
    // Cuerpo de diez caras
    pieza(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 10), ORO, { pos: [0, 0, 0.12], rot: [R, 0, 0] }),
    // Brazo de los instrumentos y el de los generadores (RTG)
    brazo(0.9, GRIS, [0.5, 0, 0.05], [0, 0, R]),
    pieza(new THREE.BoxGeometry(0.14, 0.12, 0.12), OSCURO, { pos: [0.95, 0, 0.05] }),
    brazo(0.75, GRIS, [-0.42, 0, 0.05], [0, 0, R]),
    pieza(new THREE.CylinderGeometry(0.05, 0.05, 0.32, 8), OSCURO, { pos: [-0.82, 0, 0.05], rot: [0, 0, R] }),
    // Mástil del magnetómetro (largo y fino)
    brazo(1.2, GRIS, [0, 0.62, 0.05], [0, 0, 0]),
  ]);
}

function newHorizons() {
  const R = Math.PI / 2;
  return mergeGeometries([
    // Cuerpo triangular dorado
    pieza(new THREE.CylinderGeometry(0.42, 0.42, 0.22, 3), ORO, { pos: [0, 0, -0.05], rot: [R, 0, 0] }),
    // Antena parabólica encima
    pieza(new THREE.ConeGeometry(0.42, 0.12, 24, 1, true), BLANCO, { pos: [0, 0, 0.18], rot: [-R, 0, 0] }),
    pieza(new THREE.CylinderGeometry(0.025, 0.025, 0.22, 6), GRIS, { pos: [0, 0, 0.26], rot: [R, 0, 0] }),
    // Generador (RTG) saliendo de un lado
    pieza(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 8), OSCURO, { pos: [0.5, -0.2, -0.05], rot: [0, 0, R * 0.7] }),
  ]);
}

let modelos = null;
export function crearModeloSonda(tipo) {
  modelos ??= {
    voyager: voyager(),
    'new-horizons': newHorizons(),
    material: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.35, side: THREE.DoubleSide }),
  };
  return new THREE.Mesh(modelos[tipo], modelos.material);
}
