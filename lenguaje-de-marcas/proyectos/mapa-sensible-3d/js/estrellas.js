import * as THREE from 'three';

// Fondo de estrellas: puntos repartidos en una cáscara esférica lejana.
export function crearEstrellas(cantidad = 2000, radioMin = 200, radioMax = 400) {
  const posiciones = new Float32Array(cantidad * 3);
  const v = new THREE.Vector3();
  for (let i = 0; i < cantidad; i++) {
    v.randomDirection().multiplyScalar(radioMin + Math.random() * (radioMax - radioMin));
    v.toArray(posiciones, i * 3);
  }
  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute('position', new THREE.BufferAttribute(posiciones, 3));

  const material = new THREE.PointsMaterial({
    color: 0xdfe6ff,
    size: 1.5,
    sizeAttenuation: false, // tamaño fijo en píxeles
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  return new THREE.Points(geometria, material);
}
