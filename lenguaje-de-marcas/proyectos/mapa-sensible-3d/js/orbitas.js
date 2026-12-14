// Posiciones de los planetas con el método de JPL «Approximate Positions of the Planets»
// (E. M. Standish). Tabla 1 (válida de 1800 a 2050): datos/fuentes/jpl-tabla1-1800-2050.txt.
// Funciones puras: no tocan la escena ni el DOM. Resultado en UA, eclíptica y equinoccio J2000.

const RAD = Math.PI / 180;
export const J2000 = 2451545.0; // día juliano de 2000-01-01 12:00 TDB

// Elementos de la tabla 1: [valor en J2000, cambio por siglo]
// a (UA), e, I (°), L longitud media (°), ϖ longitud del perihelio (°), Ω longitud del nodo ascendente (°)
// La «Tierra» es el baricentro Tierra-Luna (EM Bary), como en la tabla.
export const ELEMENTOS = {
  mercurio: { a: [0.38709927, 0.00000037], e: [0.20563593, 0.00001906], I: [7.00497902, -0.00594749], L: [252.25032350, 149472.67411175], w: [77.45779628, 0.16047689], O: [48.33076593, -0.12534081] },
  venus: { a: [0.72333566, 0.00000390], e: [0.00677672, -0.00004107], I: [3.39467605, -0.00078890], L: [181.97909950, 58517.81538729], w: [131.60246718, 0.00268329], O: [76.67984255, -0.27769418] },
  tierra: { a: [1.00000261, 0.00000562], e: [0.01671123, -0.00004392], I: [-0.00001531, -0.01294668], L: [100.46457166, 35999.37244981], w: [102.93768193, 0.32327364], O: [0.0, 0.0] },
  marte: { a: [1.52371034, 0.00001847], e: [0.09339410, 0.00007882], I: [1.84969142, -0.00813131], L: [-4.55343205, 19140.30268499], w: [-23.94362959, 0.44441088], O: [49.55953891, -0.29257343] },
  jupiter: { a: [5.20288700, -0.00011607], e: [0.04838624, -0.00013253], I: [1.30439695, -0.00183714], L: [34.39644051, 3034.74612775], w: [14.72847983, 0.21252668], O: [100.47390909, 0.20469106] },
  saturno: { a: [9.53667594, -0.00125060], e: [0.05386179, -0.00050991], I: [2.48599187, 0.00193609], L: [49.95424423, 1222.49362201], w: [92.59887831, -0.41897216], O: [113.66242448, -0.28867794] },
  urano: { a: [19.18916464, -0.00196176], e: [0.04725744, -0.00004397], I: [0.77263783, -0.00242939], L: [313.23810451, 428.48202785], w: [170.95427630, 0.40805281], O: [74.01692503, 0.04240589] },
  neptuno: { a: [30.06992276, 0.00026291], e: [0.00859048, 0.00005105], I: [1.77004347, 0.00035372], L: [-55.12002969, 218.45945325], w: [44.96476227, -0.32241464], O: [131.78422574, -0.00508664] },
};
export const PLANETAS = Object.keys(ELEMENTOS);

// Fecha de JavaScript (o texto ISO) → día juliano. La diferencia entre UTC y TDB (~69 s) no se nota aquí.
export function diaJuliano(fecha) {
  const ms = fecha instanceof Date ? fecha.getTime() : new Date(fecha).getTime();
  return ms / 86400000 + 2440587.5;
}

// Siglos julianos desde J2000 (la T de la página de JPL)
export const siglos = (jd) => (jd - J2000) / 36525;

// Ángulo en grados llevado a −180…180
export function normalizar180(g) {
  const r = ((g + 180) % 360 + 360) % 360;
  return r - 180;
}

// Paso 1: elementos para la fecha (valor + cambio × T)
export function elementosEn(nombre, T) {
  const el = ELEMENTOS[nombre];
  const r = {};
  for (const k of ['a', 'e', 'I', 'L', 'w', 'O']) r[k] = el[k][0] + el[k][1] * T;
  return r;
}

