// ============================================================
// SISTEMA ASTRONÓMICO: las 13 constelaciones reales
// Las fechas son las del Sol cruzando los límites oficiales de la
// Unión Astronómica Internacional (1930). Aquí no hay astrología.
// ============================================================

// En el orden en que las recorre el Sol, empezando por Capricornio.
// abrev = abreviatura oficial; desde = longitud eclíptica (J2000) donde empieza.
const CONSTELACIONES = [
  { nombre: "Capricornio", latin: "Capricornus", abrev: "Cap", inicio: [1, 20], fin: [2, 15], desde: 299.7, estrella: "Deneb Algedi", mes: "Septiembre", mito: "El dios Pan se lanzó a un río huyendo del monstruo Tifón: la mitad que quedó fuera del agua siguió siendo cabra y la otra se volvió pez." },
  { nombre: "Acuario", latin: "Aquarius", abrev: "Aqr", inicio: [2, 16], fin: [3, 10], desde: 327.6, estrella: "Sadalsuud", mes: "Octubre", mito: "Ganímedes, el joven al que Zeus llevó al Olimpo para que sirviera de copero a los dioses." },
  { nombre: "Piscis", latin: "Pisces", abrev: "Psc", inicio: [3, 11], fin: [4, 17], desde: 351.6, estrella: "Alpherg", mes: "Noviembre", mito: "Afrodita y Eros se ataron con una cuerda para no perderse mientras huían de Tifón convertidos en peces." },
  { nombre: "Aries", latin: "Aries", abrev: "Ari", inicio: [4, 18], fin: [5, 12], desde: 29.09, estrella: "Hamal", mes: "Diciembre", mito: "El carnero del vellocino de oro, el que buscaron Jasón y los argonautas." },
  { nombre: "Tauro", latin: "Taurus", abrev: "Tau", inicio: [5, 13], fin: [6, 20], desde: 53.47, estrella: "Aldebarán", mes: "Enero", mito: "Zeus se convirtió en un toro blanco para raptar a la princesa Europa." },
  { nombre: "Géminis", latin: "Gemini", abrev: "Gem", inicio: [6, 21], fin: [7, 19], desde: 90.43, estrella: "Pólux", mes: "Febrero", mito: "Los gemelos Cástor y Pólux: uno mortal y el otro inmortal, que compartieron su destino." },
  { nombre: "Cáncer", latin: "Cancer", abrev: "Cnc", inicio: [7, 20], fin: [8, 9], desde: 118.26, estrella: "Tarf", mes: "Marzo", mito: "El cangrejo que Hera envió para morder a Heracles mientras luchaba con la Hidra." },
  { nombre: "Leo", latin: "Leo", abrev: "Leo", inicio: [8, 10], fin: [9, 15], desde: 138.18, estrella: "Régulo", mes: "Abril", mito: "El león de Nemea, cuya piel no podía atravesar ningún arma. Fue el primer trabajo de Heracles." },
  { nombre: "Virgo", latin: "Virgo", abrev: "Vir", inicio: [9, 16], fin: [10, 29], desde: 174.15, estrella: "Espiga", mes: "Mayo", mito: "Astrea, la diosa de la justicia, la última inmortal que abandonó la Tierra." },
  { nombre: "Libra", latin: "Libra", abrev: "Lib", inicio: [10, 30], fin: [11, 22], desde: 218.02, estrella: "Zubeneschamali", mes: "Junio", mito: "La balanza de Astrea. Los griegos la veían como las pinzas del Escorpión." },
  { nombre: "Escorpio", latin: "Scorpius", abrev: "Sco", inicio: [11, 23], fin: [11, 28], desde: 241.0, estrella: "Antares", mes: "Julio", mito: "El escorpión que picó al cazador Orión. Por eso nunca se ven juntos en el cielo." },
  { nombre: "Ofiuco", latin: "Ophiuchus", abrev: "Oph", inicio: [11, 29], fin: [12, 16], desde: 247.7, estrella: "Rasalhague", mes: "Julio", mito: "Asclepio, el médico que aprendió a resucitar a los muertos. Zeus lo fulminó y lo puso entre las estrellas." },
  { nombre: "Sagitario", latin: "Sagittarius", abrev: "Sgr", inicio: [12, 17], fin: [1, 19], desde: 266.6, estrella: "Kaus Australis", mes: "Agosto", mito: "Un centauro arquero, identificado a menudo con el sabio Quirón." },
];

