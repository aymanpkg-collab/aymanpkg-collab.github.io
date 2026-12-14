// Fichas de los astros. Cada número sale de una ficha de la NASA (datos/fuentes/nasa/*.txt).
// Un dato: { valor, unidad, fuente } y, si hace falta, etiqueta, aclara (texto pequeño),
// original (el valor tal como viene en la fuente, si se ha convertido) y factor (masa en kg = valor × factor).
// Las conversiones: horas → días (÷ 24), días → años (÷ 365,256, el año de la Tierra), K → °C (− 273,15).

import { ELEMENTOS_HORIZONS, VECTORES_SONDAS } from './horizons.js';
import { ASTRO } from './astros.js';

const URL_NASA = 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/';

// Fuentes: clave → nombre y enlace a la página original (consultadas el 14/11/2026)
export const OBRA_NASA = 'NASA, Planetary Fact Sheet';
export const OBRA_HORIZONS = 'NASA/JPL, Horizons';
export const FECHA_CONSULTA = '14/11/2026';
export const FUENTES = {
  ...Object.fromEntries([
    ['index', 'tabla general'], ['sunfact', 'Sol'], ['mercuryfact', 'Mercurio'], ['venusfact', 'Venus'],
    ['earthfact', 'Tierra'], ['moonfact', 'Luna'], ['marsfact', 'Marte'], ['jupiterfact', 'Júpiter'],
    ['saturnfact', 'Saturno'], ['uranusfact', 'Urano'], ['neptunefact', 'Neptuno'],
    ['plutofact', 'Plutón'], ['joviansatfact', 'lunas de Júpiter'], ['saturniansatfact', 'lunas de Saturno'],
    ['uraniansatfact', 'lunas de Urano'], ['neptuniansatfact', 'lunas de Neptuno'], ['cometfact', 'cometas'],
  ].map(([archivo, nombre]) => [`nasa:${archivo}`, {
    obra: OBRA_NASA,
    nombre,
    url: `${URL_NASA}${archivo}.html`,
    archivo: `datos/fuentes/nasa/${archivo}.txt`,
  }])),
  'horizons:elementos': { obra: OBRA_HORIZONS, nombre: 'elementos orbitales del 14/11/2026', url: 'https://ssd.jpl.nasa.gov/horizons/', archivo: 'datos/fuentes/horizons/elementos-2026-11-14.csv' },
  'horizons:sondas': { obra: OBRA_HORIZONS, nombre: 'posición de las sondas (14/11/2026 y 14/11/2027)', url: 'https://ssd.jpl.nasa.gov/horizons/', archivo: 'datos/fuentes/horizons/vectores-sondas.csv' },
};

// Etiquetas de la tabla, en el orden en que salen
export const ETIQUETAS = {
  radio: 'Radio medio',
  masa: 'Masa',
  gravedad: 'Gravedad en la superficie',
  distancia: 'Distancia media al Sol',
  anio: 'Duración del año',
  dia: 'Duración del día (solar)',
  rotacion: 'Rotación sobre sí mismo',
  eje: 'Inclinación del eje',
  temperatura: 'Temperatura media',
  temperaturaCentro: 'Temperatura en el centro',
  satelites: 'Satélites conocidos',
  densidad: 'Densidad media',
  albedo: 'Albedo (geométrico)',
  escape: 'Velocidad de escape',
  distanciaPlaneta: 'Distancia media a su planeta',
  vuelta: 'Vuelta a su planeta',
  perihelio: 'Perihelio (lo más cerca del Sol)',
  afelio: 'Afelio (lo más lejos del Sol)',
  excentricidad: 'Excentricidad de la órbita',
  inclinacion: 'Inclinación de la órbita',
  distanciaHoy: 'Distancia al Sol',
  distanciaKm: 'Distancia al Sol',
  alejamiento: 'Se aleja del Sol',
  velocidad: 'Velocidad',
  latitud: 'Altura sobre el plano de los planetas',
  luz: 'Tiempo que tarda su señal',
};

const NOTA_GIGANTE = 'En los planetas gigantes, el radio y la gravedad se dan en el nivel donde la presión es de 1 bar (más o menos la del aire de la Tierra al nivel del mar, 1014 mb).';
const gravedad1bar = (valor, fuente) => ({ valor, unidad: 'm/s²', fuente, etiqueta: 'Gravedad (nivel de 1 bar)' });
const satelites = (valor, fuente, fecha) => ({ valor, unidad: '', fuente, aclara: `según la ficha de la NASA del ${fecha}` });
const masa24 = (valor, fuente) => ({ valor, unidad: '×10²⁴ kg', factor: 1e24, fuente });
const temperatura = (valor) => ({ valor, unidad: '°C', fuente: 'nasa:index' });

