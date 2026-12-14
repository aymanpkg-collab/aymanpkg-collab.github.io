// ============================================================
// SISTEMA CELTA DE LOS ÁRBOLES: INVENTO MODERNO
// Sale de «La diosa blanca» de Robert Graves (1948): 13 meses de
// 28 días y un día suelto. Lo real es el ogham, un alfabeto irlandés
// de los siglos IV a VI, que aquí se dibuja en SVG.
// ============================================================

const ARBOLES = [
  { nombre: "Abedul", celta: "Beith", letra: "B", inicio: [12, 24], fin: [1, 20], planeta: "Sol", piedra: "Cristal de roca", rasgo: "El comienzo. Ambición y ganas de empezar de cero." },
  { nombre: "Serbal", celta: "Luis", letra: "L", inicio: [1, 21], fin: [2, 17], planeta: "Urano", piedra: "Amatista", rasgo: "La protección. Ideas propias y un punto rebelde." },
  { nombre: "Fresno", celta: "Nion", letra: "N", inicio: [2, 18], fin: [3, 17], planeta: "Neptuno", piedra: "Coral", rasgo: "El vínculo entre mundos. Soñador y artístico." },
  { nombre: "Aliso", celta: "Fearn", letra: "F", inicio: [3, 18], fin: [4, 14], planeta: "Marte", piedra: "Rubí", rasgo: "El escudo. Valiente y con confianza en sí mismo." },
  { nombre: "Sauce", celta: "Saille", letra: "S", inicio: [4, 15], fin: [5, 12], planeta: "Luna", piedra: "Piedra luna", rasgo: "La intuición. Paciente y con buena memoria." },
  { nombre: "Espino", celta: "Huath", letra: "H", inicio: [5, 13], fin: [6, 9], planeta: "Vulcano", piedra: "Topacio", rasgo: "La prueba. Tranquilo por fuera y creativo por dentro." },
  { nombre: "Roble", celta: "Duir", letra: "D", inicio: [6, 10], fin: [7, 7], planeta: "Júpiter", piedra: "Diamante", rasgo: "La fuerza. Protector y con sentido de la justicia." },
  { nombre: "Acebo", celta: "Tinne", letra: "T", inicio: [7, 8], fin: [8, 4], planeta: "Tierra", piedra: "Cornalina", rasgo: "El guerrero. Noble y competitivo." },
  { nombre: "Avellano", celta: "Coll", letra: "C", inicio: [8, 5], fin: [9, 1], planeta: "Mercurio", piedra: "Zafiro", rasgo: "La sabiduría. Analítico y buen comunicador." },
  { nombre: "Vid", celta: "Muin", letra: "M", inicio: [9, 2], fin: [9, 29], planeta: "Venus", piedra: "Esmeralda", rasgo: "La cosecha. Refinada, a veces indecisa." },
  { nombre: "Hiedra", celta: "Gort", letra: "G", inicio: [9, 30], fin: [10, 27], planeta: "Perséfone", piedra: "Ópalo", rasgo: "La persistencia. Fiel, y se agarra a lo que quiere." },
  { nombre: "Caña", celta: "Ngetal", letra: "NG", inicio: [10, 28], fin: [11, 24], planeta: "Plutón", piedra: "Jaspe", rasgo: "El secreto. Le encanta llegar al fondo de las cosas." },
  { nombre: "Saúco", celta: "Ruis", letra: "R", inicio: [11, 25], fin: [12, 22], planeta: "Saturno", piedra: "Azabache", rasgo: "El final que renueva. Libre y sin miedo a cambiar." },
  { nombre: "Día sin nombre", celta: "Fuera del calendario", letra: "", inicio: [12, 23], fin: [12, 23], planeta: "—", piedra: "—", rasgo: "13 meses de 28 días suman 364: Graves dejó este 23 de diciembre fuera de todos." },
];

// El alfabeto: 4 grupos (aicmí) de 5 letras. La forma depende del grupo y del número de trazos.
const LETRAS_OGHAM = [
  ["B", "Beith", "abedul"], ["L", "Luis", "serbal"], ["F", "Fearn", "aliso"], ["S", "Saille", "sauce"], ["N", "Nion", "fresno"],
  ["H", "Huath", "espino"], ["D", "Dair", "roble"], ["T", "Tinne", "acebo"], ["C", "Coll", "avellano"], ["Q", "Quert", "manzano"],
  ["M", "Muin", "vid"], ["G", "Gort", "hiedra"], ["NG", "nGéadal", "caña"], ["Z", "Straif", "endrino"], ["R", "Ruis", "saúco"],
  ["A", "Ailm", "pino"], ["O", "Onn", "aulaga"], ["U", "Úr", "brezo"], ["E", "Edad", "álamo temblón"], ["I", "Idad", "tejo"],
];
const GRUPOS_OGHAM = ["abajo", "arriba", "cruzado", "muesca"];

