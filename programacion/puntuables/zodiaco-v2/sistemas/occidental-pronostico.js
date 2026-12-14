// ============================================================
// SISTEMA OCCIDENTAL: PRONÓSTICOS DE INTERNET Y RANKING
//   - pedirPronostico(signo, periodo): hoy, semana o mes (FreeHoroscopeAPI)
//   - calcularRanking(): notas de amor, dinero, salud y trabajo de los 12
//     signos, calculadas por la app a partir de las palabras del texto
// Todo se guarda en el navegador: mientras siga valiendo (el mismo día,
// la misma semana o el mismo mes), no se vuelve a pedir.
// ============================================================

const PERIODOS = ["hoy", "semana", "mes"];
const PERIODO_API = { hoy: "daily", semana: "weekly", mes: "monthly" };
const NOMBRE_PERIODO = { hoy: "de hoy", semana: "de la semana", mes: "del mes" };

// Para qué día, semana o mes vale cada pronóstico
function idPeriodo(periodo) {
  if (periodo === "hoy") return fechaHoy();
  if (periodo === "semana") return semanaISO();
  return mesActual();
}

// Si un pronóstico (signo y periodo) acaba de fallar, no se insiste en 5 minutos (salvo con "Reintentar")
const ultimoFallo = {};
const PAUSA_TRAS_FALLO = 5 * 60 * 1000;

// Devuelve { texto, etiqueta, fresco, error? }
//   fresco = true: es del periodo actual
//   fresco = false: no se pudo actualizar y es el último guardado (con el motivo en error)
async function pedirPronostico(indice, periodo, forzar) {
  const signo = SIGNOS_EN_INGLES[indice].toLowerCase();
  const clave = "pronostico-" + periodo + "-" + signo;
  const guardado = leerGuardado(clave);
  if (guardado && guardado.id === idPeriodo(periodo) && !forzar) return Object.assign({ fresco: true }, guardado);

  if (!forzar && Date.now() - (ultimoFallo[clave] || 0) < PAUSA_TRAS_FALLO) {
    const motivo = "falló hace un momento; se volverá a intentar en unos minutos";
    if (guardado) return Object.assign({ fresco: false, error: motivo }, guardado);
    throw new Error(motivo);
  }

  try {
    const datos = await pedirJSON(API_HOROSCOPO + "get-horoscope/" + PERIODO_API[periodo] + "?sign=" + signo, 12);
    if (!datos || !datos.data || !datos.data.horoscope) throw new Error("la respuesta no trae pronóstico");
    const entrada = { id: idPeriodo(periodo), etiqueta: datos.data.date, texto: datos.data.horoscope };
    guardarDato(clave, entrada);
    if (periodo === "hoy") anotarDiario(indice, entrada.texto);
    return Object.assign({ fresco: true }, entrada);
  } catch (error) {
    ultimoFallo[clave] = Date.now();
    if (guardado) return Object.assign({ fresco: false, error: error.message }, guardado);
    throw error;
  }
}

// "2026-11-06" -> "06/11/2026"; "2026-11" -> "noviembre de 2026"; otra cosa, tal cual
function etiquetaBonita(etiqueta) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(etiqueta)) return "del " + fechaCorta(etiqueta);
  if (/^\d{4}-\d{2}$/.test(etiqueta)) return "de " + NOMBRES_MES[Number(etiqueta.slice(5)) - 1] + " de " + etiqueta.slice(0, 4);
  return etiqueta ? "(" + etiqueta + ")" : "";
}

// ---------- Los diarios de la semana, para el ranking ----------
// El semanal de la API casi nunca responde, así que el ranking usa los
// pronósticos DIARIOS de los 12 signos, que se van guardando cada día.
function anotarDiario(indice, texto) {
  const diarios = leerGuardado("diarios") || {};
  const hoy = fechaHoy();
  diarios[hoy] = diarios[hoy] || {};
  diarios[hoy][indice] = texto;
  Object.keys(diarios).sort().slice(0, -8).forEach(function (dia) { delete diarios[dia]; });   // solo los 8 últimos días
  guardarDato("diarios", diarios);
}

