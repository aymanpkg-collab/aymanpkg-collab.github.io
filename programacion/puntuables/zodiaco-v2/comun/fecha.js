// ============================================================
// FECHA DE NACIMIENTO COMPARTIDA ENTRE PÁGINAS
// La fecha viaja de una página a otra en el enlace:
//   sistemas/maya/index.html?fecha=1990-03-25
// y además se recuerda en localStorage para la próxima visita.
// ============================================================

const CLAVE_FECHA = "zodiaco-v2-fecha";

const NOMBRES_MES = ["enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

// ¿Es un texto con forma "AAAA-MM-DD" y una fecha que existe de verdad?
// (rechaza, por ejemplo, "1990-04-31", porque abril tiene 30 días)
function esFechaValida(texto) {
  if (typeof texto !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;

  const partes = texto.split("-");
  const anio = Number(partes[0]);
  const mes = Number(partes[1]);
  const dia = Number(partes[2]);

  // Si el día no existe, Date lo "corrige" (31 de abril -> 1 de mayo).
  // Comprobando que el mes y el día no han cambiado, detectamos fechas falsas.
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  return anio >= 1900 && anio <= 2100 &&
    fecha.getUTCMonth() === mes - 1 &&
    fecha.getUTCDate() === dia;
}

// Busca la fecha: primero en el enlace (?fecha=), luego en localStorage.
// Si no hay ninguna válida, devuelve "".
function leerFecha() {
  const delEnlace = new URLSearchParams(location.search).get("fecha");
  if (esFechaValida(delEnlace)) return delEnlace;

  // localStorage puede fallar (ventana privada, permisos...): por eso try/catch
  try {
    const guardada = localStorage.getItem(CLAVE_FECHA);
    if (esFechaValida(guardada)) return guardada;
  } catch (error) { /* sin memoria: no pasa nada */ }

  return "";
}

function guardarFecha(texto) {
  try {
    localStorage.setItem(CLAVE_FECHA, texto);
  } catch (error) { /* sin memoria: la app sigue funcionando */ }
}

// enlaceConFecha("sistemas/maya/index.html", "1990-03-25")
//   -> "sistemas/maya/index.html?fecha=1990-03-25"
function enlaceConFecha(ruta, fecha) {
  return esFechaValida(fecha) ? ruta + "?fecha=" + fecha : ruta;
}

// Ángulo de una fecha en la escala del calendario del astrolabio.
// El 21 de marzo (equinoccio, inicio de Aries) es 0°; cada día avanza
// 360 / 365,25 ≈ 0,986°. Se usa un año sin bisiesto (2001) para contar.
function anguloDelAnio(mes, dia) {
  const equinoccio = Date.UTC(2001, 2, 21);
  let fecha = Date.UTC(2001, mes - 1, dia);
  if (fecha < equinoccio) fecha = Date.UTC(2002, mes - 1, dia);   // enero-marzo: cuenta como del año siguiente
  const dias = (fecha - equinoccio) / 86400000;
  return dias / 365.25 * 360;
}

// "1990-03-25" -> "25 de marzo de 1990"
function fechaLarga(texto) {
  const partes = texto.split("-");
  return Number(partes[2]) + " de " + NOMBRES_MES[Number(partes[1]) - 1] + " de " + partes[0];
}

// "1990-03-25" -> "25/03/1990" (el formato de España: día, mes y año)
function fechaCorta(texto) {
  const partes = texto.split("-");
  return partes[2] + "/" + partes[1] + "/" + partes[0];
}

// Días que tiene un mes. Truco: el "día 0" del mes siguiente es el último de este.
function diasDelMes(mes, anio) {
  return new Date(Date.UTC(anio, mes, 0)).getUTCDate();
}

// Explica con palabras por qué una fecha no vale ("" si vale)
function explicarErrorFecha(dia, mes, anio) {
  if (!dia || !mes || !anio) return "Escribe el día, elige el mes y escribe el año.";
  if (anio < 1900 || anio > 2100) return "El año tiene que estar entre 1900 y 2100.";
  if (dia < 1) return "El día empieza en 1.";
  const maximo = diasDelMes(mes, anio);
  if (dia > maximo) {
    if (mes === 2 && dia === 29) return anio + " no es bisiesto: febrero tiene 28 días.";
    const nombre = NOMBRES_MES[mes - 1];
    return nombre.charAt(0).toUpperCase() + nombre.slice(1) + " solo tiene " + maximo + " días.";
  }
  return "";
}