const astronomico = { pareja: null };

function constelacionDe(fecha) { return buscarPorFechas(CONSTELACIONES, fecha); }
function rangoConstelacion(c) { return rangoTexto(c) + " · " + duracionTramo(c) + " días"; }

// ¿En qué constelación está un planeta? Se compara su longitud con los límites.
// La precesión mueve los límites unos 0,014° al año respecto al punto de partida.
function constelacionDeLongitud(longitud, anio) {
  const ajuste = (anio - 2000) * 0.01397;
  const n = CONSTELACIONES.length;
  for (let i = 0; i < n; i++) {
    const inicio = CONSTELACIONES[i].desde + ajuste;
    const fin = CONSTELACIONES[(i + 1) % n].desde + ajuste;
    if (restoPositivo(longitud - inicio, 360) < restoPositivo(fin - inicio, 360)) return i;
  }
  return 0;
}

// ¿Cuántos días del año coinciden tu signo y la constelación real?
function diasQueCoinciden() {
  let dias = 0;
  for (let n = 0; n < 365; n++) {
    const fecha = sumarDias("2001-01-01", n);
    if (calcularSigno(fecha).signo.nombre === CONSTELACIONES[constelacionDe(fecha)].nombre) dias++;
  }
  return dias;
}

function fichaConstelacion(i) {
  const c = CONSTELACIONES[i];
  return {
    titulo: c.nombre,
    html: `<p class="nota-ejemplo">${c.latin} · ${rangoConstelacion(c)}</p>
      <p>${c.mito}</p>
      <dl class="datos">
        <div><dt>Estrella</dt><dd>${c.estrella}</dd></div>
        <div><dt>Mejor mes</dt><dd>${c.mes}, hacia las 21:00</dd></div>
      </dl>`,
  };
}

Object.assign(GLOSARIO, {
  ecliptica: "El camino aparente del Sol por el cielo a lo largo del año.",
  precesion: "Un bamboleo muy lento del eje de la Tierra, de unos 26 000 años. Por él, las estrellas se han ido desplazando respecto a las fechas.",
});