export const FICHAS = {
  sol: {
    nombre: 'Sol',
    tipo: 'Estrella',
    descripcion: 'La estrella del sistema solar: todos los planetas giran a su alrededor. Es una bola enorme de gas, casi todo hidrógeno y helio, que produce su propia luz y su propio calor.',
    datos: {
      radio: { valor: 695700, unidad: 'km', fuente: 'nasa:sunfact' },
      masa: { valor: 1.9884, unidad: '×10³⁰ kg', factor: 1e30, fuente: 'nasa:sunfact', original: '1 988 400 ×10²⁴ kg' },
      gravedad: { valor: 274.0, unidad: 'm/s²', fuente: 'nasa:sunfact', aclara: 'en el ecuador', tierra: 9.780 },
      distancia: { valor: 149.6, unidad: 'mill. km', fuente: 'nasa:sunfact', etiqueta: 'Distancia media a la Tierra' },
      rotacion: { valor: 25.38, unidad: 'días', fuente: 'nasa:sunfact', aclara: 'a 16° de latitud', original: '609,12 h' },
      eje: { valor: 7.25, unidad: '°', fuente: 'nasa:sunfact', aclara: 'respecto a la eclíptica' },
      temperatura: { valor: 5499, unidad: '°C', fuente: 'nasa:sunfact', etiqueta: 'Temperatura de la superficie', aclara: 'temperatura efectiva', original: '5772 K' },
      temperaturaCentro: { valor: 15.7, unidad: 'mill. °C', fuente: 'nasa:sunfact', aclara: 'según un modelo', original: '1,571 ×10⁷ K' },
    },
    curiosidades: [
      { texto: 'Su masa es unas 333 000 veces la de la Tierra, y en su volumen cabrían más de un millón de Tierras (1 304 000).', fuente: 'nasa:sunfact' },
      { texto: 'No gira todo a la vez: según la fórmula de la NASA, el ecuador da una vuelta en unos 25 días y cerca de los polos tarda unos 34.', fuente: 'nasa:sunfact' },
      { texto: 'Por dentro está muchísimo más caliente que por fuera: unos 15,7 millones de grados en el centro frente a unos 5500 °C en la superficie.', fuente: 'nasa:sunfact' },
    ],
  },

  mercurio: {
    nombre: 'Mercurio',
    tipo: 'Planeta rocoso',
    descripcion: 'El planeta más pequeño y el más cercano al Sol. Es rocoso, casi no tiene atmósfera y da la vuelta al Sol en solo 88 días.',
    datos: {
      radio: { valor: 2439.7, unidad: 'km', fuente: 'nasa:mercuryfact' },
      masa: masa24(0.33010, 'nasa:mercuryfact'),
      gravedad: { valor: 3.70, unidad: 'm/s²', fuente: 'nasa:mercuryfact' },
      distancia: { valor: 57.9, unidad: 'mill. km', fuente: 'nasa:mercuryfact' },
      anio: { valor: 87.97, unidad: 'días', fuente: 'nasa:mercuryfact' },
      dia: { valor: 175.9, unidad: 'días', fuente: 'nasa:mercuryfact', original: '4222,6 h' },
      eje: { valor: 0.034, unidad: '°', fuente: 'nasa:mercuryfact' },
      temperatura: temperatura(167),
      satelites: satelites(0, 'nasa:mercuryfact', '11/01/2024'),
    },
    curiosidades: [
      { texto: 'Un día en Mercurio (de un mediodía al siguiente) dura 176 días terrestres: justo el doble de su año, que dura 88.', fuente: 'nasa:mercuryfact' },
      { texto: 'Gira 3 veces sobre sí mismo cada 2 vueltas al Sol: cada giro dura 58,65 días, dos tercios de su año.', fuente: 'nasa:mercuryfact' },
      { texto: 'Su órbita es la más alargada de los ocho planetas (excentricidad 0,206): se acerca al Sol hasta 46 millones de km y se aleja hasta 69,8 millones.', fuente: 'nasa:index' },
    ],
  },

  venus: {
    nombre: 'Venus',
    tipo: 'Planeta rocoso',
    descripcion: 'El segundo planeta desde el Sol y casi del mismo tamaño que la Tierra. Lo envuelve una atmósfera muy densa, casi toda de dióxido de carbono (96,5 %), que lo convierte en el planeta más caliente.',
    datos: {
      radio: { valor: 6051.8, unidad: 'km', fuente: 'nasa:venusfact' },
      masa: masa24(4.8673, 'nasa:venusfact'),
      gravedad: { valor: 8.87, unidad: 'm/s²', fuente: 'nasa:venusfact' },
      distancia: { valor: 108.2, unidad: 'mill. km', fuente: 'nasa:venusfact' },
      anio: { valor: 224.7, unidad: 'días', fuente: 'nasa:venusfact' },
      dia: { valor: 116.75, unidad: 'días', fuente: 'nasa:venusfact', aclara: 'gira al revés', original: '2802,0 h' },
      eje: { valor: 177.36, unidad: '°', fuente: 'nasa:venusfact' },
      temperatura: temperatura(464),
      satelites: satelites(0, 'nasa:venusfact', '11/01/2024'),
    },
    curiosidades: [
      { texto: 'Tarda más en girar una vez sobre sí mismo (243 días) que en dar la vuelta al Sol (224,7 días).', fuente: 'nasa:venusfact' },
      { texto: 'Su día solar, de un amanecer al siguiente, dura 116,75 días terrestres: en un año de Venus no caben ni dos días (1,9).', fuente: 'nasa:venusfact' },
      { texto: 'Gira al revés que la Tierra: la NASA da su rotación con signo negativo y su eje inclinado 177,4°, casi boca abajo.', fuente: 'nasa:venusfact' },
      { texto: 'Es más caliente que Mercurio (464 °C frente a 167 °C) aunque está casi el doble de lejos del Sol. En su superficie la presión es 92 veces la de la Tierra.', fuente: 'nasa:index' },
    ],
  },

  tierra: {
    nombre: 'Tierra',
    tipo: 'Planeta rocoso',
    descripcion: 'El tercer planeta desde el Sol: el nuestro. Es el mayor de los planetas rocosos y su aire es sobre todo nitrógeno (78 %) y oxígeno (21 %), y tiene un satélite: la Luna.',
    datos: {
      radio: { valor: 6371.0, unidad: 'km', fuente: 'nasa:earthfact' },
      masa: masa24(5.9722, 'nasa:earthfact'),
      gravedad: { valor: 9.82, unidad: 'm/s²', fuente: 'nasa:earthfact' },
      distancia: { valor: 149.6, unidad: 'mill. km', fuente: 'nasa:earthfact' },
      anio: { valor: 365.26, unidad: 'días', fuente: 'nasa:earthfact' },
      dia: { valor: 24, unidad: 'h', fuente: 'nasa:earthfact' },
      eje: { valor: 23.44, unidad: '°', fuente: 'nasa:earthfact' },
      temperatura: temperatura(15),
      satelites: satelites(1, 'nasa:earthfact', '15/11/2024'),
    },
    curiosidades: [
      { texto: 'De una primavera a la siguiente pasan 365,24 días. Ese casi cuarto de día que sobra cada año es el motivo de los años bisiestos.', fuente: 'nasa:earthfact' },
      { texto: 'Respecto a las estrellas gira en 23 h 56 min. El día de 24 h es algo más largo porque, mientras gira, también avanza por su órbita.', fuente: 'nasa:earthfact' },
      { texto: 'Es el planeta más denso: 5514 kg/m³ de media.', fuente: 'nasa:index' },
    ],
  },

  luna: {
    nombre: 'Luna',
    tipo: 'Satélite de la Tierra',
    descripcion: 'El único satélite natural de la Tierra y el astro más cercano a nosotros. Es rocosa y casi no tiene atmósfera.',
    nota: 'Su posición en el mapa es aproximada: órbita circular de 27,3 días, sin su inclinación ni su excentricidad.',
    datos: {
      radio: { valor: 1737.4, unidad: 'km', fuente: 'nasa:moonfact' },
      masa: { valor: 7.346, unidad: '×10²² kg', factor: 1e22, fuente: 'nasa:moonfact', original: '0,07346 ×10²⁴ kg' },
      gravedad: { valor: 1.62, unidad: 'm/s²', fuente: 'nasa:moonfact' },
      distancia: { valor: 384400, unidad: 'km', fuente: 'nasa:moonfact', etiqueta: 'Distancia media a la Tierra' },
      anio: { valor: 27.32, unidad: 'días', fuente: 'nasa:moonfact', etiqueta: 'Vuelta a la Tierra' },
      dia: { valor: 29.53, unidad: 'días', fuente: 'nasa:index', original: '708,7 h' },
      eje: { valor: 6.68, unidad: '°', fuente: 'nasa:moonfact', aclara: 'respecto a su órbita' },
      temperatura: temperatura(-20),
    },
    curiosidades: [
      { texto: 'Siempre nos enseña la misma cara: tarda lo mismo en girar sobre sí misma (655,7 h, es decir, 27,32 días) que en dar la vuelta a la Tierra (27,32 días).', fuente: 'nasa:moonfact' },
      { texto: 'Se aleja de la Tierra unos 3,8 cm cada año.', fuente: 'nasa:moonfact' },
      { texto: 'En su ecuador la temperatura va de unos −178 °C a unos 117 °C a lo largo del día lunar.', fuente: 'nasa:moonfact' },
      { texto: 'Su gravedad es más o menos la sexta parte de la de la Tierra (0,165 veces).', fuente: 'nasa:moonfact' },
    ],
  },

  marte: {
    nombre: 'Marte',
    tipo: 'Planeta rocoso',
    descripcion: 'El cuarto planeta desde el Sol, rocoso y con la mitad del tamaño de la Tierra. Tiene una atmósfera muy fina, casi toda de dióxido de carbono, y dos satélites pequeños: Fobos y Deimos.',
    datos: {
      radio: { valor: 3389.5, unidad: 'km', fuente: 'nasa:marsfact' },
      masa: masa24(0.64169, 'nasa:marsfact'),
      gravedad: { valor: 3.73, unidad: 'm/s²', fuente: 'nasa:marsfact' },
      distancia: { valor: 228.0, unidad: 'mill. km', fuente: 'nasa:marsfact' },
      anio: { valor: 686.98, unidad: 'días', fuente: 'nasa:marsfact', aclara: '1,88 años' },
      dia: { valor: 24.66, unidad: 'h', fuente: 'nasa:marsfact' },
      eje: { valor: 25.19, unidad: '°', fuente: 'nasa:marsfact' },
      temperatura: temperatura(-65),
      satelites: satelites(2, 'nasa:marsfact', '19/05/2025'),
    },
    curiosidades: [
      { texto: 'Su día dura 24,66 horas: solo unos 40 minutos más que el de la Tierra.', fuente: 'nasa:marsfact' },
      { texto: 'Su eje está inclinado 25,19°, casi lo mismo que el de la Tierra (23,44°).', fuente: 'nasa:marsfact' },
      { texto: 'Fobos, su satélite más grande, da la vuelta a Marte en 7,65 horas: menos de lo que tarda Marte en girar una vez sobre sí mismo.', fuente: 'nasa:marsfact' },
      { texto: 'La presión del aire en su superficie es de 6,36 mb: menos del 1 % de la de la Tierra (1014 mb).', fuente: 'nasa:marsfact' },
    ],
  },

  jupiter: {
    nombre: 'Júpiter',
    tipo: 'Planeta gigante gaseoso',
    descripcion: 'El planeta más grande del sistema solar y el quinto desde el Sol. Es un gigante de gas, casi todo hidrógeno (89,8 %) y helio (10,2 %), con anillos y muchísimos satélites.',
    nota: NOTA_GIGANTE,
    datos: {
      radio: { valor: 69911, unidad: 'km', fuente: 'nasa:jupiterfact' },
      masa: masa24(1898.13, 'nasa:jupiterfact'),
      gravedad: gravedad1bar(25.92, 'nasa:jupiterfact'),
      distancia: { valor: 778.5, unidad: 'mill. km', fuente: 'nasa:jupiterfact' },
      anio: { valor: 11.86, unidad: 'años', fuente: 'nasa:jupiterfact', original: '4332,589 días' },
      dia: { valor: 9.93, unidad: 'h', fuente: 'nasa:jupiterfact' },
      eje: { valor: 3.13, unidad: '°', fuente: 'nasa:jupiterfact' },
      temperatura: temperatura(-110),
      satelites: satelites(95, 'nasa:jupiterfact', '02/10/2024'),
    },
    curiosidades: [
      { texto: 'Tiene más del doble de masa que todos los demás planetas juntos: 1898 frente a unos 769 ×10²⁴ kg.', fuente: 'nasa:index' },
      { texto: 'Es el planeta que gira más deprisa: su día dura menos de 10 horas (9,93 h).', fuente: 'nasa:index' },
      { texto: 'Es tan grande que dentro cabrían 1321 Tierras.', fuente: 'nasa:jupiterfact' },
    ],
  },

  saturno: {
    nombre: 'Saturno',
    tipo: 'Planeta gigante gaseoso',
    descripcion: 'El sexto planeta desde el Sol y el segundo más grande, después de Júpiter. Es un gigante de gas, casi todo hidrógeno, rodeado por un gran sistema de anillos.',
    nota: NOTA_GIGANTE,
    datos: {
      radio: { valor: 58232, unidad: 'km', fuente: 'nasa:saturnfact' },
      masa: masa24(568.32, 'nasa:saturnfact'),
      gravedad: gravedad1bar(11.19, 'nasa:saturnfact'),
      distancia: { valor: 1432.0, unidad: 'mill. km', fuente: 'nasa:saturnfact' },
      anio: { valor: 29.45, unidad: 'años', fuente: 'nasa:saturnfact', original: '10 755,699 días' },
      dia: { valor: 10.66, unidad: 'h', fuente: 'nasa:saturnfact' },
      eje: { valor: 26.73, unidad: '°', fuente: 'nasa:saturnfact' },
      temperatura: temperatura(-140),
      satelites: satelites(274, 'nasa:saturnfact', '18/03/2025'),
    },
    curiosidades: [
      { texto: 'Es el planeta menos denso: 687 kg/m³ de media, ocho veces menos que la Tierra (5514).', fuente: 'nasa:index' },
      { texto: 'Es el planeta con más satélites conocidos: 274.', fuente: 'nasa:index' },
      { texto: 'Está muy achatado: su radio en el ecuador (60 268 km) es casi 6000 km mayor que en los polos (54 364 km).', fuente: 'nasa:saturnfact' },
      { texto: 'Cerca del ecuador sus vientos llegan a 400 m/s, unos 1440 km/h.', fuente: 'nasa:saturnfact' },
    ],
  },

  urano: {
    nombre: 'Urano',
    tipo: 'Planeta gigante helado',
    descripcion: 'El séptimo planeta desde el Sol, descubierto por William Herschel en 1781. Es un gigante de hidrógeno y helio con algo de metano, y también tiene anillos.',
    nota: NOTA_GIGANTE,
    datos: {
      radio: { valor: 25362, unidad: 'km', fuente: 'nasa:uranusfact' },
      masa: masa24(86.811, 'nasa:uranusfact'),
      gravedad: gravedad1bar(9.01, 'nasa:uranusfact'),
      distancia: { valor: 2867.0, unidad: 'mill. km', fuente: 'nasa:uranusfact' },
      anio: { valor: 84.01, unidad: 'años', fuente: 'nasa:uranusfact', original: '30 685,4 días' },
      dia: { valor: 17.24, unidad: 'h', fuente: 'nasa:uranusfact', aclara: 'gira al revés' },
      eje: { valor: 97.77, unidad: '°', fuente: 'nasa:uranusfact' },
      temperatura: temperatura(-195),
      satelites: satelites(28, 'nasa:uranusfact', '02/10/2024'),
    },
    curiosidades: [
      { texto: 'Va casi tumbado: su eje está inclinado 97,77°, más que un ángulo recto.', fuente: 'nasa:uranusfact' },
      { texto: 'Como Venus, gira al revés que la Tierra: la NASA da su rotación (17,24 h) con signo negativo.', fuente: 'nasa:uranusfact' },
      { texto: 'Su año dura 84 años terrestres: desde que Herschel lo descubrió en 1781 hasta 2026 solo ha dado unas 2,9 vueltas al Sol.', fuente: 'nasa:uranusfact' },
      { texto: 'Tiene 14,5 veces la masa de la Tierra, pero su gravedad en el nivel de 1 bar (9,01 m/s²) es algo menor que la de la Tierra (9,82).', fuente: 'nasa:uranusfact' },
    ],
  },

  neptuno: {
    nombre: 'Neptuno',
    tipo: 'Planeta gigante helado',
    descripcion: 'El octavo planeta y el más lejano del Sol. Es un gigante de hidrógeno y helio con algo de metano. Johann Galle lo descubrió en 1846 siguiendo los cálculos de John Couch Adams y Urbain Le Verrier.',
    nota: NOTA_GIGANTE,
    datos: {
      radio: { valor: 24622, unidad: 'km', fuente: 'nasa:neptunefact' },
      masa: masa24(102.409, 'nasa:neptunefact'),
      gravedad: gravedad1bar(11.27, 'nasa:neptunefact'),
      distancia: { valor: 4515.0, unidad: 'mill. km', fuente: 'nasa:neptunefact' },
      anio: { valor: 164.8, unidad: 'años', fuente: 'nasa:neptunefact', original: '60 189,018 días' },
      dia: { valor: 16.11, unidad: 'h', fuente: 'nasa:neptunefact' },
      eje: { valor: 28.32, unidad: '°', fuente: 'nasa:neptunefact' },
      temperatura: temperatura(-200),
      satelites: satelites(16, 'nasa:neptunefact', '03/10/2024'),
    },
    curiosidades: [
      { texto: 'Tiene los vientos más rápidos de todos los planetas de estas fichas: hasta 580 m/s, unos 2090 km/h.', fuente: 'nasa:neptunefact' },
      { texto: 'Su año dura 164,8 años terrestres: desde que se descubrió en 1846 solo ha dado una vuelta al Sol, que completó en 2011.', fuente: 'nasa:neptunefact' },
      { texto: 'Es algo más pequeño que Urano (24 622 km de radio frente a 25 362), pero tiene más masa (102,4 frente a 86,8 ×10²⁴ kg).', fuente: 'nasa:index' },
      { texto: 'Está 30 veces más lejos del Sol que la Tierra: 4515 millones de km frente a 149,6.', fuente: 'nasa:neptunefact' },
    ],
  },
};

