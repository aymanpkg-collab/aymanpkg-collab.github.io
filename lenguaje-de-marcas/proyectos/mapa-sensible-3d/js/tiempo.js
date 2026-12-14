// Fecha que se está viendo y velocidad del tiempo (días simulados por segundo real).
// «ahora»: la hora del ordenador, a velocidad real (1 s por segundo).
// «visual»: la fecha se queda en el punto de partida; los astros se mueven cada uno a su ritmo (visual.js).
const MS_DIA = 86400000;
// un mes medio = 365,25 / 12 días; un año juliano = 365,25 días
export const VELOCIDADES = { visual: 0, ahora: 1 / 86400, dia: 1, mes: 30.4375, anio: 365.25, pausa: 0 };

// La tabla 1 de JPL vale de 1800 a 2050 (ambos incluidos)
export const RANGO_TABLA = [Date.UTC(1800, 0, 1), Date.UTC(2051, 0, 1)];
export const fueraDeRango = (ms) => ms < RANGO_TABLA[0] || ms > RANGO_TABLA[1];

export const diaJulianoDeMs = (ms) => ms / MS_DIA + 2440587.5;

// 14/11/2026 (hora local del navegador)
export function fechaEspanola(ms) {
  return new Date(ms).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
}
// 22:41
export function horaEspanola(ms) {
  return new Date(ms).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
}

export function crearReloj(inicial = 'ahora') {
  let ms = Date.now();
  let velocidad = inicial in VELOCIDADES ? inicial : 'ahora';
  return {
    get ms() { return ms; },
    get jd() { return diaJulianoDeMs(ms); },
    get velocidad() { return velocidad; },
    get diasPorSegundo() { return VELOCIDADES[velocidad]; },
    poner(v) {
      if (!(v in VELOCIDADES)) return;
      velocidad = v;
      if (v === 'ahora') ms = Date.now();
    },
    ahora() { ms = Date.now(); velocidad = 'ahora'; },
    ponerFecha(m) { if (Number.isFinite(m)) { ms = m; velocidad = 'pausa'; } },
    // En «ahora» se copia el reloj del ordenador (no se acumula error)
    avanzar(dt) { if (velocidad === 'ahora') ms = Date.now(); else ms += VELOCIDADES[velocidad] * dt * MS_DIA; },
  };
}
