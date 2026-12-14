// ============================================================
// LOS 8 SISTEMAS ZODIACALES DE LA APLICACIÓN
// Para añadir un sistema nuevo: un objeto más aquí y un archivo
// sistemas/<clave>.js con su lámina.
// ============================================================

// Qué tipo de conocimiento es cada sistema (se muestra como etiqueta)
const TIPOS_SISTEMA = {
  tradicion: "Tradición histórica",
  ciencia: "Astronomía real",
  moderno: "Invento moderno",
};

const SISTEMAS = [
  {
    clave: "occidental",
    nombre: "Occidental",
    simbolo: "♈︎",
    tipo: "tradicion",
    resumen: "Los 12 signos que conoces, repartidos en tramos de 30° desde el equinoccio de primavera. Nació en Babilonia y tomó su forma actual en la Grecia antigua.",
    necesita: "Día y mes (hora y lugar, opcionales)",
    calcula: "Tu signo solar, su elemento, su planeta y mucho más",
    pronostico: "Horóscopo diario, semanal y mensual (de internet)",
    extra: "Signo lunar, fase de la Luna y planetas retrógrados",
  },
  {
    clave: "astronomico",
    nombre: "Astronómico",
    simbolo: "⛎︎",
    tipo: "ciencia",
    resumen: "Las 13 constelaciones por las que pasa de verdad el Sol, con sus fechas reales de hoy. Incluye Ofiuco y tramos de tamaños muy distintos.",
    necesita: "Día y mes",
    calcula: "La constelación real en la que estaba el Sol",
    pronostico: "El cielo real de esta semana (de internet)",
    extra: "Regla de la eclíptica con tramos desiguales",
  },
  {
    clave: "sideral",
    nombre: "Sideral",
    simbolo: "ज्यो",
    tipo: "tradicion",
    resumen: "La astrología de la India (Jyotish). Usa los mismos 12 signos, colocados según las estrellas fijas: por eso sus fechas van unos 24 días por detrás.",
    necesita: "Fecha (hora y lugar, opcionales)",
    calcula: "Tu signo sideral (rashi) y, con la hora, tu nakshatra",
    pronostico: "Panchang del día (de internet) y Tara Bala",
    extra: "Carta cuadrada en rombos, como se dibuja en el norte de la India",
  },
  {
    clave: "chino",
    nombre: "Chino",
    simbolo: "馬",
    tipo: "tradicion",
    resumen: "Doce animales que se turnan cada año, combinados con cinco elementos: un ciclo completo de 60 años. 2026 es el año del Caballo de Fuego.",
    necesita: "Fecha completa",
    calcula: "Tu animal, tu elemento y tu yin o yang",
    pronostico: "Almanaque del día: el animal del día y sus choques",
    extra: "La fecha exacta del año nuevo chino de tu año",
  },
  {
    clave: "maya",
    nombre: "Maya",
    simbolo: "▬•",
    tipo: "tradicion",
    resumen: "El Tzolk'in, un calendario sagrado de 260 días que combina 20 signos de día (nawales) con 13 números. Los guías espirituales mayas de Guatemala lo siguen usando.",
    necesita: "Fecha completa",
    calcula: "Tu kin: un número del 1 al 13 y tu nawal",
    pronostico: "Energía del día y trecena actual",
    extra: "Dos ruedas dentadas de 13 y 20, y tu fecha en Cuenta Larga",
  },
  {
    clave: "azteca",
    nombre: "Azteca",
    simbolo: "☀︎",
    tipo: "tradicion",
    resumen: "El Tonalpohualli, la cuenta de 260 días de los mexicas: 20 signos de día, 13 números y una deidad protectora para cada signo.",
    necesita: "Fecha completa",
    calcula: "Tu signo de día, tu número y tu deidad",
    pronostico: "Augurio del día y trecena actual",
    extra: "Tu Señor de la Noche, uno de los 9 que se turnan cada día",
  },
  {
    clave: "celta",
    nombre: "Celta",
    simbolo: "ᚁ",
    tipo: "moderno",
    resumen: "Un árbol para cada periodo del año, con su letra del alfabeto ogham. Se presenta como druida, pero se inventó en el siglo XX.",
    necesita: "Día y mes",
    calcula: "Tu árbol y su letra ogham",
    pronostico: "Rueda del año y vara ogham del día",
    extra: "Tu nombre escrito en ogham",
  },
  {
    clave: "egipcio",
    nombre: "Egipcio",
    simbolo: "𓂀",
    tipo: "moderno",
    resumen: "Doce dioses repartidos por el año. Es una creación moderna; lo que sí usaban los egipcios eran los 36 decanos, grupos de estrellas que marcaban las horas de la noche.",
    necesita: "Día y mes",
    calcula: "Tu dios y tu decano",
    pronostico: "Los decanos de esta semana",
    extra: "Tu nombre dentro de un cartucho",
  },
];

// Dirección de cada sistema dentro de la web de una sola página:
//   index.html#maya/signo  -> sistema maya, sección "Tu signo"
function rutaSistema(sistema, seccion) {
  return "#" + sistema.clave + "/" + (seccion || "signo");
}

// ------------------------------------------------------------
// LAS LÁMINAS: el contenido de cada sistema.
// Cada archivo sistemas/<clave>.js añade aquí la suya:
//   LAMINAS.maya = {
//     resultado: function (fecha) { return { titulo: "13 Ajaw", linea: "..." }; },
//     secciones: { signo: { pintar: function (ctx) {...}, montar: function (zona, ctx) {...} }, ... },
//   };
// La app da por hecho que cada lámina tiene sus 7 secciones.
// ------------------------------------------------------------
const LAMINAS = {};