// ---------- Bloque 03: lunas, planetas enanos, Halley y sondas ----------
const KM_UA = 149597870.7;              // km en una UA (definición de la IAU)
const LUZ_KM_S = 299792.458;            // velocidad de la luz (definición)
const redondea = (x, d) => Math.round(x * 10 ** d) / 10 ** d;
const coma = (x) => String(x).replace('.', ',');
const NOTA_LUNA = 'Su posición en su órbita es aproximada: órbita circular en el ecuador del planeta, con el periodo de la NASA y un punto de partida que no sale de los datos. Dentro del sistema, distancias y tamaños no están a escala.';

// Luna de una ficha de satélites de la NASA. m = masa en unidades de la fuente (u = '×10²⁰ kg'…),
// a = semieje en km, radio = número o [a, b, c] (semiejes de una luna no redonda)
function datosLuna(f, { radio, m, u = '×10²⁰ kg', factor = 1e20, densidad, albedo, a, aOriginal, periodo, inclinacion, excentricidad }) {
  const d = {};
  if (Array.isArray(radio)) {
    d.radio = { valor: redondea(Math.cbrt(radio[0] * radio[1] * radio[2]), 1), unidad: 'km', fuente: f, aclara: 'no es redonda: radio de una esfera de su mismo volumen', original: `${radio.map(coma).join(' × ')} km` };
  } else d.radio = { valor: radio, unidad: 'km', fuente: f };
  d.masa = { valor: m, unidad: u, factor, fuente: f };
  d.densidad = { valor: densidad, unidad: 'kg/m³', fuente: f };
  d.albedo = { valor: albedo, unidad: '', fuente: f, aclara: 'cuánta luz refleja (1 = toda)' };
  d.distanciaPlaneta = { valor: a, unidad: 'km', fuente: f, ...(aOriginal ? { original: aOriginal } : {}) };
  d.vuelta = { valor: periodo, unidad: 'días', fuente: f };
  d.inclinacion = { valor: inclinacion, unidad: '°', fuente: f };
  d.excentricidad = { valor: excentricidad, unidad: '', fuente: f, aclara: '0 = un círculo' };
  return d;
}

