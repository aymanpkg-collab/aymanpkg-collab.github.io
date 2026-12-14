// ============================================================
// SISTEMA SIDERAL (Jyotish, la astrología de la India)
// Los 12 signos (rashis) medidos desde las estrellas fijas y las
// 27 nakshatras, las "mansiones" de la Luna.
// Usa la API para el panchang del día y la posición de la Luna.
// ============================================================

// Lugar del panchang de hoy (el almanaque depende de la salida del Sol)
const LUGAR_PANCHANG = "lat=40.4168&lon=-3.7038";

// Cada graha (planeta) con su gema, su día, su color y su metal tradicionales
const GRAHAS = {
  Surya:   { nombre: "Surya (Sol)", gema: "Rubí", dia: "Domingo", color: "Rojo anaranjado", metal: "Oro" },
  Chandra: { nombre: "Chandra (Luna)", gema: "Perla", dia: "Lunes", color: "Blanco", metal: "Plata" },
  Mangala: { nombre: "Mangala (Marte)", gema: "Coral rojo", dia: "Martes", color: "Rojo", metal: "Cobre" },
  Budha:   { nombre: "Budha (Mercurio)", gema: "Esmeralda", dia: "Miércoles", color: "Verde", metal: "Latón" },
  Guru:    { nombre: "Guru (Júpiter)", gema: "Zafiro amarillo", dia: "Jueves", color: "Amarillo", metal: "Oro" },
  Shukra:  { nombre: "Shukra (Venus)", gema: "Diamante", dia: "Viernes", color: "Blanco brillante", metal: "Plata" },
  Shani:   { nombre: "Shani (Saturno)", gema: "Zafiro azul", dia: "Sábado", color: "Azul oscuro", metal: "Hierro" },
};

// Las fechas son las de los sankranti, cuando el Sol entra en cada rashi
const RASHIS = [
  { nombre: "Mesha", igual: "Aries", graha: "Mangala", inicio: [4, 14], fin: [5, 14] },
  { nombre: "Vrishabha", igual: "Tauro", graha: "Shukra", inicio: [5, 15], fin: [6, 14] },
  { nombre: "Mithuna", igual: "Géminis", graha: "Budha", inicio: [6, 15], fin: [7, 15] },
  { nombre: "Karka", igual: "Cáncer", graha: "Chandra", inicio: [7, 16], fin: [8, 16] },
  { nombre: "Simha", igual: "Leo", graha: "Surya", inicio: [8, 17], fin: [9, 16] },
  { nombre: "Kanya", igual: "Virgo", graha: "Budha", inicio: [9, 17], fin: [10, 16] },
  { nombre: "Tula", igual: "Libra", graha: "Shukra", inicio: [10, 17], fin: [11, 15] },
  { nombre: "Vrischika", igual: "Escorpio", graha: "Mangala", inicio: [11, 16], fin: [12, 15] },
  { nombre: "Dhanu", igual: "Sagitario", graha: "Guru", inicio: [12, 16], fin: [1, 13] },
  { nombre: "Makara", igual: "Capricornio", graha: "Shani", inicio: [1, 14], fin: [2, 12] },
  { nombre: "Kumbha", igual: "Acuario", graha: "Shani", inicio: [2, 13], fin: [3, 13] },
  { nombre: "Meena", igual: "Piscis", graha: "Guru", inicio: [3, 14], fin: [4, 13] },
];

const NAKSHATRAS = ["Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha",
  "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha",
  "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"];

// Tara Bala: se cuenta desde tu nakshatra hasta la del día y se reparte en grupos de 9.
// nivel: 2 favorable, 1 mixta, 0 desfavorable.
const TARAS = [
  { nombre: "Janma", significa: "nacimiento", nivel: 1, texto: "Tu propia estrella. Las escuelas no se ponen de acuerdo." },
  { nombre: "Sampat", significa: "riqueza", nivel: 2, texto: "Día considerado próspero." },
  { nombre: "Vipat", significa: "peligro", nivel: 0, texto: "Día de obstáculos, según la tradición." },
  { nombre: "Kshema", significa: "bienestar", nivel: 2, texto: "Día considerado seguro y tranquilo." },
  { nombre: "Pratyari", significa: "obstáculo", nivel: 0, texto: "Día de oposición, según la tradición." },
  { nombre: "Sadhaka", significa: "logro", nivel: 2, texto: "Día considerado bueno para terminar cosas." },
  { nombre: "Vadha", significa: "ruina", nivel: 0, texto: "El día menos recomendado de los nueve." },
  { nombre: "Mitra", significa: "amigo", nivel: 2, texto: "Día considerado amable." },
  { nombre: "Parama Mitra", significa: "gran amigo", nivel: 2, texto: "Día considerado muy favorable." },
];
const VALOR_NIVEL = [2, 5, 8];
const NOMBRE_NIVEL = ["Desfavorable", "Mixta", "Favorable"];