// El «ogham de los colores» (dathogam), de un tratado irlandés medieval, In Lebor Ogaim.
// Es lo único de esta tabla que no es moderno. Se busca por la letra del árbol.
const COLORES_OGHAM = {
  B: "Blanco (bán)", L: "Gris (liath)", F: "Rojo (flann)", S: "De color fino (sodath)", N: "Claro (necht)",
  H: "Terrible (huath)", D: "Negro (dub)", T: "Gris oscuro (temen)", C: "Marrón (cron)",
  M: "Abigarrado (mbracht)", G: "Azul (gorm)", NG: "Verde (nglas)", R: "Rojo (ruadh)",
};

// Letras que no existían en ogham: se sustituye por la más parecida
const EQUIVALENCIAS_OGHAM = { K: "C", V: "F", W: "F", J: "I", Y: "I", P: "B", X: "CS" };

// Las fiestas de la «rueda del año» (Wicca, años 50). Las fechas son las habituales.
const RUEDA_ANIO = [
  { nombre: "Imbolc", mes: 2, dia: 1, que: "los primeros signos de la primavera" },
  { nombre: "Ostara", mes: 3, dia: 21, que: "el equinoccio de primavera" },
  { nombre: "Beltane", mes: 5, dia: 1, que: "el inicio del verano y los fuegos" },
  { nombre: "Litha", mes: 6, dia: 21, que: "el solsticio de verano" },
  { nombre: "Lughnasadh", mes: 8, dia: 1, que: "la primera cosecha" },
  { nombre: "Mabon", mes: 9, dia: 21, que: "el equinoccio de otoño" },
  { nombre: "Samhain", mes: 11, dia: 1, que: "el final de la cosecha y los difuntos" },
  { nombre: "Yule", mes: 12, dia: 21, que: "el solsticio de invierno" },
];

const celta = { pareja: null, nombre: "" };
const ARBOLES_DEL_ANIO = 13;           // el día sin nombre va aparte

function arbolDe(fecha) { return buscarPorFechas(ARBOLES, fecha); }

// La próxima fiesta a partir de hoy, y cuántos días faltan
function proximaFiesta() {
  const hoy = fechaHoy(), anio = partesFecha(hoy).anio;
  const candidatas = [];
  [anio, anio + 1].forEach(function (a) {
    RUEDA_ANIO.forEach(function (f) {
      const fecha = a + "-" + dosCifras(f.mes) + "-" + dosCifras(f.dia);
      const faltan = diaJuliano(fecha) - diaJuliano(hoy);
      if (faltan >= 0) candidatas.push({ fiesta: f, faltan: faltan });
    });
  });
  return candidatas.sort(function (a, b) { return a.faltan - b.faltan; })[0];
}

// Cada día, una letra distinta. No hay tradición detrás: es solo un sorteo por la fecha.
function varaDelDia() { return LETRAS_OGHAM[restoPositivo(diaJuliano(fechaHoy()) * 7, 20)]; }

function distanciaArboles(a, b) {
  const d = Math.abs(a - b);
  return Math.min(d, ARBOLES_DEL_ANIO - d);
}

function relacionArboles(a, b) {
  if (a === 13 || b === 13) return { estrellas: 3, titulo: "Fuera del calendario", texto: "El día sin nombre no tiene vecinos: combina con cualquiera." };
  const d = distanciaArboles(a, b);
  if (d === 0) return { estrellas: 4, titulo: "El mismo árbol", texto: "Crecéis a la vez y os disputáis la misma luz." };
  if (d === 1) return { estrellas: 3, titulo: "Vecinos", texto: "Meses seguidos: muy cerca y muy distintos." };
  if (d === 6) return { estrellas: 5, titulo: "Al otro lado del año", texto: "La mayor distancia posible: uno florece cuando el otro descansa." };
  if (d === 3 || d === 4) return { estrellas: 4, titulo: "Bosque mixto", texto: "Lo bastante lejos para no hacerse sombra." };
  return { estrellas: 3, titulo: "Conviven", texto: "Sin mucho que contar: comparten bosque y poco más." };
}

