// Modo «Visual»: cada astro avanza por su órbita real, pero con su propio reloj, a un ritmo pensado para verse.
// Periodo visual (s): T = 15 · (P / P_Mercurio)^0,4 para lo que gira alrededor del Sol,
// T = 6 · (P / P_Ío)^0,4 para las lunas (y la Luna). Los de dentro siguen yendo más deprisa, pero no tanto.
import { ELEMENTOS, LUNA } from './orbitas.js';
import { ELEMENTOS_HORIZONS } from '../datos/horizons.js';
import { ASTRO } from '../datos/astros.js';

export const EXPONENTE = 0.4;
export const BASE_SOL = 15; // s, Mercurio
export const BASE_LUNAS = 6; // s, Ío

// Periodo real en días (null si no tiene: el Sol y las sondas)
export function periodoReal(id) {
  if (ELEMENTOS[id]) return 360 * 36525 / ELEMENTOS[id].L[1]; // de la longitud media de la tabla 1
  if (ELEMENTOS_HORIZONS[id]) return 360 / ELEMENTOS_HORIZONS[id].n;
  if (id === 'luna') return LUNA.periodoDias;
  return ASTRO[id]?.periodo ?? null;
}
export const P_MERCURIO = periodoReal('mercurio'); // ≈ 87,97 días
const P_IO = periodoReal('io');                    // ≈ 1,769 días

const esLuna = (id) => id === 'luna' || !!ASTRO[id]?.sistema;

// Periodo visual en segundos
export function periodoVisual(id) {
  const P = periodoReal(id);
  if (!P) return null;
  return esLuna(id)
    ? BASE_LUNAS * Math.pow(P / P_IO, EXPONENTE)
    : BASE_SOL * Math.pow(P / P_MERCURIO, EXPONENTE);
}

// Desplazamiento en días respecto a la fecha real tras t segundos de modo Visual,
// llevado a (−P/2, P/2]: así, al volver a la posición real, cada astro va por el camino más corto de su órbita.
export function desfaseVisual(id, t) {
  const P = periodoReal(id);
  if (!P) return 0;
  const x = t / periodoVisual(id);   // vueltas visuales
  return (x - Math.round(x)) * P;
}