const sideral = { pareja: null };

function rashiDe(fecha) { return buscarPorFechas(RASHIS, fecha); }

// Nakshatra a partir de la longitud sideral de la Luna: 360° / 27 tramos iguales
function nakshatraDeLongitud(longitud) { return Math.floor(restoPositivo(longitud, 360) / (360 / 27)); }

// Cuenta incluyendo el día de partida: de tu nakshatra a la misma da 1
function taraDe(nacimiento, dia) { return TARAS[(restoPositivo(dia - nacimiento, 27)) % 9]; }

// Tu nakshatra de nacimiento (si no hay hora, la del mediodía)
async function nakshatraNacimiento(fecha) {
  const n = instanteNacimiento(fecha);
  const cielo = await pedirCielo(n.instante, "sidereal");
  return { indice: nakshatraDeLongitud(cielo.moon.longitude), exacto: n.exacto, cielo: cielo, nombreZona: n.nombreZona };
}

// Los dos servicios del día, guardados hasta mañana
async function panchangDeHoy() {
  const guardado = leerGuardado("panchang");
  if (guardado && guardado.dia === fechaHoy()) return guardado;
  const dos = await Promise.all([
    pedirJSON(API_HOROSCOPO + "panchang?" + LUGAR_PANCHANG + "&tz=Europe/Madrid", 20),
    pedirJSON(API_HOROSCOPO + "times?" + LUGAR_PANCHANG, 20),
  ]);
  const datos = { dia: fechaHoy(), panchang: dos[0], rahu: dos[1].rahukaalam };
  guardarDato("panchang", datos);
  return datos;
}

// "2026-11-09T09:10:05 AM +0100" -> "09:10"
function horaDe12(texto) {
  const m = texto.match(/T(\d{2}):(\d{2}):\d{2} (AM|PM)/);
  if (!m) return "?";
  let h = Number(m[1]) % 12;
  if (m[3] === "PM") h += 12;
  return dosCifras(h) + ":" + m[2];
}

// Una rama del panchang: "Vishakha, hasta las 04:49"
function ramaPanchang(rama) {
  const siguiente = rama.transitions && rama.transitions[0];
  return escaparHTML(rama.at_start.name) + (siguiente ? ", hasta las " + siguiente.datetime.slice(11, 16) : "");
}

Object.assign(GLOSARIO, {
  rashi: "Cada uno de los 12 signos de la astrología india.",
  graha: "Planeta en sánscrito. Significa «el que agarra»: se pensaba que influían sobre las personas.",
  nakshatra: "La «mansión lunar»: el cielo dividido en 27 tramos de 13° 20', uno por cada día que la Luna tarda, más o menos, en moverse.",
  ayanamsa: "La diferencia en grados entre el zodiaco occidental y el indio. Ahora es de unos 24°.",
  tithi: "El día lunar: cada 12° que la Luna se aleja del Sol.",
  yoga: "Aquí no es el ejercicio: es una suma de las posiciones del Sol y de la Luna, dividida en 27 tramos.",
  karana: "La mitad de un tithi.",
  rahukaal: "Una franja de cada día, de hora y media más o menos, que la tradición evita para empezar cosas nuevas.",
  tarabala: "Regla clásica: se cuenta desde tu nakshatra de nacimiento hasta la del día y el resto de dividir entre 9 da el tipo de día.",
  chandra: "Una forma tradicional de dibujar la carta poniendo la Luna en la primera casa. Se usa cuando no se conoce el ascendente.",
});