const JOV = 'nasa:joviansatfact', SAT = 'nasa:saturniansatfact', URA = 'nasa:uraniansatfact', NEP = 'nasa:neptuniansatfact', MAR = 'nasa:marsfact', PLU = 'nasa:plutofact', HOR = 'horizons:elementos', SON = 'horizons:sondas';

const LUNAS = {
  fobos: {
    nombre: 'Fobos', tipo: 'Satélite de Marte',
    descripcion: 'El mayor y el más cercano de los dos satélites de Marte. Es pequeño, oscuro y con forma de patata.',
    datos: datosLuna(MAR, { radio: [13.0, 11.4, 9.1], m: 10.6, u: '×10¹⁵ kg', factor: 1e15, densidad: 1900, albedo: 0.07, a: 9378, periodo: 0.31891, inclinacion: 1.08, excentricidad: 0.0151 }),
    curiosidades: [
      { texto: 'Da la vuelta a Marte en 0,31891 días (7,65 h): más deprisa de lo que Marte gira sobre sí mismo (24,6229 h).', fuente: MAR },
      { texto: 'No es redonda: sus tres radios miden 13,0, 11,4 y 9,1 km.', fuente: MAR },
      { texto: 'Es muy oscura: su albedo es 0,07, así que refleja muy poca de la luz que le llega.', fuente: MAR },
    ],
  },
  deimos: {
    nombre: 'Deimos', tipo: 'Satélite de Marte',
    descripcion: 'El menor y el más lejano de los dos satélites de Marte. Como Fobos, es pequeño, oscuro y no es redondo.',
    datos: datosLuna(MAR, { radio: [7.8, 6.0, 5.1], m: 2.4, u: '×10¹⁵ kg', factor: 1e15, densidad: 1750, albedo: 0.08, a: 23459, periodo: 1.26244, inclinacion: 1.79, excentricidad: 0.0005 }),
    curiosidades: [
      { texto: 'Está más lejos de Marte que Fobos: a 23 459 km frente a 9378.', fuente: MAR },
      { texto: 'Tarda 1,26 días en dar la vuelta a Marte, y lo mismo en girar sobre sí misma.', fuente: MAR },
      { texto: 'Su órbita es casi un círculo: su excentricidad es solo 0,0005.', fuente: MAR },
    ],
  },
  io: {
    nombre: 'Ío', tipo: 'Satélite de Júpiter',
    descripcion: 'La más cercana a Júpiter de sus cuatro grandes lunas, las «galileanas» (Ío, Europa, Ganímedes y Calisto).',
    datos: datosLuna(JOV, { radio: 1821.5, m: 893.2, densidad: 3530, albedo: 0.62, a: 421800, aOriginal: '421,8 ×10³ km', periodo: 1.769138, inclinacion: 0.04, excentricidad: 0.004 }),
    curiosidades: [
      { texto: 'Da la vuelta a Júpiter en solo 1,77 días.', fuente: JOV },
      { texto: 'Es la más densa de las cuatro lunas galileanas: 3530 kg/m³, casi el doble que Calisto (1830).', fuente: JOV },
      { texto: 'Siempre enseña la misma cara a Júpiter: tarda lo mismo en girar sobre sí misma que en darle la vuelta.', fuente: JOV },
    ],
  },
  europa: {
    nombre: 'Europa', tipo: 'Satélite de Júpiter',
    descripcion: 'La segunda luna galileana empezando por Júpiter y la más pequeña de las cuatro.',
    datos: datosLuna(JOV, { radio: 1560.8, m: 480.0, densidad: 3010, albedo: 0.68, a: 671100, aOriginal: '671,1 ×10³ km', periodo: 3.551181, inclinacion: 0.47, excentricidad: 0.009 }),
    curiosidades: [
      { texto: 'Es la más pequeña de las cuatro lunas galileanas: 1560,8 km de radio.', fuente: JOV },
      { texto: 'Es la que más luz refleja de las cuatro: su albedo es 0,68 (el de Calisto, 0,19).', fuente: JOV },
      { texto: 'Tarda 3,55 días en dar la vuelta a Júpiter: casi justo el doble que Ío (1,77).', fuente: JOV },
    ],
  },
  ganimedes: {
    nombre: 'Ganímedes', tipo: 'Satélite de Júpiter',
    descripcion: 'La tercera luna galileana y el satélite más grande de Júpiter.',
    datos: datosLuna(JOV, { radio: 2631.2, m: 1481.9, densidad: 1940, albedo: 0.44, a: 1070400, aOriginal: '1070,4 ×10³ km', periodo: 7.154553, inclinacion: 0.18, excentricidad: 0.001 }),
    curiosidades: [
      { texto: 'Es el mayor de los 95 satélites de Júpiter: 2631,2 km de radio.', fuente: JOV },
      { texto: 'Tiene más del triple de masa que Europa: 1481,9 frente a 480 ×10²⁰ kg.', fuente: JOV },
      { texto: 'Tarda 7,15 días en dar la vuelta a Júpiter: casi el doble que Europa (3,55).', fuente: JOV },
    ],
  },
  calisto: {
    nombre: 'Calisto', tipo: 'Satélite de Júpiter',
    descripcion: 'La más lejana de las cuatro lunas galileanas y la segunda más grande de Júpiter.',
    datos: datosLuna(JOV, { radio: 2410.3, m: 1075.9, densidad: 1830, albedo: 0.19, a: 1882700, aOriginal: '1882,7 ×10³ km', periodo: 16.689017, inclinacion: 0.19, excentricidad: 0.007 }),
    curiosidades: [
      { texto: 'Es la más lejana de las cuatro grandes: está a 1 882 700 km de Júpiter, 26,33 veces el radio del planeta.', fuente: JOV },
      { texto: 'Es la más oscura de las cuatro: su albedo es 0,19.', fuente: JOV },
      { texto: 'Es la menos densa de las cuatro lunas galileanas: 1830 kg/m³.', fuente: JOV },
    ],
  },
  mimas: {
    nombre: 'Mimas', tipo: 'Satélite de Saturno',
    descripcion: 'La más cercana a Saturno de sus lunas principales. Es pequeña y no es del todo redonda.',
    datos: datosLuna(SAT, { radio: [208, 197, 191], m: 0.379, densidad: 1150, albedo: 0.6, a: 185520, aOriginal: '185,52 ×10³ km', periodo: 0.9424218, inclinacion: 1.53, excentricidad: 0.0202 }),
    curiosidades: [
      { texto: 'Da la vuelta a Saturno en menos de un día: 0,94 días.', fuente: SAT },
      { texto: 'No es redonda del todo: sus tres radios miden 208, 197 y 191 km.', fuente: SAT },
      { texto: 'Es la menos densa de las tres lunas de Saturno de este mapa: 1150 kg/m³ (Encélado, 1610; Titán, 1880).', fuente: SAT },
    ],
  },
  encelado: {
    nombre: 'Encélado', tipo: 'Satélite de Saturno',
    descripcion: 'Una luna pequeña de Saturno, la segunda de sus lunas principales empezando por el planeta, y blanquísima.',
    datos: datosLuna(SAT, { radio: [257, 251, 248], m: 1.08, densidad: 1610, albedo: 1.0, a: 238020, aOriginal: '238,02 ×10³ km', periodo: 1.370218, inclinacion: 0.00, excentricidad: 0.0045 }),
    curiosidades: [
      { texto: 'Su albedo es 1,0: el más alto de todas las lunas de este mapa. Refleja casi toda la luz que le llega.', fuente: SAT },
      { texto: 'Da una vuelta a Saturno en 1,37 días.', fuente: SAT },
      { texto: 'Su órbita está a 238 020 km de Saturno: 3,95 veces el radio del planeta.', fuente: SAT },
    ],
  },
  titan: {
    nombre: 'Titán', tipo: 'Satélite de Saturno',
    descripcion: 'La luna más grande de Saturno, mucho mayor que las demás.',
    datos: datosLuna(SAT, { radio: 2575, m: 1345.5, densidad: 1880, albedo: 0.22, a: 1221870, aOriginal: '1221,87 ×10³ km', periodo: 15.945421, inclinacion: 0.33, excentricidad: 0.0292 }),
    curiosidades: [
      { texto: 'Es la mayor luna de Saturno: 2575 km de radio, más de diez veces el de Encélado.', fuente: SAT },
      { texto: 'Tarda 15,95 días en dar la vuelta a Saturno.', fuente: SAT },
      { texto: 'Su órbita es la más alargada de las tres lunas de Saturno de este mapa (excentricidad 0,0292).', fuente: SAT },
    ],
  },
  miranda: {
    nombre: 'Miranda', tipo: 'Satélite de Urano',
    descripcion: 'La más cercana y la más pequeña de las cinco lunas principales de Urano.',
    datos: datosLuna(URA, { radio: [240, 234.2, 232.9], m: 0.66, densidad: 1200, albedo: 0.32, a: 129900, aOriginal: '129,90 ×10³ km', periodo: 1.413479, inclinacion: 4.34, excentricidad: 0.0013 }),
    curiosidades: [
      { texto: 'Es la más cercana a Urano de sus lunas principales (129 900 km) y la más pequeña.', fuente: URA },
      { texto: 'Su órbita es la más inclinada de las lunas principales de Urano: 4,34°.', fuente: URA },
      { texto: 'Da una vuelta a Urano en 1,41 días.', fuente: URA },
    ],
  },
  titania: {
    nombre: 'Titania', tipo: 'Satélite de Urano',
    descripcion: 'La luna más grande de Urano, la cuarta de las principales empezando por el planeta.',
    datos: datosLuna(URA, { radio: 788.9, m: 34.2, densidad: 1660, albedo: 0.27, a: 436300, aOriginal: '436,30 ×10³ km', periodo: 8.705867, inclinacion: 0.08, excentricidad: 0.0011 }),
    curiosidades: [
      { texto: 'Es la mayor luna de Urano: 788,9 km de radio, algo más que Oberón (761,4).', fuente: URA },
      { texto: 'Tarda 8,71 días en dar la vuelta a Urano.', fuente: URA },
      { texto: 'Tiene unas 52 veces la masa de Miranda: 34,2 frente a 0,66 ×10²⁰ kg.', fuente: URA },
    ],
  },
  triton: {
    nombre: 'Tritón', tipo: 'Satélite de Neptuno',
    descripcion: 'La luna más grande de Neptuno, con mucha diferencia. Es helada y muy brillante.',
    datos: datosLuna(NEP, { radio: 1353.4, m: 214, densidad: 2050, albedo: 0.72, a: 354760, aOriginal: '354,76 ×10³ km', periodo: 5.876854, inclinacion: 157.345, excentricidad: 0.000016 }),
    curiosidades: [
      { texto: 'Gira al revés: da la vuelta a Neptuno en sentido contrario al giro del planeta. La NASA lo marca con una «R» y su órbita está inclinada 157,3°, más de 90°.', fuente: NEP },
      { texto: 'Es con mucho la mayor luna de Neptuno: 1353,4 km de radio; la segunda, Proteo, mide 220 × 208 × 202 km.', fuente: NEP },
      { texto: 'Su órbita es casi un círculo perfecto: excentricidad 0,000016.', fuente: NEP },
    ],
  },
  caronte: {
    nombre: 'Caronte', tipo: 'Satélite de Plutón',
    descripcion: 'El mayor de los cinco satélites de Plutón. Es muy grande al lado de Plutón: su radio es más de la mitad del suyo.',
    datos: {
      radio: { valor: 606, unidad: 'km', fuente: PLU, etiqueta: 'Radio (en el ecuador)' },
      masa: { valor: 1.586, unidad: '×10²¹ kg', factor: 1e21, fuente: PLU },
      gravedad: { valor: 0.29, unidad: 'm/s²', fuente: PLU },
      densidad: { valor: 1700, unidad: 'kg/m³', fuente: PLU },
      escape: { valor: 0.59, unidad: 'km/s', fuente: PLU },
      albedo: { valor: 0.42, unidad: '', fuente: PLU, aclara: 'cuánta luz refleja (1 = toda)' },
      distanciaPlaneta: { valor: 19596, unidad: 'km', fuente: PLU },
      vuelta: { valor: 6.3872, unidad: 'días', fuente: PLU },
    },
    curiosidades: [
      { texto: 'Es enorme para ser un satélite: su radio (606 km) es más de la mitad del de Plutón (1188 km).', fuente: PLU },
      { texto: 'Siempre enseña la misma cara a Plutón: gira sobre sí mismo en 6,3872 días, lo mismo que tarda en darle la vuelta. Y Plutón gira también en 6,3872 días (153,29 h): los dos se miran siempre igual.', fuente: PLU },
      { texto: 'Su órbita es un círculo casi perfecto: la NASA da excentricidad 0,0 e inclinación 0,00005°.', fuente: PLU },
    ],
  },
};
for (const id in LUNAS) LUNAS[id].nota = NOTA_LUNA;