// Ecuación de Kepler M = E − e·sen E, con M y E en grados (método de Newton de la página de JPL).
// Con órbitas muy alargadas (Halley, e = 0,97) se empieza en E = 180°, que siempre converge.
export function resolverKepler(Mgrados, e) {
  const eGrados = e / RAD; // e* = e en grados
  let E = e > 0.8 ? 180 * Math.sign(Mgrados || 1) : Mgrados + eGrados * Math.sin(Mgrados * RAD);
  for (let i = 0; i < 60; i++) {
    const dM = Mgrados - (E - eGrados * Math.sin(E * RAD));
    const dE = dM / (1 - e * Math.cos(E * RAD));
    E += dE;
    if (Math.abs(dE) < 1e-6) break;
  }
  return E;
}

// De la posición en el plano de la órbita (x', y') a la eclíptica J2000
export function aEcliptica(xp, yp, { I, w, O }) {
  const om = (w - O) * RAD; // argumento del perihelio ω = ϖ − Ω
  const Or = O * RAD, Ir = I * RAD;
  const cw = Math.cos(om), sw = Math.sin(om), cO = Math.cos(Or), sO = Math.sin(Or), cI = Math.cos(Ir), sI = Math.sin(Ir);
  return {
    x: (cw * cO - sw * sO * cI) * xp + (-sw * cO - cw * sO * cI) * yp,
    y: (cw * sO + sw * cO * cI) * xp + (-sw * sO + cw * cO * cI) * yp,
    z: (sw * sI) * xp + (cw * sI) * yp,
  };
}

// Posición heliocéntrica {x, y, z} en UA de un planeta en un día juliano
export function posicionPlaneta(nombre, jd) {
  const el = elementosEn(nombre, siglos(jd));
  const M = normalizar180(el.L - el.w);         // anomalía media
  const E = resolverKepler(M, el.e) * RAD;      // anomalía excéntrica
  const xp = el.a * (Math.cos(E) - el.e);
  const yp = el.a * Math.sqrt(1 - el.e * el.e) * Math.sin(E);
  return aEcliptica(xp, yp, el);
}

// Puntos de la órbita completa (elipse) para dibujarla, en UA
export function puntosOrbita(nombre, jd, n = 256) {
  const el = elementosEn(nombre, siglos(jd));
  const b = el.a * Math.sqrt(1 - el.e * el.e);
  const puntos = [];
  for (let i = 0; i <= n; i++) {
    const E = (i / n) * Math.PI * 2;
    puntos.push(aEcliptica(el.a * (Math.cos(E) - el.e), b * Math.sin(E), el));
  }
  return puntos;
}

// ---------- Plutón, Ceres y Halley: elementos de JPL Horizons ----------
// Órbita de Kepler fija (sin perturbaciones) a partir de los elementos del 14/11/2026.
// M avanza n °/día desde la época. aEcliptica() pide la longitud del perihelio ϖ = ω + Ω.
const elementosKepler = (h) => ({ a: h.a, e: h.e, I: h.i, O: h.O, w: h.w + h.O });
export function posicionKepler(h, jd, epoca) {
  const M = normalizar180(h.M + h.n * (jd - epoca));
  const E = resolverKepler(M, h.e) * RAD;
  return aEcliptica(h.a * (Math.cos(E) - h.e), h.a * Math.sqrt(1 - h.e * h.e) * Math.sin(E), elementosKepler(h));
}
// Residuo de la ecuación de Kepler (en grados) para comprobar que converge
export function residuoKepler(h, jd, epoca) {
  const M = normalizar180(h.M + h.n * (jd - epoca));
  const E = resolverKepler(M, h.e);
  return Math.abs(M - (E - (h.e / RAD) * Math.sin(E * RAD)));
}
export function puntosKepler(h, n = 256) {
  const el = elementosKepler(h);
  const b = h.a * Math.sqrt(1 - h.e * h.e);
  const puntos = [];
  // Con E repartido por igual, los puntos se juntan cerca del perihelio (donde la curva se dobla más)
  for (let i = 0; i <= n; i++) {
    const E = (i / n) * Math.PI * 2;
    puntos.push(aEcliptica(h.a * (Math.cos(E) - h.e), b * Math.sin(E), el));
  }
  return puntos;
}