LAMINAS.sideral = {
  resultado: function (fecha) {
    const r = RASHIS[rashiDe(fecha)];
    return { titulo: r.nombre, linea: r.igual + " sideral · " + GRAHAS[r.graha].nombre };
  },

  secciones: {
    signo: {
      pintar: function (ctx) {
        const r = RASHIS[rashiDe(ctx.fecha)], g = GRAHAS[r.graha];
        const occidental = calcularSigno(ctx.fecha).signo.nombre;
        return `
          <p>Tu ${termino("rashi", "rashi")} es <strong>${r.nombre}</strong>, el equivalente a ${r.igual}. ${r.igual === occidental ? "Coincide con tu signo occidental." : "En el occidental eres " + occidental + ": la India mide desde las estrellas y sus fechas van unos 24 días por detrás."}</p>
          ${fichaDatos([
            ["Rashi", r.nombre],
            ["Equivale a", r.igual],
            ["Fechas", rangoTexto(r)],
            [termino("graha", "Graha") + " regente", g.nombre],
            ["Gema", g.gema],
            [termino("ayanamsa", "Ayanamsa"), "Unos 24° en la actualidad"],
          ])}
          <div class="nakshatra-tuya" aria-live="polite"><p class="cargando">Buscando tu nakshatra…</p></div>`;
      },
      montar: function (zona, ctx) {
        const caja = zona.querySelector(".nakshatra-tuya");
        if (fueraDelCielo(ctx.fecha)) { caja.innerHTML = `<p class="nota-ejemplo">El servicio de la Luna solo llega hasta ${ULTIMO_ANIO_CIELO}.</p>`; return; }
        nakshatraNacimiento(ctx.fecha).then(function (n) {
          if (!document.contains(caja)) return;
          caja.innerHTML = `<p>Tu ${termino("nakshatra", "nakshatra")}: <strong>${NAKSHATRAS[n.indice]}</strong>${n.exacto ? "." : ", calculada para el mediodía. Sin la hora puede ser la de al lado: añádela en «Extra»."}</p>`;
          prepararTerminos(caja);
        }).catch(function (e) {
          if (document.contains(caja)) caja.innerHTML = `<p class="fallo-linea">No ha llegado la posición de la Luna: ${escaparHTML(e.message)}.</p>`;
        });
      },
    },

    pronostico: {
      pintar: function () {
        return `
          <h2 class="titulo-seccion">Panchang de hoy</h2>
          <div class="panchang" aria-live="polite"><p class="cargando">Consultando el panchang…</p></div>`;
      },
      montar: function (zona, ctx) {
        const caja = zona.querySelector(".panchang");
        async function cargar() {
          try {
            const d = await panchangDeHoy();
            let tara = null;
            if (!fueraDelCielo(ctx.fecha)) {
              const hoy = d.panchang.nakshatra.at_start.number - 1;
              tara = taraDe((await nakshatraNacimiento(ctx.fecha)).indice, hoy);
            }
            if (!document.contains(caja)) return;
            const p = d.panchang;
            caja.innerHTML = `
              ${fichaDatos([
                [termino("tithi", "Tithi"), ramaPanchang(p.tithi)],
                [termino("nakshatra", "Nakshatra"), ramaPanchang(p.nakshatra)],
                [termino("yoga", "Yoga"), ramaPanchang(p.yoga)],
                [termino("karana", "Karana"), ramaPanchang(p.karana)],
                [termino("rahukaal", "Rahu Kaal"), horaDe12(d.rahu.start) + " a " + horaDe12(d.rahu.end)],
                ["Día", escaparHTML(diaCorto(fechaHoy()))],
              ])}
              ${tara ? `<p class="luna-destacada">${termino("tarabala", "Tara Bala")} de hoy para ti: <strong>${tara.nombre}</strong> (${tara.significa}). ${tara.texto}</p>` : ""}
              <p class="nota-ejemplo">Calculado para Madrid, de salida a salida del Sol. Las horas son de Madrid. Datos: FreeHoroscopeAPI.</p>`;
            prepararTerminos(caja);
          } catch (e) {
            if (document.contains(caja)) caja.innerHTML = falloConReintento("No ha llegado el panchang: " + escaparHTML(e.message) + ".");
          }
        }
        cargar();
        zona.addEventListener("click", function (e) {
          if (e.target.closest('[data-accion="reintentar"]')) { caja.innerHTML = `<p class="cargando">Consultando…</p>`; cargar(); }
        });
      },
    },

    ranking: seccionRanking({
      estado: sideral,
      nombre: "5rem",
      filas: async function (ctx) {
        if (fueraDelCielo(ctx.fecha)) throw new Error("el servicio de la Luna solo llega hasta " + ULTIMO_ANIO_CIELO);
        const nacimiento = (await nakshatraNacimiento(ctx.fecha)).indice;
        const dias = proximosDias();
        const cielos = await Promise.all(dias.map(function (f) { return pedirCielo(new Date(f + "T12:00:00Z"), "sidereal"); }));
        sideral.dias = {};                // para enseñarlo luego en la ficha de cada día
        return dias.map(function (f, i) {
          const n = nakshatraDeLongitud(cielos[i].moon.longitude);
          const t = taraDe(nacimiento, n);
          sideral.dias[f] = { tara: t, nakshatra: NAKSHATRAS[n] };
          return { id: f, nombre: diaCorto(f), valor: VALOR_NIVEL[t.nivel], texto: NOMBRE_NIVEL[t.nivel].slice(0, 3) + "." };
        });
      },
      tuyo: function () { return fechaHoy(); },
      nota: function () { return `Los 7 próximos días, según su ${termino("tarabala", "Tara Bala")}. La regla solo distingue tres niveles. La fila resaltada es hoy. Pulsa un día para ver su tipo.`; },
      ficha: function (id) {
        const d = sideral.dias[id];
        return { titulo: diaCorto(id), html: `
          <p class="nota-ejemplo">La Luna se mira al mediodía (hora universal).</p>
          <p><strong>${d.tara.nombre}</strong> (${d.tara.significa}). ${d.tara.texto}</p>
          <dl class="datos">
            <div><dt>Nivel</dt><dd>${NOMBRE_NIVEL[d.tara.nivel]}</dd></div>
            <div><dt>Nakshatra</dt><dd>${d.nakshatra}</dd></div>
          </dl>` };
      },
    }),

    compatibilidad: seccionAfinidad({
      estado: sideral,
      items: RASHIS,
      columnas: 6,
      yo: rashiDe,
      deFecha: rashiDe,
      intro: "Escribe otra fecha o elige un rashi. La tradición cuenta las posiciones entre los dos signos.",
      nota: "Versión simple del Bhakoot, que en realidad compara los signos de la Luna. Aquí se aplica a los del Sol.",
      calcular: function (a, b) {
        // Cuenta inclusiva de a hasta b: 1 es el mismo signo y 7 el opuesto
        const n = restoPositivo(b - a, 12) + 1;
        const menor = Math.min(n, 14 - n);
        if (a === b) return { estrellas: 4, titulo: "El mismo rashi", texto: "Misma naturaleza: se entienden, y comparten defectos." };
        if (menor === 7) return { estrellas: 4, titulo: "Rashis opuestos (7/7)", texto: "La tradición los considera complementarios." };
        if (menor === 3 || menor === 4) return { estrellas: 5, titulo: "Posiciones favorables (" + menor + "/" + (14 - menor) + ")", texto: "Una de las combinaciones que la regla acepta sin reparos." };
        return { estrellas: 2, titulo: "Posiciones difíciles (" + menor + "/" + (14 - menor) + ")", texto: "La regla del Bhakoot señala esta distancia como problemática." };
      },
    }),

    amuletos: {
      pintar: function (ctx) {
        const r = RASHIS[rashiDe(ctx.fecha)], g = GRAHAS[r.graha];
        return tablaAmuletos([
          ["Gema", g.gema],
          ["Color", g.color],
          ["Día", g.dia],
          ["Metal", g.metal],
          ["Graha", g.nombre],
          ["Rashi", r.nombre],
        ], "La gema de cada planeta es la tradición de las nueve gemas (navaratna). Las joyerías suelen dar a cada persona una diferente.");
      },
    },

    curiosidades: {
      pintar: function () {
        return tarjetasSaberMas([
          { titulo: "Jyotish", texto: "Viene del sánscrito jyotis, «luz». Es una de las ciencias auxiliares de los Vedas." },
          { titulo: "Por qué 24°", texto: "La India mide desde las estrellas. El occidental sigue al equinoccio, que retrocede con la precesión: un grado cada 72 años." },
          { titulo: "Lahiri, 1955", texto: "Un comité del Gobierno indio adoptó este valor para unificar los calendarios. Hay otros en uso, con diferencias de hasta un grado." },
          { titulo: "27 mansiones", texto: "La Luna tarda unos 27 días en dar la vuelta al cielo: por eso son 27 nakshatras, una para cada noche." },
          { titulo: "Rahu y Ketu", texto: "No son planetas: son los dos puntos donde la órbita de la Luna cruza la del Sol. Allí ocurren los eclipses." },
          { titulo: "Se sigue usando", texto: "En la India es habitual consultar el calendario para elegir el día de una boda o de una mudanza." },
        ]);
      },
    },

    extra: {
      pintar: function () {
        return `
          <h2 class="titulo-seccion">Carta cuadrada en rombos</h2>
          ${formHoraHtml("Dibujar")}
          <div class="carta-sitio" aria-live="polite"></div>`;
      },
      montar: function (zona, ctx) {
        const caja = zona.querySelector(".carta-sitio");
        async function dibujar() {
          if (fueraDelCielo(ctx.fecha)) { caja.innerHTML = `<p>El servicio de planetas solo llega hasta ${ULTIMO_ANIO_CIELO}.</p>`; return; }
          caja.innerHTML = `<p class="cargando">Consultando el cielo…</p>`;
          try {
            const n = await nakshatraNacimiento(ctx.fecha);
            if (document.contains(caja)) caja.innerHTML = cartaEnRombos(n);
            prepararTerminos(caja);
          } catch (e) {
            if (document.contains(caja)) caja.innerHTML = `<p class="fallo-linea">No han llegado los planetas: ${escaparHTML(e.message)}.</p>`;
          }
        }
        montarFormHora(zona, ctx, dibujar);
        dibujar();
      },
    },
  },
};

