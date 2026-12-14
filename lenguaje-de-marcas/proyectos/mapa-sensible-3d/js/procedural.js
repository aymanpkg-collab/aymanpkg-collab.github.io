import * as THREE from 'three';

// Texturas hechas con código para los astros sin textura: degradados suaves y ruido sencillo.
// Son solo tonos para distinguirlos: NO son mapas reales de su superficie.

// Ruido de valor en 3D (se muestrea sobre la esfera: sin costuras ni polos pellizcados)
function hash(x, y, z, semilla) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + semilla * 144665) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
const suave = (t) => t * t * (3 - 2 * t);
function ruido(x, y, z, s) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const u = suave(x - xi), v = suave(y - yi), w = suave(z - zi);
  const l = (a, b, t) => a + (b - a) * t;
  const c = (dx, dy, dz) => hash(xi + dx, yi + dy, zi + dz, s);
  return l(l(l(c(0, 0, 0), c(1, 0, 0), u), l(c(0, 1, 0), c(1, 1, 0), u), v),
    l(l(c(0, 0, 1), c(1, 0, 1), u), l(c(0, 1, 1), c(1, 1, 1), u), v), w);
}
function fbm(x, y, z, s, octavas) {
  let suma = 0, amp = 0.5, f = 1;
  for (let i = 0; i < octavas; i++) { suma += amp * ruido(x * f, y * f, z * f, s + i); amp *= 0.5; f *= 2.03; }
  return suma / (1 - Math.pow(0.5, octavas));
}

const ANCHO = 128, ALTO = 64;
const cache = new Map();

// tono = [color base, color secundario, variante: 'roca' | 'hielo' | 'bruma']
export function texturaProcedural(tono, semilla) {
  const clave = tono.join() + semilla;
  if (cache.has(clave)) return cache.get(clave);
  const [base, otro, variante] = tono;
  // Se leen sin convertir: los valores van tal cual al lienzo (que ya está en sRGB)
  const crudo = (s) => new THREE.Color().setStyle(s, THREE.LinearSRGBColorSpace);
  const a = crudo(base), b = crudo(otro), c = new THREE.Color();
  const lienzo = document.createElement('canvas');
  lienzo.width = ANCHO;
  lienzo.height = ALTO;
  const g = lienzo.getContext('2d');
  const img = g.createImageData(ANCHO, ALTO);
  for (let j = 0; j < ALTO; j++) {
    const lat = (0.5 - (j + 0.5) / ALTO) * Math.PI;
    for (let i = 0; i < ANCHO; i++) {
      const lon = ((i + 0.5) / ANCHO) * Math.PI * 2;
      const x = Math.cos(lat) * Math.cos(lon), y = Math.sin(lat), z = Math.cos(lat) * Math.sin(lon);
      let t;
      if (variante === 'bruma') {
        // Casi lisa: un degradado de un polo a otro con un poco de ruido muy suave
        t = 0.55 + 0.3 * y + 0.15 * (fbm(x * 1.5, y * 1.5, z * 1.5, semilla, 3) - 0.5);
      } else if (variante === 'hielo') {
        // Clara, con líneas finas (ruido «con cresta»)
        const cresta = 1 - Math.abs(fbm(x * 3, y * 3, z * 3, semilla, 4) * 2 - 1);
        t = 0.85 - 0.6 * Math.pow(cresta, 6) - 0.15 * fbm(x * 2, y * 2, z * 2, semilla + 9, 3);
      } else {
        // Roca: manchas grandes y grano fino
        t = 0.25 + 0.6 * fbm(x * 2.2, y * 2.2, z * 2.2, semilla, 5) + 0.15 * ruido(x * 14, y * 14, z * 14, semilla + 5);
      }
      c.copy(b).lerp(a, THREE.MathUtils.clamp(t, 0, 1));
      const k = (j * ANCHO + i) * 4;
      img.data[k] = c.r * 255; img.data[k + 1] = c.g * 255; img.data[k + 2] = c.b * 255; img.data[k + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(lienzo);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(clave, tex);
  return tex;
}