// Ceres y Halley: lo que sale de los elementos de Horizons (y de cometfact para Halley)
const ceres = ELEMENTOS_HORIZONS.ceres, halley = ELEMENTOS_HORIZONS.halley;
const fechaJD = (jd) => new Date((jd - 2440587.5) * 86400000);
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const fechaLarga = (d) => `${d.getUTCDate()} de ${MESES[d.getUTCMonth()]} de ${d.getUTCFullYear()}`;

const OTROS = {
  pluton: {
    nombre: 'Plutón',
    tipo: 'Planeta enano',
    descripcion: 'Un planeta enano helado, más pequeño que la Luna, que da vueltas al Sol mucho más allá de Neptuno. Tiene una atmósfera finísima, casi toda de nitrógeno (99 %), y cinco satélites.',
    nota: 'Su posición se calcula con los elementos orbitales de JPL Horizons del 14/11/2026 (ecuación de Kepler, sin las perturbaciones de los planetas).',
    datos: {
      radio: { valor: 1188, unidad: 'km', fuente: PLU },
      masa: { valor: 1.303, unidad: '×10²² kg', factor: 1e22, fuente: PLU, original: '0,01303 ×10²⁴ kg' },
      gravedad: { valor: 0.62, unidad: 'm/s²', fuente: PLU },
      distancia: { valor: 5869.7, unidad: 'mill. km', fuente: PLU, original: '5869,656 ×10⁶ km' },
      anio: { valor: 247.94, unidad: 'años', fuente: PLU, original: '90 560 días' },
      dia: { valor: 6.39, unidad: 'días', fuente: PLU, aclara: 'gira al revés', original: '153,2820 h' },
      eje: { valor: 119.51, unidad: '°', fuente: PLU, aclara: 'respecto a su órbita' },
      temperatura: { valor: -233, unidad: '°C', fuente: PLU, etiqueta: 'Temperatura de la superficie', aclara: 'como mucho; como poco, −247 °C', original: '24 - 38 K' },
      satelites: satelites(5, PLU, '11/01/2024'),
    },
    curiosidades: [
      { texto: 'Gira tumbado y al revés: su eje está inclinado 119,5° respecto a su órbita y la NASA da su rotación (153,3 h) con signo negativo.', fuente: PLU },
      { texto: 'Su órbita es muy alargada (excentricidad 0,244): en el perihelio está a 4435 millones de km del Sol y en el afelio a 7304.', fuente: PLU },
      { texto: 'Una vuelta al Sol le lleva casi 248 años: desde que Clyde Tombaugh lo descubrió, el 18 de febrero de 1930, aún no ha dado ni media.', fuente: PLU },
    ],
  },

  ceres: {
    nombre: 'Ceres',
    tipo: 'Planeta enano',
    descripcion: 'Un planeta enano que da vueltas al Sol entre las órbitas de Marte y Júpiter.',
    nota: 'Las fuentes de este proyecto solo traen su órbita (JPL Horizons): no hay ficha de la NASA con su tamaño ni su masa, así que se dibuja con un tamaño simbólico. Su posición se calcula con esos elementos (ecuación de Kepler).',
    datos: {
      distancia: { valor: redondea(ceres.a, 3), unidad: 'UA', fuente: HOR, etiqueta: 'Distancia media al Sol (semieje)', aclara: `${coma(redondea(ceres.a * KM_UA / 1e6, 1))} millones de km` },
      anio: { valor: redondea(ceres.P / 365.256, 2), unidad: 'años', fuente: HOR, original: `${coma(redondea(ceres.P, 1))} días` },
      perihelio: { valor: redondea(ceres.q, 3), unidad: 'UA', fuente: HOR },
      afelio: { valor: redondea(ceres.Q, 3), unidad: 'UA', fuente: HOR },
      excentricidad: { valor: redondea(ceres.e, 4), unidad: '', fuente: HOR, aclara: '0 = un círculo' },
      inclinacion: { valor: redondea(ceres.i, 2), unidad: '°', fuente: HOR, aclara: 'respecto a la eclíptica' },
    },
    curiosidades: [
      { texto: `Da una vuelta al Sol cada ${coma(redondea(ceres.P / 365.256, 1))} años (${coma(redondea(ceres.P, 1))} días).`, fuente: HOR },
      { texto: `Su órbita es casi redonda (excentricidad ${coma(redondea(ceres.e, 2))}): entre el perihelio y el afelio solo cambia unos ${Math.round((ceres.Q - ceres.q) * KM_UA / 1e6)} millones de km.`, fuente: HOR },
      { texto: `Según estos elementos, pasará por su perihelio, lo más cerca del Sol, el ${fechaLarga(fechaJD(ceres.Tp))}.`, fuente: HOR },
    ],
  },

  halley: {
    nombre: 'Halley',
    tipo: 'Cometa',
    descripcion: 'El cometa 1P/Halley: una bola de hielo y polvo que vuelve cerca del Sol más o menos cada 76 años. Cuando se acerca, el calor le arranca gas y polvo, que forman una cola que apunta siempre en dirección contraria al Sol.',
    nota: 'Posición calculada con los elementos de JPL Horizons del 14/11/2026 (ecuación de Kepler, aproximada). El tamaño del núcleo es simbólico y la cola es ilustrativa: crece al acercarse al Sol.',
    datos: {
      anio: { valor: 76.1, unidad: 'años', fuente: 'nasa:cometfact', etiqueta: 'Vuelta al Sol' },
      ultimo: { valor: 1986, unidad: '', fuente: 'nasa:cometfact', etiqueta: 'Último paso por el perihelio', aclara: '9 de febrero de 1986', original: '1986-02-09' },
      perihelio: { valor: 0.587, unidad: 'UA', fuente: 'nasa:cometfact' },
      distancia: { valor: 17.94, unidad: 'UA', fuente: 'nasa:cometfact', etiqueta: 'Distancia media al Sol (semieje)' },
      afelio: { valor: redondea(halley.Q, 2), unidad: 'UA', fuente: HOR },
      excentricidad: { valor: 0.967, unidad: '', fuente: 'nasa:cometfact', aclara: '0 = un círculo; casi 1 = alargadísima' },
      inclinacion: { valor: 162.2, unidad: '°', fuente: 'nasa:cometfact', aclara: 'más de 90°: va al revés' },
    },
    curiosidades: [
      { texto: 'Va al revés que los planetas: su órbita está inclinada 162,2°, más de 90°.', fuente: 'nasa:cometfact' },
      { texto: `Su órbita es alargadísima: se acerca al Sol hasta ${coma(redondea(halley.q, 2))} UA (más cerca que la Tierra, a 1 UA) y se aleja hasta ${coma(redondea(halley.Q, 1))} UA.`, fuente: HOR },
      { texto: `El 14/11/2026 está casi en su punto más lejano (anomalía verdadera ${coma(redondea(halley.nu, 1))}°). Con estos elementos volvería al perihelio en ${MESES[fechaJD(halley.Tp).getUTCMonth()]} de ${fechaJD(halley.Tp).getUTCFullYear()} (cálculo aproximado).`, fuente: HOR },
      { texto: 'La sonda Giotto fotografió de cerca su núcleo.', fuente: 'nasa:cometfact' },
    ],
  },
};

