// ============================================================
// EL CIELO REAL (FreeHoroscopeAPI, posiciones de los planetas)
//   - pedirCielo(instante, zodiaco): dónde estaba cada cuerpo
//   - retrogradosDeHoy(): qué planetas parecen ir hacia atrás hoy
//   - ZONAS e instanteEnZona(): convertir "10:30 en Madrid" en un instante exacto
// Lo usarán el occidental, el astronómico y el sideral.
// ============================================================

const API_HOROSCOPO = "https://freehoroscopeapi.com/api/v1/";

const CUERPOS = {
  sun: "Sol", moon: "Luna", mercury: "Mercurio", venus: "Venus", mars: "Marte",
  jupiter: "Júpiter", saturn: "Saturno", uranus: "Urano", neptune: "Neptuno", pluto: "Plutón",
};
const SIGNOS_EN_INGLES = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
const SIGNOS_EN_ESPANOL = ["Aries", "Tauro", "Géminis", "Cáncer", "Leo", "Virgo",
  "Libra", "Escorpio", "Sagitario", "Capricornio", "Acuario", "Piscis"];

function signoEnEspanol(ingles) {
  const i = SIGNOS_EN_INGLES.indexOf(ingles);
  return i < 0 ? ingles : SIGNOS_EN_ESPANOL[i];
}

// La API pide la fecha como "1990-03-25T08:30:00Z" (sin milésimas)
function textoInstante(instante) { return instante.toISOString().slice(0, 19) + "Z"; }

// Las posiciones de un instante no cambian nunca: se guardan para siempre
async function pedirCielo(instante, zodiaco) {
  const clave = "cielo-" + zodiaco + "-" + textoInstante(instante);
  const guardado = leerGuardado(clave);
  if (guardado) return guardado;
  const datos = await pedirJSON(API_HOROSCOPO + "planetary-positions?zodiac=" + zodiaco +
    "&datetime=" + encodeURIComponent(textoInstante(instante)), 20);
  if (!datos || !datos.bodies) throw new Error("la respuesta no trae planetas");
  guardarDato(clave, datos.bodies);
  return datos.bodies;
}

// Retrógrados de hoy: se pregunta una vez al día.
// Los nodos lunares (rahu y ketu) se quitan: casi siempre salen retrógrados.
async function retrogradosDeHoy() {
  const guardado = leerGuardado("retrogrados");
  if (guardado && guardado.dia === fechaHoy()) return guardado.lista;
  const datos = await pedirJSON(API_HOROSCOPO + "planetary-positions?zodiac=tropical", 20);
  const lista = Object.keys(datos.bodies).filter(function (clave) {
    const cuerpo = datos.bodies[clave];
    return (cuerpo.type === "planet" || cuerpo.type === "dwarf_planet") && cuerpo.retrograde;
  }).map(function (clave) { return CUERPOS[clave] || clave; });
  guardarDato("retrogrados", { dia: fechaHoy(), lista: lista });
  return lista;
}

// ---------- Zonas horarias ----------
// "10:30 en Madrid" no es siempre la misma hora UTC: depende del horario de verano
// de aquel año. El navegador lleva una tabla histórica de cada zona (Intl).
const ZONAS = [
  { id: "Europe/Madrid", nombre: "España (península y Baleares)" },
  { id: "Atlantic/Canary", nombre: "Canarias" },
  { id: "Africa/Casablanca", nombre: "Marruecos" },
  { id: "Europe/Lisbon", nombre: "Portugal" },
  { id: "Europe/London", nombre: "Reino Unido" },
  { id: "Europe/Paris", nombre: "Francia" },
  { id: "Europe/Bucharest", nombre: "Rumanía" },
  { id: "America/Mexico_City", nombre: "México (centro)" },
  { id: "America/Bogota", nombre: "Colombia" },
  { id: "America/Lima", nombre: "Perú" },
  { id: "America/Guayaquil", nombre: "Ecuador" },
  { id: "America/Caracas", nombre: "Venezuela" },
  { id: "America/Santiago", nombre: "Chile" },
  { id: "America/Argentina/Buenos_Aires", nombre: "Argentina" },
  { id: "UTC", nombre: "UTC (hora universal)" },
];

// Minutos que una zona va por delante de UTC en un instante (Madrid en verano: 120)
function desfaseMinutos(zona, instante) {
  const partes = new Intl.DateTimeFormat("en-US", { timeZone: zona, timeZoneName: "longOffset" }).formatToParts(instante);
  const texto = partes.find(function (p) { return p.type === "timeZoneName"; }).value;   // "GMT+02:00" o "GMT"
  const m = texto.match(/GMT([+-])(\d{2}):?(\d{2})?/);
  if (!m) return 0;
  return (m[1] === "-" ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] || 0));
}

// "1990-03-25", 10, 30, "Europe/Madrid" -> el instante exacto (objeto Date)
function instanteEnZona(fecha, hora, minutos, zona) {
  const p = fecha.split("-").map(Number);
  const comoSiFueraUTC = Date.UTC(p[0], p[1] - 1, p[2], hora, minutos);
  let instante = comoSiFueraUTC - desfaseMinutos(zona, new Date(comoSiFueraUTC)) * 60000;
  // Segunda vuelta por si justo ese día cambiaba la hora
  instante = comoSiFueraUTC - desfaseMinutos(zona, new Date(instante)) * 60000;
  return new Date(instante);
}

function textoDesfase(minutos) {
  const signo = minutos < 0 ? "−" : "+";
  const a = Math.abs(minutos);
  return "UTC" + signo + dosCifras(Math.floor(a / 60)) + ":" + dosCifras(a % 60);
}