// Convierte un nombre en una lista de letras del ogham. normalize("NFD") separa la tilde de la letra.
function letrasDeNombre(texto) {
  const limpio = texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase();
  const salida = [];
  for (let i = 0; i < limpio.length; i++) {
    if (limpio[i] === "N" && limpio[i + 1] === "G") { salida.push("NG"); i++; continue; }
    const c = EQUIVALENCIAS_OGHAM[limpio[i]] || limpio[i];
    c.split("").forEach(function (x) { if (LETRAS_OGHAM.some(function (l) { return l[0] === x; })) salida.push(x); });
  }
  return salida;
}

// Dibuja una lista de letras sobre una línea, como en una piedra.
function varaOgham(letras, etiqueta) {
  const SEP = 8, GAP = 15;
  let x = 22, trazos = "";
  letras.forEach(function (l) {
    const pos = LETRAS_OGHAM.findIndex(function (o) { return o[0] === l; });
    const grupo = GRUPOS_OGHAM[Math.floor(pos / 5)], n = (pos % 5) + 1;
    for (let i = 0; i < n; i++) {
      const cx = x + i * SEP;
      if (grupo === "abajo") trazos += `<line x1="${cx}" y1="44" x2="${cx}" y2="72"/>`;
      if (grupo === "arriba") trazos += `<line x1="${cx}" y1="44" x2="${cx}" y2="16"/>`;
      if (grupo === "cruzado") trazos += `<line x1="${cx - 8}" y1="70" x2="${cx + 8}" y2="18"/>`;
      if (grupo === "muesca") trazos += `<line x1="${cx}" y1="37" x2="${cx}" y2="51"/>`;
    }
    x += (n - 1) * SEP + GAP;
  });
  const ancho = Math.max(x + 8, 120);
  return `<svg class="vara-ogham" viewBox="0 0 ${ancho} 88" style="max-width:${Math.min(ancho * 1.6, 640)}px" role="img" aria-label="${escaparHTML(etiqueta)} en ogham">
    <line class="vara-linea" x1="8" y1="44" x2="${ancho - 8}" y2="44"/>${trazos}</svg>`;
}

function fichaArbol(i) {
  const a = ARBOLES[i];
  return { titulo: a.nombre, pareja: i, html: `
    <p class="nota-ejemplo">${a.celta} · ${rangoTexto(a)}</p>
    <p>${a.rasgo}</p>
    <dl class="datos">
      <div><dt>Letra</dt><dd>${a.letra || "Ninguna"}</dd></div>
      <div><dt>Planeta</dt><dd>${a.planeta}</dd></div>
    </dl>` };
}

Object.assign(GLOSARIO, {
  ogham: "Alfabeto de líneas sobre un borde, usado en Irlanda y Gran Bretaña occidental entre los siglos IV y VI.",
  ruedaanio: "Ocho fiestas al año. Las reunieron Gerald Gardner y Ross Nichols en los años 50, a partir de fiestas antiguas distintas.",
});

const AVISO_CELTA = `<p class="aviso-viejo"><strong>Invento moderno.</strong> Los druidas no dejaron nada escrito ni consta que tuvieran un horóscopo de árboles.</p>`;