// Sondas: todo sale de sus dos posiciones de Horizons (el 14/11/2026 y el 14/11/2027)
function datosSonda(id) {
  const { p: [p, q] } = VECTORES_SONDAS[id];
  const r = Math.hypot(...p), r1 = Math.hypot(...q);
  const paso = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
  return {
    r, latitud: Math.asin(p[2] / r) * 180 / Math.PI,
    datos: {
      distanciaHoy: { valor: redondea(r, 1), unidad: 'UA', fuente: SON, aclara: 'el 14/11/2026' },
      distanciaKm: { valor: Math.round(r * KM_UA / 1e9 * 10) / 10, unidad: 'mil mill. km', fuente: SON, aclara: 'el 14/11/2026' },
      alejamiento: { valor: redondea(r1 - r, 2), unidad: 'UA/año', fuente: SON, aclara: 'del 14/11/2026 al 14/11/2027' },
      velocidad: { valor: redondea(paso * KM_UA / (365 * 86400), 1), unidad: 'km/s', fuente: SON, aclara: 'respecto al Sol, de media en ese año' },
      latitud: { valor: redondea(Math.asin(p[2] / r) * 180 / Math.PI, 1), unidad: '°', fuente: SON, aclara: 'latitud eclíptica (+ norte, − sur)' },
      luz: { valor: redondea(r * KM_UA / LUZ_KM_S / 3600, 1), unidad: 'h', fuente: SON, aclara: 'en llegar del Sol hasta ella (a la velocidad de la luz)' },
    },
  };
}
const DESCRIPCION_SONDA = 'Una sonda espacial: una nave sin tripulación que envía datos a la Tierra. Hoy se aleja del Sol casi en línea recta.';
const NOTA_SONDA = 'Posición aproximada: se calcula en línea recta a partir de sus posiciones de JPL Horizons del 14/11/2026 y del 14/11/2027 (lejos de esas fechas, el error crece). El modelo es sencillo y su tamaño, simbólico.';
const v1 = datosSonda('voyager1'), v2 = datosSonda('voyager2'), nh = datosSonda('new-horizons');
const UA1 = (s) => coma(redondea(s.r, 1));
const SONDAS = {
  voyager1: {
    nombre: 'Voyager 1', tipo: 'Sonda espacial', descripcion: DESCRIPCION_SONDA, nota: NOTA_SONDA, sonda: true, datos: v1.datos,
    curiosidades: [
      { texto: `De las tres sondas del mapa es la más lejana: ${UA1(v1)} UA del Sol el 14/11/2026, frente a ${UA1(v2)} de Voyager 2 y ${UA1(nh)} de New Horizons.`, fuente: SON },
      { texto: `Va muy por encima del plano de los planetas: ${coma(redondea(v1.latitud, 0))}° hacia el norte.`, fuente: SON },
      { texto: `Está tan lejos que la luz del Sol tarda unas ${coma(redondea(v1.datos.luz.valor, 0))} horas en llegar hasta ella.`, fuente: SON },
    ],
  },
  voyager2: {
    nombre: 'Voyager 2', tipo: 'Sonda espacial', descripcion: DESCRIPCION_SONDA, nota: NOTA_SONDA, sonda: true, datos: v2.datos,
    curiosidades: [
      { texto: `Va muy por debajo del plano de los planetas: ${coma(redondea(-v2.latitud, 0))}° hacia el sur, al revés que Voyager 1.`, fuente: SON },
      { texto: 'Pasó junto a Urano: la NASA usa las medidas de su experimento de radio para dar las coordenadas magnéticas del planeta.', fuente: 'nasa:uranusfact' },
      { texto: `El 14/11/2026 está a ${UA1(v2)} UA del Sol.`, fuente: SON },
    ],
  },
  'new-horizons': {
    nombre: 'New Horizons', tipo: 'Sonda espacial', descripcion: DESCRIPCION_SONDA, nota: NOTA_SONDA, sonda: true, datos: nh.datos,
    curiosidades: [
      { texto: `Va casi en el plano de los planetas: solo ${coma(redondea(nh.latitud, 1))}° por encima.`, fuente: SON },
      { texto: `Es la más cercana de las tres sondas del mapa: ${UA1(nh)} UA del Sol el 14/11/2026.`, fuente: SON },
      { texto: `Se aleja del Sol unas ${coma(nh.datos.alejamiento.valor)} UA cada año.`, fuente: SON },
    ],
  },
};