// ---------- Sondas: recta entre las dos posiciones de Horizons (aproximado) ----------
export function posicionSonda(v, jd) {
  const t = (jd - v.jd[0]) / (v.jd[1] - v.jd[0]);
  const [p, q] = v.p;
  return { x: p[0] + (q[0] - p[0]) * t, y: p[1] + (q[1] - p[1]) * t, z: p[2] + (q[2] - p[2]) * t };
}

// ---------- Luna (aproximada) ----------
// Órbita circular en el plano de la eclíptica con su longitud media
// (L = 218,3165° + 13,17639648°/día desde J2000, una vuelta cada 27,3217 días).
// No tiene en cuenta la excentricidad ni la inclinación (5°): error de varios grados.
export const LUNA = { distanciaKm: 384400, periodoDias: 27.321661 };
export function direccionLuna(jd) {
  const L = (218.3165 + (360 / LUNA.periodoDias) * (jd - J2000)) * RAD;
  return { x: Math.cos(L), y: Math.sin(L), z: 0 };
}

// ---------- Orientación de los ejes (IAU, grupo de trabajo WGCCRE) ----------
// Polo norte (α0, δ0 en °, ecuatoriales J2000) y meridiano principal W = W0 + W1·d (d = días desde J2000).
// Se ignoran los términos lentos y periódicos (menos de 1° en estas fechas). W1 negativo = giro retrógrado.
export const ROTACION = {
  sol: { a0: 286.13, d0: 63.87, W0: 84.176, W1: 14.1844 },
  mercurio: { a0: 281.0103, d0: 61.4155, W0: 329.5469, W1: 6.1385025 },
  venus: { a0: 272.76, d0: 67.16, W0: 160.20, W1: -1.4813688 },
  tierra: { a0: 0, d0: 90, W0: 190.147, W1: 360.9856235 },
  luna: { a0: 269.9949, d0: 66.5392, W0: 38.3213, W1: 13.17635815 },
  marte: { a0: 317.68143, d0: 52.8865, W0: 176.63, W1: 350.89198226 },
  jupiter: { a0: 268.056595, d0: 64.495303, W0: 284.95, W1: 870.536 },
  saturno: { a0: 40.589, d0: 83.537, W0: 38.90, W1: 810.7939024 },
  urano: { a0: 257.311, d0: -15.175, W0: 203.81, W1: -501.1600928 },
  neptuno: { a0: 299.36, d0: 43.46, W0: 249.978, W1: 541.1397757 },
  // Plutón: polo positivo de plutofact (gira en sentido directo alrededor de él) y periodo de 153,2928 h.
  // W0 no está en las fuentes: se pone 0 (no se nota, Plutón no lleva textura).
  pluton: { a0: 132.99, d0: -6.16, W0: 0, W1: 360 / (153.2928 / 24) },
};
const EPSILON = 23.43928 * RAD; // oblicuidad de la eclíptica en J2000

// Ecuatorial J2000 → eclíptica J2000
export function ecuatorialAEcliptica({ x, y, z }) {
  const c = Math.cos(EPSILON), s = Math.sin(EPSILON);
  return { x, y: c * y + s * z, z: -s * y + c * z };
}

// Ejes del astro en la eclíptica: polo (P) y dirección del meridiano 0 (M), vectores unitarios
export function orientacion(nombre, jd) {
  const r = ROTACION[nombre];
  const a = r.a0 * RAD, d = r.d0 * RAD;
  const P = { x: Math.cos(d) * Math.cos(a), y: Math.cos(d) * Math.sin(a), z: Math.sin(d) };
  const N = { x: -Math.sin(a), y: Math.cos(a), z: 0 }; // nodo: cruce del ecuador del astro con el ecuador terrestre
  const PxN = { x: P.y * N.z - P.z * N.y, y: P.z * N.x - P.x * N.z, z: P.x * N.y - P.y * N.x };
  const W = ((r.W0 + r.W1 * (jd - J2000)) % 360) * RAD;
  const M = {
    x: N.x * Math.cos(W) + PxN.x * Math.sin(W),
    y: N.y * Math.cos(W) + PxN.y * Math.sin(W),
    z: N.z * Math.cos(W) + PxN.z * Math.sin(W),
  };
  return { polo: ecuatorialAEcliptica(P), meridiano: ecuatorialAEcliptica(M) };
}