// ---------- Puntuar un texto (en inglés) ----------
// Raíces de palabras: "relationship" también encuentra "relationships".
// Las listas se afinaron con los 12 pronósticos reales del 06/11/2026.
const TEMAS = {
  amor: ["love", "partner", "relationship", "romanc", "romantic", "heart", "dating", "crush", "spouse", "affection", "intima", "flirt", "couple", "marri", "soulmate",
    "friend", "family", "loved", "social", "connect", "emotion", "people", "together", "someone"],
  dinero: ["money", "financ", "income", "budget", "invest", "spend", "saving", "purchase", "salary", "wealth", "debt", "expens", "cash", "earn", "pay",
    "resource", "shopping", "gift", "deal", "value", "afford", "material"],
  salud: ["health", "energ", "body", "rest", "sleep", "exercis", "wellness", "well-being", "stress", "tired", "fitness", "diet", "relax", "self-care", "mental", "physical",
    "pace", "calm", "balance", "mind", "breath", "exhaust", "burn"],
  trabajo: ["work", "career", "job", "profession", "colleague", "project", "boss", "office", "business", "task", "productiv", "goal", "ambiti",
    "routine", "responsib", "disciplin", "plan", "accomplish", "achiev", "decision", "done", "deadline"],
};
const POSITIVAS = ["good", "great", "positive", "luck", "harmon", "success", "opportunit", "reward", "progress", "happ", "joy", "excit",
  "favorab", "favourab", "benefi", "smooth", "support", "growth", "boost", "thriv", "flourish", "confiden", "abundan", "wonderful", "bright", "fulfil",
  "satisf", "accomplish", "achiev", "calm", "peace", "clarity", "inspir", "creativ", "enjoy", "pleasant", "warm", "stabil", "secure", "headway", "fruitful", "ease", "glow"];
const NEGATIVAS = ["tension", "conflict", "careful", "caution", "challeng", "difficult", "problem", "obstacle", "delay", "frustrat", "argument",
  "misunderstand", "avoid", "risk", "setback", "worr", "anxi", "pressure", "demand", "overwhelm", "struggl", "strain", "drain",
  "mistake", "stress", "tired", "impatien", "restless", "confus", "doubt", "jealous", "lonel", "disappoint", "loss", "lose", "hurt", "tense", "upset", "exhaust", "rush", "hasty", "impuls", "chaos"];

function cuenta(palabras, raices) {
  return palabras.filter(function (p) { return raices.some(function (r) { return p.startsWith(r); }); }).length;
}

// Devuelve { amor: 6.5, dinero: 5, salud: 7.1, trabajo: 4.2 } (de 0 a 10)
function puntuarTexto(texto) {
  const frases = texto.toLowerCase().split(/[.!?]+/);
  const tonoTema = { amor: 0, dinero: 0, salud: 0, trabajo: 0 };
  const menciones = { amor: 0, dinero: 0, salud: 0, trabajo: 0 };
  let tonoGeneral = 0;
  frases.forEach(function (frase) {
    const palabras = frase.match(/[a-z'-]+/g) || [];
    const tono = cuenta(palabras, POSITIVAS) - cuenta(palabras, NEGATIVAS);
    tonoGeneral += tono;
    Object.keys(TEMAS).forEach(function (tema) {
      if (cuenta(palabras, TEMAS[tema]) > 0) { menciones[tema]++; tonoTema[tema] += tono; }
    });
  });
  const notas = {};
  Object.keys(TEMAS).forEach(function (tema) {
    // Si el texto habla del tema, manda el tono de esas frases; si no, solo el tono general (más suave)
    const puntos = menciones[tema] ? tonoTema[tema] + 0.2 * tonoGeneral : 0.35 * tonoGeneral;
    // Math.tanh hace una curva suave entre -1 y 1: la nota se acerca a 0 o a 10 sin chocar con el tope
    notas[tema] = 5 + 5 * Math.tanh(puntos / 4);
  });
  return notas;
}

// Media de varios textos (los diarios de la semana de un signo)
function notasDeTextos(textos) {
  if (!textos.length) return null;
  const suma = { amor: 0, dinero: 0, salud: 0, trabajo: 0 };
  textos.forEach(function (t) {
    const n = puntuarTexto(t);
    Object.keys(suma).forEach(function (tema) { suma[tema] += n[tema]; });
  });
  Object.keys(suma).forEach(function (tema) { suma[tema] = Math.round(suma[tema] / textos.length * 10) / 10; });
  return suma;
}

// Pide el diario de hoy de los 12 signos A LA VEZ (Promise.allSettled espera
// a todos, aunque alguno falle) y calcula las notas con los días de esta semana.
async function calcularRanking() {
  const respuestas = await Promise.allSettled(SIGNOS.map(function (_, i) { return pedirPronostico(i, "hoy"); }));
  const fallidos = respuestas.filter(function (r) { return r.status === "rejected"; }).length;

  const diarios = leerGuardado("diarios") || {};
  const semana = semanaISO();
  const dias = Object.keys(diarios).filter(function (dia) { return semanaISO(dia) === semana; });
  const filas = SIGNOS.map(function (s, i) {
    const textos = dias.map(function (dia) { return diarios[dia][i]; }).filter(Boolean);
    return { indice: i, nombre: s.nombre, notas: notasDeTextos(textos) };
  });
  if (filas.every(function (f) { return !f.notas; })) {
    throw new Error(respuestas.find(function (r) { return r.status === "rejected"; }).reason.message);
  }
  return { filas: filas, dias: dias.length, fallidos: fallidos };
}