Object.assign(FICHAS, LUNAS, OTROS, SONDAS);

// ---------- Formato ----------
// Coma decimal y espacio fino para los miles (a partir de 10 000), como en español
export function formatoNumero(n) {
  const [entero, decimales] = String(Math.abs(n)).split('.');
  const conMiles = entero.length > 4 ? entero.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : entero;
  return (n < 0 ? '−' : '') + conMiles + (decimales ? `,${decimales}` : '');
}
// Para las comparaciones: 3 cifras significativas (4 a partir de 100)
export function formatoVeces(x) {
  const cifras = x >= 100 ? 4 : 3;
  const r = Number(x.toPrecision(cifras));
  return formatoNumero(r >= 100 ? Math.round(r) : r);
}

// ---------- Comparación con la Tierra (calculada a partir de los datos) ----------
const T = FICHAS.tierra.datos;
export function comparadoConTierra(id) {
  const d = FICHAS[id]?.datos;
  // Solo lo que tenga datos (las lunas no traen gravedad; Ceres, Halley y las sondas, ni radio ni masa)
  if (!d || id === 'tierra' || !d.radio) return null;
  return {
    tamano: d.radio.valor / T.radio.valor,
    gravedad: d.gravedad ? d.gravedad.valor / (d.gravedad.tierra ?? T.gravedad.valor) : null,
    masa: d.masa ? (d.masa.valor * d.masa.factor) / (T.masa.valor * T.masa.factor) : null,
  };
}

