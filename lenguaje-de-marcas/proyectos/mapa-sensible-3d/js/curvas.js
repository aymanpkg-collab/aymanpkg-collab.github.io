// Curva de los vuelos de cámara y del cambio de escala (t de 0 a 1), la del A2:
// arranque y frenada marcados, como un telescopio motorizado.
export const precisa = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