LAMINAS.celta = {
  resultado: function (fecha) {
    const a = ARBOLES[arbolDe(fecha)];
    return { titulo: a.nombre, linea: a.celta + (a.letra ? " · letra " + a.letra : "") };
  },

  secciones: {
    signo: {
      pintar: function (ctx) {
        const a = ARBOLES[arbolDe(ctx.fecha)];
        return `
          ${AVISO_CELTA}
          <p>${a.rasgo}</p>
          ${fichaDatos([
            ["Árbol", a.nombre],
            ["Nombre", a.celta],
            ["Fechas", rangoTexto(a)],
            [termino("ogham", "Letra ogham"), a.letra || "Ninguna"],
          ])}
          ${a.letra ? varaOgham([a.letra], "La letra " + a.letra) : ""}`;
      },
    },

    pronostico: {
      pintar: function () {
        const p = proximaFiesta(), v = varaDelDia();
        return `
          <h2 class="titulo-seccion">${termino("ruedaanio", "Rueda del año")}</h2>
          <p class="luna-destacada">${p.faltan === 0 ? "Hoy es" : "Faltan " + p.faltan + (p.faltan === 1 ? " día" : " días") + " para"} <strong>${p.fiesta.nombre}</strong>: ${p.fiesta.que}.</p>
          <h2 class="titulo-seccion">La vara de hoy</h2>
          <p>Letra <strong>${v[0]}</strong>, ${v[1]}: el ${v[2]}.</p>
          ${varaOgham([v[0]], "La letra " + v[0])}
          <p class="nota-ejemplo">Entretenimiento. La app sortea una letra cada día a partir de la fecha: no hay ninguna tradición que lo haga.</p>`;
      },
    },

    ranking: seccionRanking({
      estado: celta,
      filas: function () {
        const hoy = arbolDe(fechaHoy());
        const referencia = hoy === 13 ? 12 : hoy;      // el 23 de diciembre se cuenta como el saúco
        return ARBOLES.slice(0, ARBOLES_DEL_ANIO).map(function (a, i) {
          const d = distanciaArboles(referencia, i);
          return { id: i, nombre: a.nombre, valor: 10 - d * 1.4, texto: d === 0 ? "ahora" : "+" + d };
        });
      },
      tuyo: function (ctx) { return arbolDe(ctx.fecha); },
      nota: function () { return "Los árboles más cerca de su mes, empezando por el de ahora. La cifra son los meses de distancia."; },
      ficha: function (id) { return fichaArbol(Number(id)); },
    }),

    compatibilidad: seccionAfinidad({
      estado: celta,
      items: ARBOLES,
      columnas: 7,
      yo: arbolDe,
      deFecha: arbolDe,
      calcular: relacionArboles,
      intro: "Escribe otra fecha o elige un árbol. Es un juego con la distancia entre vuestros meses.",
      nota: "Los libros modernos dan parejas que no coinciden entre sí. Aquí se usa una regla simple de la app.",
    }),

    amuletos: {
      pintar: function (ctx) {
        const a = ARBOLES[arbolDe(ctx.fecha)];
        return tablaAmuletos([
          ["Piedra", a.piedra],
          ["Planeta", a.planeta],
          ["Árbol", a.nombre],
          ["Letra", a.letra || "Ninguna"],
          ["Duración", duracionTramo(a) + (duracionTramo(a) === 1 ? " día" : " días")],
          ["Color", COLORES_OGHAM[a.letra] || "—"],
        ], "Piedra y planeta son atribuciones modernas. El color sale del «ogham de los colores», un tratado irlandés medieval que solo da una lista por letras: no habla de personas.");
      },
    },

    curiosidades: {
      pintar: function () {
        return tarjetasSaberMas([
          { titulo: "Robert Graves", texto: "En La diosa blanca (1948) propuso un calendario de 13 árboles. Era poesía: nunca se ha encontrado prueba de que existiera." },
          { titulo: "El ogham es real", texto: "Se conservan unas 400 inscripciones en piedra, sobre todo en Irlanda, con nombres de personas." },
          { titulo: "No todas son árboles", texto: "Los tratados medievales relacionan las letras con árboles, pero para varias de ellas los nombres significan otra cosa." },
          { titulo: "Los druidas no escribían", texto: "Julio César cuenta que aprendían de memoria. Casi todo lo que se sabe viene de sus enemigos." },
          { titulo: "La rueda del año", texto: "Sus ocho fiestas juntas son de los años 50, aunque algunas, como Samhain, son irlandesas y muy antiguas." },
          { titulo: "Se escribe de abajo arriba", texto: "En las piedras, el ogham usa la arista como línea base y suele leerse hacia arriba." },
        ]);
      },
    },

    extra: {
      pintar: function () {
        return `
          <h2 class="titulo-seccion">Tu nombre en ${termino("ogham", "ogham")}</h2>
          <label class="parte parte-nombre"><span>Tu nombre</span><input id="nombre-ogham" maxlength="24" autocomplete="off" placeholder="Escribe un nombre"></label>
          <div class="vara-sitio" aria-live="polite"></div>
          <p class="nota-ejemplo">El nombre no se guarda. Letras que no existían en ogham: la P se escribe como B, la V y la W como F, la J y la Y como I, la K como C y la X como CS.</p>`;
      },
      montar: function (zona) {
        const entrada = zona.querySelector("#nombre-ogham");
        const sitio = zona.querySelector(".vara-sitio");
        function pintar() {
          celta.nombre = entrada.value;
          const letras = letrasDeNombre(entrada.value);
          sitio.innerHTML = letras.length
            ? varaOgham(letras, entrada.value) + `<p class="nota-ejemplo">${letras.join(" · ")}</p>`
            : `<p class="nota-ejemplo">Aquí aparecerá la línea con sus trazos.</p>`;
        }
        entrada.value = celta.nombre;
        pintar();
        entrada.addEventListener("input", pintar);
      },
    },
  },
};
