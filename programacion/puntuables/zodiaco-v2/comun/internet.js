// ============================================================
// DATOS DE INTERNET Y MEMORIA DEL NAVEGADOR
//   - pedirJSON(url): fetch con tiempo límite y errores en español
//   - leerGuardado / guardarDato: localStorage con JSON y try/catch
//   - traducir(texto): inglés -> español con MyMemory, guardando cada
//     traducción para no gastar la cuota dos veces
//   - fechaHoy, semanaISO, mesActual: para saber si lo guardado sigue valiendo
// ============================================================

const PREFIJO_GUARDADO = "zodiaco-v2-";

// localStorage solo guarda texto: JSON.stringify convierte un objeto en texto
// y JSON.parse lo vuelve a convertir en objeto.
function leerGuardado(clave) {
  try {
    const texto = localStorage.getItem(PREFIJO_GUARDADO + clave);
    return texto ? JSON.parse(texto) : null;
  } catch (error) { return null; }           // ventana privada, permisos...: como si no hubiera nada
}

function guardarDato(clave, valor) {
  try {
    localStorage.setItem(PREFIJO_GUARDADO + clave, JSON.stringify(valor));
    return true;
  } catch (error) { return false; }          // sin espacio o sin permiso: la app sigue
}

// fetch() pide algo a internet y devuelve una PROMESA: un "te lo doy cuando llegue".
// Con async/await se escribe como si fuera paso a paso:
//   const datos = await pedirJSON(url);   // espera aquí sin congelar la página
// AbortController corta la petición si tarda más de "segundos".
async function pedirJSON(url, segundos) {
  const control = new AbortController();
  const reloj = setTimeout(function () { control.abort(); }, (segundos || 12) * 1000);
  try {
    const respuesta = await fetch(url, { signal: control.signal });
    if (!respuesta.ok) {
      const fallo = new Error("el servicio respondió con un error " + respuesta.status);
      fallo.estado = respuesta.status;           // el número (404, 429, 504...) por si hay que distinguirlo
      throw fallo;
    }
    return await respuesta.json();
  } catch (error) {
    if (error.name === "AbortError") throw new Error("el servicio tardó demasiado en responder");
    if (error instanceof TypeError) throw new Error("no hay conexión con el servicio");
    throw error;
  } finally {
    clearTimeout(reloj);                       // "finally" se ejecuta siempre, haya error o no
  }
}

// ---------- Fechas para saber si lo guardado sigue valiendo ----------
function dosCifras(n) { return String(n).padStart(2, "0"); }

function fechaHoy() {
  const d = new Date();
  return d.getFullYear() + "-" + dosCifras(d.getMonth() + 1) + "-" + dosCifras(d.getDate());
}
function mesActual() { return fechaHoy().slice(0, 7); }

// Semana ISO ("2026-S45"): empiezan en lunes y la semana 1 es la del primer jueves del año
function semanaISO(texto) {
  const partes = (texto || fechaHoy()).split("-").map(Number);
  const dia = new Date(Date.UTC(partes[0], partes[1] - 1, partes[2]));
  dia.setUTCDate(dia.getUTCDate() - ((dia.getUTCDay() + 6) % 7) + 3);    // el jueves de esa semana
  const anio = dia.getUTCFullYear();
  const cuatroEnero = new Date(Date.UTC(anio, 0, 4));                     // siempre está en la semana 1
  const semana = 1 + Math.round(((dia - cuatroEnero) / 86400000 - 3 + ((cuatroEnero.getUTCDay() + 6) % 7)) / 7);
  return anio + "-S" + dosCifras(semana);
}

// ---------- Traducción con MyMemory ----------
// Límite del servicio: 500 caracteres por petición y unos 5000 al día.
// Por eso se trocea por frases y cada trozo traducido se guarda.
const MAXIMO_TROZO = 450;
const MAXIMO_TRADUCCIONES = 400;
const traducciones = leerGuardado("traducciones") || {};
const AGOTADA = "el traductor ha agotado su cuota gratuita de hoy";
const PAUSA_CUOTA = 60 * 60 * 1000;          // si se agota, no se vuelve a preguntar en una hora

function trocear(texto) {
  const frases = texto.match(/[^.!?]+[.!?]*\s*/g) || [texto];
  const trozos = [];
  let actual = "";
  frases.forEach(function (frase) {
    if (actual && (actual + frase).length > MAXIMO_TROZO) { trozos.push(actual.trim()); actual = ""; }
    actual += frase;
  });
  if (actual.trim()) trozos.push(actual.trim());
  return trozos;
}

// MyMemory a veces devuelve símbolos como &#39; en vez de '. DOMParser los convierte en texto normal.
function textoSinEntidades(html) {
  return new DOMParser().parseFromString(html, "text/html").documentElement.textContent;
}

async function traducirTrozo(trozo) {
  if (traducciones[trozo]) return traducciones[trozo];        // ya traducido: no se gasta cuota
  if (Date.now() < (leerGuardado("traductor-pausa") || 0)) throw new Error(AGOTADA);

  const url = "https://api.mymemory.translated.net/get?langpair=en%7Ces&q=" + encodeURIComponent(trozo);
  let datos;
  try {
    datos = await pedirJSON(url, 15);
  } catch (error) {
    if (error.estado === 429) { guardarDato("traductor-pausa", Date.now() + PAUSA_CUOTA); throw new Error(AGOTADA); }
    throw error;
  }
  const texto = datos && datos.responseData && datos.responseData.translatedText;
  const sinCuota = Number(datos.responseStatus) === 429 || datos.quotaFinished || /MYMEMORY WARNING/i.test(texto || "");
  if (sinCuota) { guardarDato("traductor-pausa", Date.now() + PAUSA_CUOTA); throw new Error(AGOTADA); }
  if (Number(datos.responseStatus) !== 200 || !texto) throw new Error("el traductor no ha devuelto la traducción");
  traducciones[trozo] = textoSinEntidades(texto);
  // Si hay demasiadas, se olvidan las más antiguas (un objeto recuerda el orden en que se añadió cada clave)
  const claves = Object.keys(traducciones);
  claves.slice(0, Math.max(0, claves.length - MAXIMO_TRADUCCIONES)).forEach(function (c) { delete traducciones[c]; });
  guardarDato("traducciones", traducciones);
  return traducciones[trozo];
}

async function traducir(texto) {
  // Primero, las traducciones ya hechas del archivo traducciones-locales.js: no gastan cuota
  if (TRADUCCIONES_LOCALES[texto]) return TRADUCCIONES_LOCALES[texto];
  const partes = [];
  for (const trozo of trocear(texto)) {
    partes.push(await traducirTrozo(trozo));    // uno detrás de otro, para no saturar el servicio
  }
  return partes.join(" ");
}

function traduccionesGuardadas() { return Object.keys(traducciones).length; }