// Las 12 casas de la carta del norte de la India: posición del número y de los planetas.
// La casa 1 es el rombo central de arriba y se avanza en sentido contrario a las agujas.
const CASAS_ROMBOS = [
  [150, 75], [75, 30], [30, 75], [75, 150], [30, 225], [75, 272],
  [150, 225], [225, 272], [270, 225], [225, 150], [270, 75], [225, 30],
];
const ABREVIATURAS = { sun: "Sol", moon: "Lun", mars: "Mar", mercury: "Mer", jupiter: "Júp", venus: "Ven", saturn: "Sat", rahu: "Rah", ketu: "Ket" };

function cartaEnRombos(n) {
  const signoLuna = Math.floor(restoPositivo(n.cielo.moon.longitude, 360) / 30);
  const porCasa = CASAS_ROMBOS.map(function () { return []; });
  Object.keys(ABREVIATURAS).forEach(function (clave) {
    const cuerpo = n.cielo[clave];
    if (!cuerpo) return;
    porCasa[restoPositivo(Math.floor(restoPositivo(cuerpo.longitude, 360) / 30) - signoLuna, 12)].push(ABREVIATURAS[clave]);
  });
  const casas = CASAS_ROMBOS.map(function (c, i) {
    const signo = restoPositivo(signoLuna + i, 12) + 1;
    // Los planetas, de dos en dos: en las casas triangulares no cabe más a lo ancho
    const lineas = [];
    for (let p = 0; p < porCasa[i].length; p += 2) lineas.push(porCasa[i].slice(p, p + 2).join(" "));
    return `<text class="carta-signo" x="${c[0]}" y="${c[1] - 12}">${signo}</text>
      ${lineas.map(function (l, k) { return `<text class="carta-planetas" x="${c[0]}" y="${c[1] + 3 + k * 12}">${l}</text>`; }).join("")}`;
  }).join("");
  const resumen = RASHIS[signoLuna].nombre;
  return `
    <div class="carta-fila">
      <svg class="carta-rombos" viewBox="0 0 300 300" role="img" aria-label="Carta del norte de la India con la Luna en ${resumen}">
        <rect x="2" y="2" width="296" height="296"/>
        <path d="M2 2 L298 298 M298 2 L2 298 M150 2 L298 150 L150 298 L2 150 Z"/>
        ${casas}
      </svg>
      <div class="carta-texto">
        <p>Tu Luna estaba en <strong>${resumen}</strong>, en la nakshatra <strong>${NAKSHATRAS[n.indice]}</strong>.</p>
        <p class="nota-ejemplo">Es una ${termino("chandra", "carta lunar")}: la primera casa es el rombo de arriba, con el signo de la Luna. Cada número es un rashi (1 = Mesha). La API no da el ascendente.</p>
        <p class="nota-ejemplo">${n.exacto ? "Hora de " + n.nombreZona + "." : "Sin hora: calculada para el mediodía."} Datos: FreeHoroscopeAPI.</p>
      </div>
    </div>`;
}