LAMINAS.astronomico = {
  resultado: function (fecha) {
    const c = CONSTELACIONES[constelacionDe(fecha)];
    return { titulo: c.nombre, linea: rangoConstelacion(c) };
  },

  secciones: {
    signo: {
      pintar: function (ctx) {
        const i = constelacionDe(ctx.fecha), c = CONSTELACIONES[i];
        const dias = duracionTramo(c);
        return `
          <p>Cuando naciste, el Sol estaba de verdad delante de <strong>${c.nombre}</strong>. No es un signo: es una región del cielo con límites oficiales.</p>
          ${fichaDatos([
            ["Nombre oficial", c.latin + " (" + c.abrev + ")"],
            ["Fechas del Sol", rangoTexto(c)],
            ["Días del Sol", dias + " días"],
            ["Estrella principal", c.estrella],
            ["Anterior", CONSTELACIONES[restoPositivo(i - 1, 13)].nombre],
            ["Siguiente", CONSTELACIONES[(i + 1) % 13].nombre],
          ])}
          <p class="nota-ejemplo">Tu signo occidental es ${calcularSigno(ctx.fecha).signo.nombre}. Las dos cosas no tienen por qué coincidir: mira «Afinidad».</p>`;
      },
    },

    pronostico: {
      pintar: function () {
        const hoy = CONSTELACIONES[constelacionDe(fechaHoy())];
        const dias = proximosDias().map(function (f) {
          const l = faseLunar(Date.parse(f + "T12:00:00Z"));
          return { fecha: f, arriba: l.luz + " %", abajo: l.nombre };
        });
        return `
          <h2 class="titulo-seccion">El cielo de esta semana, sin predicciones</h2>
          <p>Hoy el Sol está delante de <strong>${hoy.nombre}</strong>, hasta el ${hoy.fin[1]} de ${NOMBRES_MES[hoy.fin[0] - 1]}.</p>
          ${tiraDias(dias)}
          <div class="planetas-hoy" aria-live="polite"><p class="cargando">Consultando los planetas…</p></div>`;
      },
      montar: function (zona) {
        const caja = zona.querySelector(".planetas-hoy");
        async function cargar() {
          try {
            const cielo = await cieloDeHoy("tropical");
            if (!document.contains(caja)) return;
            const anio = partesFecha(fechaHoy()).anio;
            const filas = ["moon", "mercury", "venus", "mars", "jupiter", "saturn"].map(function (clave) {
              const c = cielo[clave];
              const donde = CONSTELACIONES[constelacionDeLongitud(c.longitude, anio)].nombre;
              return `<div><dt>${CUERPOS[clave]}</dt><dd>${donde}${c.retrograde ? " · parece retroceder" : ""}</dd></div>`;
            }).join("");
            caja.innerHTML = `<dl class="datos datos--dos cuerpos-nacimiento">${filas}</dl>
              <p class="nota-ejemplo">Datos de hoy: FreeHoroscopeAPI. Constelación aproximada, respecto a la ${termino("ecliptica", "eclíptica")}.</p>`;
            prepararTerminos(caja);
          } catch (e) {
            if (document.contains(caja)) caja.innerHTML = falloConReintento("No han llegado los planetas: " + escaparHTML(e.message) + ".");
          }
        }
        cargar();
        zona.addEventListener("click", function (e) {
          if (e.target.closest('[data-accion="reintentar"]')) { caja.innerHTML = `<p class="cargando">Consultando…</p>`; cargar(); }
        });
      },
    },

    ranking: seccionRanking({
      estado: astronomico,
      nombre: "6.2rem",
      filas: function () {
        return CONSTELACIONES.map(function (c, i) {
          const dias = duracionTramo(c);
          return { id: i, nombre: c.nombre, valor: dias / 44 * 10, texto: dias + " d" };
        });
      },
      tuyo: function (ctx) { return constelacionDe(ctx.fecha); },
      nota: function () { return "Ranking real: los días que el Sol pasa delante de cada constelación. Pulsa una para ver su mito."; },
      ficha: function (id) { return fichaConstelacion(Number(id)); },
    }),

    compatibilidad: {
      pintar: function (ctx) {
        const c = CONSTELACIONES[constelacionDe(ctx.fecha)], s = calcularSigno(ctx.fecha).signo;
        const iguales = c.nombre === s.nombre;
        const dias = diasQueCoinciden();
        return `
          <h2 class="titulo-seccion">Tu signo frente a tu constelación</h2>
          <div class="frente">
            <div><span class="frente-dato">Signo occidental</span><strong>${s.nombre}</strong></div>
            <div><span class="frente-dato">Constelación real</span><strong>${c.nombre}</strong></div>
          </div>
          <p>${iguales ? "Por esta vez, coinciden." : "No coinciden: el calendario de los signos se fijó hace unos 2000 años y el cielo se ha movido."}
            Solo <strong>${dias} de los 365 días</strong> del año (${Math.round(dias / 365 * 100)} %) tienen el mismo nombre en los dos sistemas.</p>
          <div class="compat-elegir"><div class="hueco-fecha"></div></div>
          <div class="resultado-compat" aria-live="polite"><p>Escribe otra fecha y compara qué constelación le toca.</p></div>`;
      },
      montar: function (zona, ctx) {
        const caja = zona.querySelector(".resultado-compat");
        const mia = constelacionDe(ctx.fecha);
        const otra = crearCampoFecha(zona.querySelector(".hueco-fecha"), {
          id: "fecha-pareja", etiqueta: "Otra fecha", compacto: true,
          alCambiar: function () {
            const texto = otra.leer();
            if (!texto) return;
            const i = constelacionDe(texto), c = CONSTELACIONES[i];
            const saltos = Math.min(restoPositivo(i - mia, 13), restoPositivo(mia - i, 13));
            fundir(caja, function () {
              caja.innerHTML = `<h3>${c.nombre}</h3><p>${i === mia ? "La misma región del cielo que la tuya." : "Está a " + saltos + (saltos === 1 ? " constelación" : " constelaciones") + " de la tuya por el camino del Sol."} Aquí no se calcula ninguna afinidad: las estrellas no saben de parejas.</p>`;
            });
          },
        });
      },
    },

    amuletos: {
      pintar: function (ctx) {
        const c = CONSTELACIONES[constelacionDe(ctx.fecha)];
        return tablaAmuletos([
          ["Tu estrella", c.estrella],
          ["Mejor mes", c.mes],
          ["Hora", "Hacia las 21:00"],
          ["Abreviatura", c.abrev],
          ["Nombre latino", c.latin],
          ["Días del Sol", duracionTramo(c)],
        ], "Aquí no hay amuletos: lo equivalente es lo que puedes salir a ver. El mejor mes vale para el hemisferio norte.")
          + `<p>${c.mito}</p>`;
      },
    },

    curiosidades: {
      pintar: function () {
        return tarjetasSaberMas([
          { titulo: "Ofiuco", texto: "El Sol pasa unos 18 días delante del Serpentario, más que por Escorpio. La astrología occidental no lo cuenta." },
          { titulo: "La precesión", texto: "El eje de la Tierra da una vuelta lenta cada 26 000 años. Por eso las fechas de los signos ya no encajan con las estrellas." },
          { titulo: "Límites de 1930", texto: "Eugène Delporte trazó para la Unión Astronómica Internacional los límites oficiales. Antes, cada atlas dibujaba los suyos." },
          { titulo: "Virgo y Escorpio", texto: "Las constelaciones no miden igual. El Sol tarda 44 días en cruzar Virgo y solo 6 en Escorpio." },
          { titulo: "La NASA, en 2016", texto: "Explicó para niños que el Sol pasa por 13 constelaciones. Internet entendió que había cambiado los signos, y no era así." },
          { titulo: "Signo o constelación", texto: "Un signo es un tramo igual de 30° medido desde un equinoccio. Una constelación es una zona del cielo con estrellas de verdad." },
        ]);
      },
    },

    extra: {
      pintar: function (ctx) {
        const p = partesFecha(ctx.fecha);
        const izquierda = diasEntre(1, 20, p.mes, Math.min(p.dia, diasDelMes(p.mes, 2001))) / 365 * 100;
        const mia = constelacionDe(ctx.fecha);
        const tramos = CONSTELACIONES.map(function (c, i) {
          return `<button type="button" class="tramo ${i === mia ? "tramo--tuyo" : ""}" style="--dias:${duracionTramo(c)}" data-tramo="${i}" aria-label="${c.nombre}, ${duracionTramo(c)} días">
            <span>${c.nombre}</span></button>`;
        }).join("");
        return `
          <h2 class="titulo-seccion">Regla de la ${termino("ecliptica", "eclíptica")}</h2>
          <p>El año entero, de 20 de enero a 19 de enero, con el ancho real de cada constelación. Pulsa una para ver su historia.</p>
          <div class="regla-caja">
            <div class="regla">${tramos}</div>
            <span class="regla-marca" style="left:${izquierda.toFixed(2)}%" aria-hidden="true"><b>Tú</b></span>
          </div>
          <p class="nota-ejemplo">Si los 12 signos fueran así de desiguales, el tuyo duraría ${duracionTramo(CONSTELACIONES[mia])} días.</p>`;
      },
      montar: function (zona, ctx) {
        zona.addEventListener("click", function (e) {
          const b = e.target.closest("[data-tramo]");
          if (!b) return;
          const f = fichaConstelacion(Number(b.dataset.tramo));
          ctx.abrirHoja(f.titulo, f.html, b);
        });
      },
    },
  },
};
