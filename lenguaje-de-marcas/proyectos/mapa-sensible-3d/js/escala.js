// Las dos escalas del mapa. s = 0 es la comprimida y s = 1 la real; entre medias, la transición.
import { ASTROS, KM_POR_UA } from '../datos/astros.js';
import { LUNA } from './orbitas.js';

// Unidades de escena por UA. En las dos escalas la Tierra queda a la misma distancia del Sol.
export const U_POR_UA = 14;

// Comprimida: distancia = 14 · UA^0,6 (Mercurio a ~7 u, Neptuno a ~108 u)
export const EXPONENTE_DISTANCIA = 0.6; // también lo usa el shader del cinturón
export const distanciaComprimida = (ua) => U_POR_UA * Math.pow(ua, EXPONENTE_DISTANCIA);
export const distanciaReal = (ua) => U_POR_UA * ua;

// Comprimida: radio = 0,8 · (radio / radio de la Tierra)^0,45; el Sol y la Luna, fijos para que todo quepa
const RADIO_TIERRA_KM = 6371;
const RADIO_FIJO = { sol: 3.2, luna: 0.25 };
const radioKm = Object.fromEntries(ASTROS.map((a) => [a.id, a.radioKm]));
// Sin radio en las fuentes (Ceres, Halley) o diminutos (sondas): tamaño simbólico [comprimida, real]
const SIMBOLICO = { ceres: [0.22, 0.00006], halley: [0.13, 0.00004], sonda: [0.2, 0.00004] };
const simbolico = (id) => SIMBOLICO[id] ?? (ASTROS.find((a) => a.id === id)?.clase === 'sonda' ? SIMBOLICO.sonda : null);
export const tamanoSimbolico = (id) => !radioKm[id];
export function radioComprimido(id) {
  if (!radioKm[id]) return simbolico(id)[0];
  return RADIO_FIJO[id] ?? 0.8 * Math.pow(radioKm[id] / RADIO_TIERRA_KM, 0.45);
}
export const radioReal = (id) => (radioKm[id] ? (radioKm[id] / KM_POR_UA) * U_POR_UA : simbolico(id)[1]);

// Distancia Tierra-Luna en cada escala
export const LUNA_COMPRIMIDA = 1.4;
export const LUNA_REAL = (LUNA.distanciaKm / KM_POR_UA) * U_POR_UA;

const mezcla = (a, b, s) => a + (b - a) * s;
// Para tamaños que cambian cientos de veces: mezcla geométrica, que se ve más suave
const mezclaGeometrica = (a, b, s) => a * Math.pow(b / a, s);

export const distanciaEn = (ua, s) => mezcla(distanciaComprimida(ua), distanciaReal(ua), s);
export const radioEn = (id, s) => mezclaGeometrica(radioComprimido(id), radioReal(id), s);
export const distanciaLunaEn = (s) => mezclaGeometrica(LUNA_COMPRIMIDA, LUNA_REAL, s);

// Vista general de cada escala (posición de la cámara; mira al Sol)
export const VISTAS = {
  comprimida: { pos: [0, 95, 175], maxDistancia: 450 },
  real: { pos: [0, 370, 680], maxDistancia: 2500 },
};