// Fuentes que usa una ficha, sin repetir (primero la del propio astro)
export function fuentesDe(id) {
  const f = FICHAS[id];
  const todas = [...Object.values(f.datos), ...f.curiosidades].map((d) => d.fuente);
  return [...new Set(todas)].sort((a, b) => (a === 'nasa:index') - (b === 'nasa:index'));
}

// Ficha corta para el panel de la nave: nombre, tipo, distancia y tamaño
export function fichaCorta(id) {
  const f = FICHAS[id];
  if (!f) return null;
  const { distancia, distanciaPlaneta, distanciaKm, radio } = f.datos;
  let texto;
  if (distanciaPlaneta) texto = `${formatoNumero(distanciaPlaneta.valor)} km de ${FICHAS[ASTRO[id].sistema].nombre}`;
  else if (distanciaKm) texto = `${formatoNumero(distanciaKm.valor)} ${distanciaKm.unidad} del Sol`;
  else if (distancia.unidad === 'UA') texto = `${formatoNumero(redondea(distancia.valor * KM_UA / 1e6, 1))} mill. km del Sol`;
  else texto = `${formatoNumero(distancia.valor)} ${distancia.unidad} ${id === 'sol' || id === 'luna' ? 'de la Tierra' : 'del Sol'}`;
  return {
    nombre: f.nombre,
    tipo: f.tipo,
    distancia: texto,
    tamano: radio ? `${formatoNumero(radio.valor)} km de radio` : 'tamaño: sin dato en las fuentes',
    fuente: (radio || distanciaKm || distancia).fuente,
  };
}
