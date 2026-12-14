// Datos de dibujo de cada astro. El orden es el de la lista de window.mapa3d.astros.
// clase: estrella, planeta, luna, enano, cometa o sonda.
// radioKm: radio medio de la NASA (si las fuentes no lo dan, no se pone y se dibuja con un tamaño simbólico).
// Lunas: sistema (planeta), aKm (semieje mayor), periodo (días) y retro (gira al revés, «R» en la NASA).
// tono: colores de las texturas hechas con código (no son mapas reales) y su variante de ruido.
export const KM_POR_UA = 149597870.7;

// Radio medio de una luna no esférica a partir de sus tres semiejes (radio de una esfera del mismo volumen)
const radioMedio = (a, b, c) => Math.round(Math.cbrt(a * b * c) * 10) / 10;

export const ASTROS = [
  { id: 'sol', clase: 'estrella', textura: '2k_sun.jpg', radioKm: 695700 },
  { id: 'mercurio', clase: 'planeta', textura: '2k_mercury.jpg', radioKm: 2439.7 },
  { id: 'venus', clase: 'planeta', textura: '2k_venus_atmosphere.jpg', radioKm: 6051.8 },
  { id: 'tierra', clase: 'planeta', textura: '2k_earth_daymap.jpg', radioKm: 6371.0 },
  { id: 'luna', clase: 'luna', textura: '2k_moon.jpg', radioKm: 1737.4 },
  { id: 'marte', clase: 'planeta', textura: '2k_mars.jpg', radioKm: 3389.5 },
  { id: 'fobos', clase: 'luna', sistema: 'marte', radioKm: radioMedio(13.0, 11.4, 9.1), aKm: 9378, periodo: 0.31891, tono: ['#5a524b', '#2e2a27', 'roca'] },
  { id: 'deimos', clase: 'luna', sistema: 'marte', radioKm: radioMedio(7.8, 6.0, 5.1), aKm: 23459, periodo: 1.26244, tono: ['#7a6e62', '#3d3731', 'roca'] },
  { id: 'ceres', clase: 'enano', tono: ['#8b8780', '#4a4844', 'roca'] },
  { id: 'jupiter', clase: 'planeta', textura: '2k_jupiter.jpg', radioKm: 69911 },
  { id: 'io', clase: 'luna', sistema: 'jupiter', radioKm: 1821.5, aKm: 421800, periodo: 1.769138, tono: ['#e8d36a', '#b5652c', 'roca'] },
  { id: 'europa', clase: 'luna', sistema: 'jupiter', radioKm: 1560.8, aKm: 671100, periodo: 3.551181, tono: ['#efe6d6', '#a5826a', 'hielo'] },
  { id: 'ganimedes', clase: 'luna', sistema: 'jupiter', radioKm: 2631.2, aKm: 1070400, periodo: 7.154553, tono: ['#b3a898', '#5e5449', 'roca'] },
  { id: 'calisto', clase: 'luna', sistema: 'jupiter', radioKm: 2410.3, aKm: 1882700, periodo: 16.689017, tono: ['#77695a', '#3a322b', 'roca'] },
  { id: 'saturno', clase: 'planeta', textura: '2k_saturn.jpg', radioKm: 58232 },
  { id: 'mimas', clase: 'luna', sistema: 'saturno', radioKm: radioMedio(208, 197, 191), aKm: 185520, periodo: 0.9424218, tono: ['#c9c6c0', '#7d7a75', 'roca'] },
  { id: 'encelado', clase: 'luna', sistema: 'saturno', radioKm: radioMedio(257, 251, 248), aKm: 238020, periodo: 1.370218, tono: ['#ffffff', '#cfdde6', 'hielo'] },
  { id: 'titan', clase: 'luna', sistema: 'saturno', radioKm: 2575, aKm: 1221870, periodo: 15.945421, tono: ['#e3a64b', '#a8692a', 'bruma'] },
  { id: 'urano', clase: 'planeta', textura: '2k_uranus.jpg', radioKm: 25362 },
  { id: 'miranda', clase: 'luna', sistema: 'urano', radioKm: radioMedio(240, 234.2, 232.9), aKm: 129900, periodo: 1.413479, tono: ['#b8b6b2', '#6b6965', 'roca'] },
  { id: 'titania', clase: 'luna', sistema: 'urano', radioKm: 788.9, aKm: 436300, periodo: 8.705867, tono: ['#b0a597', '#5f574d', 'roca'] },
  { id: 'neptuno', clase: 'planeta', textura: '2k_neptune.jpg', radioKm: 24622 },
  { id: 'triton', clase: 'luna', sistema: 'neptuno', radioKm: 1353.4, aKm: 354760, periodo: 5.876854, retro: true, tono: ['#efe0d6', '#b38f86', 'hielo'] },
  { id: 'pluton', clase: 'enano', radioKm: 1188, tono: ['#e6d2b5', '#8a5a3c', 'hielo'] },
  { id: 'caronte', clase: 'luna', sistema: 'pluton', radioKm: 606, aKm: 19596, periodo: 6.3872, tono: ['#a9a49e', '#5b4a45', 'roca'] },
  { id: 'halley', clase: 'cometa', tono: ['#4a443e', '#25211e', 'roca'] },
  { id: 'voyager1', clase: 'sonda', modelo: 'voyager' },
  { id: 'voyager2', clase: 'sonda', modelo: 'voyager' },
  { id: 'new-horizons', clase: 'sonda', modelo: 'new-horizons' },
];
export const ASTRO = Object.fromEntries(ASTROS.map((a) => [a.id, a]));

// Planetas (y Plutón) con «Entrar en su sistema», y sus lunas
export const SISTEMAS = Object.fromEntries(['marte', 'jupiter', 'saturno', 'urano', 'neptuno', 'pluton']
  .map((p) => [p, ASTROS.filter((a) => a.sistema === p).map((a) => a.id)]));

// Anillos de Saturno: del borde interior del anillo C al exterior del A, en km
export const ANILLOS_SATURNO = { interiorKm: 74658, exteriorKm: 136775 };
