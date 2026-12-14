// Vista de un sistema (un planeta y sus lunas). Funciones puras, sin escena.
// Dentro del sistema NADA está a escala: las distancias se comprimen y las lunas se agrandan para distinguirlas.
// Lo que sí sale de la NASA: el orden de las órbitas, su periodo y el sentido de giro.
import { ASTRO, SISTEMAS } from '../datos/astros.js';
import { ROTACION, J2000 } from './orbitas.js';

// Distancia al centro del planeta, en radios del planeta en la escena (x = semieje / radio real)
export const distanciaEnSistema = (x) => 1 + 1.5 * Math.pow(Math.max(x - 1, 0), 0.6);
// Radio de la luna, en radios del planeta en la escena (k = radio de la luna / radio del planeta)
export const radioEnSistema = (k) => Math.min(0.7, 0.15 + 0.8 * Math.pow(k, 0.6));

const FASE = 2.39996; // ángulo de oro: reparte las lunas al empezar (su fase real no está en las fuentes)

// Para cada luna: d y r (en radios del planeta), ángulo en su órbita (rad) para un día juliano
export function lunaEnSistema(id, jd) {
  const l = ASTRO[id], p = ASTRO[l.sistema];
  const i = SISTEMAS[l.sistema].indexOf(id);
  // Giran en el mismo sentido que gira su planeta, salvo las retrógradas («R» en la NASA)
  const sentido = Math.sign(ROTACION[l.sistema].W1) * (l.retro ? -1 : 1);
  return {
    d: distanciaEnSistema(l.aKm / p.radioKm),
    r: radioEnSistema(l.radioKm / p.radioKm),
    angulo: (i + 1) * FASE + sentido * 2 * Math.PI * ((jd - J2000) / l.periodo % 1),
  };
}

// Radio de la órbita más grande del sistema (para encuadrar la cámara), en radios del planeta
export function alcanceSistema(planeta) {
  return Math.max(...SISTEMAS[planeta].map((id) => distanciaEnSistema(ASTRO[id].aKm / ASTRO[planeta].radioKm)));
}
