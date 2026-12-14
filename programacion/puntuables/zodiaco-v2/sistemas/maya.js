// ============================================================
// SISTEMA MAYA: el Tzolk'in de 260 días (13 tonos × 20 nawales)
// Se calcula contando días y usando el resto de la división.
// Punto de partida: el 21 de diciembre de 2012 fue 4 Ajpu (13.0.0.0.0),
// según la correlación GMT, la misma que siguen las guías mayas de Guatemala.
// ============================================================

const DIA_REFERENCIA_MAYA = 2456283;     // día juliano del 21 de diciembre de 2012
const INICIO_CUENTA_LARGA = 584283;      // día juliano del 13.0.0.0.0 anterior (3114 a. C.)

const RUMBOS = [
  { rumbo: "Este", color: "Rojo", elemento: "Fuego" },
  { rumbo: "Norte", color: "Blanco", elemento: "Aire" },
  { rumbo: "Oeste", color: "Negro", elemento: "Agua" },
  { rumbo: "Sur", color: "Amarillo", elemento: "Tierra" },
];

// nombre en k'iche', nombre en maya yucateco, símbolo y rasgo
const NAWALES = [
  { nombre: "Imox", yucateco: "Imix", simbolo: "Cocodrilo", rasgo: "El agua y el mundo interior. Persona muy intuitiva y sensible." },
  { nombre: "Iq'", yucateco: "Ik'", simbolo: "Viento", rasgo: "El aliento y la palabra. Comunicativa y cambiante." },
  { nombre: "Aq'ab'al", yucateco: "Ak'b'al", simbolo: "Noche y amanecer", rasgo: "El momento en que la noche se vuelve día. Trae comienzos." },
  { nombre: "K'at", yucateco: "K'an", simbolo: "Red", rasgo: "La red que recoge y une. Reúne a la gente y asume cargas." },
  { nombre: "Kan", yucateco: "Chikchan", simbolo: "Serpiente", rasgo: "La fuerza y la sabiduría. Energía difícil de ocultar." },
  { nombre: "Kame", yucateco: "Kimi", simbolo: "Muerte", rasgo: "Transformación y antepasados. Mira los cambios de frente." },
  { nombre: "Kej", yucateco: "Manik'", simbolo: "Venado", rasgo: "Sostiene las cuatro esquinas del mundo. Fuerte, de carácter líder." },
  { nombre: "Q'anil", yucateco: "Lamat", simbolo: "Semilla", rasgo: "La fertilidad y la abundancia. Hace crecer lo que toca." },
  { nombre: "Toj", yucateco: "Muluk", simbolo: "Ofrenda", rasgo: "El pago y la gratitud. Sabe devolver lo que recibe." },
  { nombre: "Tz'i'", yucateco: "Ok", simbolo: "Perro", rasgo: "La justicia y la lealtad. Le importa lo que es correcto." },
  { nombre: "B'atz'", yucateco: "Chuwen", simbolo: "Mono e hilo", rasgo: "El hilo del tiempo y las artes. Creativa y hábil." },
  { nombre: "E", yucateco: "Eb", simbolo: "Camino", rasgo: "El viaje y el destino. Siempre con algún rumbo por delante." },
  { nombre: "Aj", yucateco: "Ben", simbolo: "Caña", rasgo: "El hogar y la autoridad. Cuida de los suyos." },
  { nombre: "I'x", yucateco: "Ix", simbolo: "Jaguar", rasgo: "La Tierra y lo misterioso. Discreta y poderosa." },
  { nombre: "Tz'ikin", yucateco: "Men", simbolo: "Pájaro", rasgo: "La visión desde lo alto. Busca la prosperidad." },
  { nombre: "Ajmaq", yucateco: "Kib", simbolo: "Búho", rasgo: "El perdón y los antepasados. Sabe disculpar y disculparse." },
  { nombre: "No'j", yucateco: "Kaban", simbolo: "Pensamiento", rasgo: "Las ideas y el conocimiento. Le da vueltas a todo." },
  { nombre: "Tijax", yucateco: "Etz'nab", simbolo: "Obsidiana", rasgo: "El cuchillo que corta y sana. Directa, a veces cortante." },
  { nombre: "Kawoq", yucateco: "Kawak", simbolo: "Tormenta", rasgo: "La familia y la comunidad. Une a mucha gente." },
  { nombre: "Ajpu", yucateco: "Ajaw", simbolo: "Cerbatanero y Sol", rasgo: "El héroe del Popol Vuh. Luminosa y decidida." },
];

const maya = { pareja: null, vista: 0, ruedas: 0 };

function kinDe(fecha) {
  const dias = diaJuliano(fecha) - DIA_REFERENCIA_MAYA;
  return { tono: restoPositivo(dias + 3, 13) + 1, indice: restoPositivo(dias + 19, 20) };
}

function nombreKin(k) { return k.tono + " " + NAWALES[k.indice].nombre; }
function rumboDe(indice) { return RUMBOS[indice % 4]; }

// En la tradición k'iche', los números bajos son suaves y los altos, fuertes
function fuerzaTono(tono) { return tono <= 3 ? "suave" : tono <= 9 ? "equilibrada" : "fuerte"; }

// La trecena son 13 días seguidos. El día 1 es el que tiene tono 1.
function trecenaDe(fecha) {
  const inicio = sumarDias(fecha, 1 - kinDe(fecha).tono);
  return [...Array(13).keys()].map(function (n) { return sumarDias(inicio, n); });
}

// Cruz maya: el signo de destino está 8 días por delante y el de concepción, 8 por detrás
function nawalDestino(i) { return (i + 8) % 20; }
function nawalConcepcion(i) { return restoPositivo(i - 8, 20); }

function relacionNawales(a, b) {
  const d = restoPositivo(b - a, 20);
  if (d === 0) return { estrellas: 4, titulo: "El mismo nawal", texto: "Compartís energía y también tropiezos." };
  if (d === 8) return { estrellas: 5, titulo: "Es tu signo de destino", texto: "Según la cruz maya, hacia ahí camina tu vida." };
  if (d === 12) return { estrellas: 5, titulo: "Es tu signo de concepción", texto: "Según la cruz maya, de ahí viene tu historia." };
  if (d % 4 === 0) return { estrellas: 4, titulo: "El mismo rumbo", texto: "Los dos pertenecéis al " + rumboDe(a).rumbo + ": el mismo color y la misma dirección." };
  if (d % 4 === 2) return { estrellas: 2, titulo: "Rumbos opuestos", texto: "Direcciones contrarias: mucho que aprender y algún choque." };
  return { estrellas: 3, titulo: "Rumbos vecinos", texto: "Direcciones contiguas: ni apoyo especial ni roces." };
}

// Cuenta Larga: los días desde el inicio, en unidades de 144 000, 7200, 360, 20 y 1
function cuentaLarga(fecha) {
  let resto = diaJuliano(fecha) - INICIO_CUENTA_LARGA;
  return [144000, 7200, 360, 20, 1].map(function (u) {
    const n = Math.floor(resto / u);
    resto %= u;
    return n;
  });
}

// Número maya: puntos para las unidades, barras para los cincos y una concha para el cero
function numeroMaya(n) {
  if (n === 0) return `<svg class="numero-maya" viewBox="0 0 40 30" role="img" aria-label="cero"><ellipse cx="20" cy="15" rx="14" ry="8"/><path d="M8 13 Q20 22 32 13"/></svg>`;
  const barras = Math.floor(n / 5), puntos = n % 5;
  const alto = (puntos ? 12 : 0) + barras * 9 + 2;
  let dibujo = "";
  for (let i = 0; i < puntos; i++) dibujo += `<circle class="punto" cx="${20 + (i - (puntos - 1) / 2) * 9}" cy="5" r="3.4"/>`;
  for (let i = 0; i < barras; i++) dibujo += `<rect class="punto" x="4" y="${(puntos ? 11 : 1) + i * 9}" width="32" height="6" rx="1.5"/>`;
  return `<svg class="numero-maya" viewBox="0 0 40 ${alto}" role="img" aria-label="${n}">${dibujo}</svg>`;
}

// Dos ruedas que engranan: cada día avanza un diente en las dos
function ruedasDentadas(k) {
  const pieza = function (dientes, r, offset, cx, cy) {
    let d = "";
    for (let i = 0; i < dientes; i++) {
      const a = (i + offset) * 360 / dientes;
      d += `<rect class="diente" x="${cx + r - 6}" y="${cy - 4}" width="12" height="8" rx="1" transform="rotate(${a} ${cx} ${cy})"/>`;
    }
    return d;
  };
  // volteo: en la rueda grande el nawal elegido queda a la IZQUIERDA, media vuelta
  // más allá del punto de partida. Sin este giro extra se leería boca abajo.
  const etiquetas = function (lista, r, cx, cy, resaltar, volteo) {
    return lista.map(function (t, i) {
      const a = i * 360 / lista.length;
      return `<text class="etiqueta-rueda ${i === resaltar ? "activa" : ""}" text-anchor="middle" dominant-baseline="central" transform="rotate(${a} ${cx} ${cy}) translate(${cx + r} ${cy}) rotate(${volteo})">${t}</text>`;
    }).join("");
  };
  const tonos = [...Array(13).keys()].map(function (n) { return n + 1; });
  const giro13 = -(k.tono - 1) * 360 / 13;                 // el tono elegido queda en el punto de contacto (derecha)
  const giro20 = 180 - k.indice * 360 / 20;                // el nawal elegido queda a la izquierda de la rueda grande
  return `
    <svg class="ruedas" viewBox="0 0 372 224" role="img" aria-label="Rueda de 13 tonos engranada con la rueda de 20 nawales, en ${nombreKin(k)}">
      <g class="rueda-giro" style="transform: rotate(${giro13}deg); transform-origin: 80px 112px">
        <circle class="disco" cx="80" cy="112" r="65"/>${pieza(13, 65, 0, 80, 112)}${etiquetas(tonos, 44, 80, 112, k.tono - 1, 0)}
      </g>
      <g class="rueda-giro" style="transform: rotate(${giro20}deg); transform-origin: 245px 112px">
        <circle class="disco" cx="245" cy="112" r="100"/>${pieza(20, 100, 0.5, 245, 112)}${etiquetas(NAWALES.map(function (n) { return n.nombre; }), 76, 245, 112, k.indice, 180)}
      </g>
    </svg>`;
}

function fichaKin(fecha) {
  const k = kinDe(fecha), n = NAWALES[k.indice], r = rumboDe(k.indice);
  return `<p>${n.rasgo}</p>
    <dl class="datos">
      <div><dt>Tono</dt><dd>${k.tono} (fuerza ${fuerzaTono(k.tono)})</dd></div>
      <div><dt>Símbolo</dt><dd>${n.simbolo}</dd></div>
      <div><dt>Rumbo</dt><dd>${r.rumbo}, ${r.color.toLowerCase()}</dd></div>
    </dl>`;
}

Object.assign(GLOSARIO, {
  nawal: "El espíritu de cada día, en la tradición maya. Hay 20 y se repiten en bucle.",
  kin: "«Día» o «Sol» en maya. Es la combinación de un tono y un nawal.",
  trecena: "Un grupo de 13 días seguidos, del tono 1 al 13.",
  cuentalarga: "La cuenta maya de los días pasados desde el año 3114 a. C.",
  cruzmaya: "Tu nawal en el centro, con el signo de concepción 8 días antes y el de destino 8 días después.",
});

LAMINAS.maya = {
  resultado: function (fecha) {
    const k = kinDe(fecha);
    return { titulo: nombreKin(k), linea: NAWALES[k.indice].simbolo + " · " + rumboDe(k.indice).rumbo };
  },

  secciones: {
    signo: {
      pintar: function (ctx) {
        const k = kinDe(ctx.fecha), n = NAWALES[k.indice], r = rumboDe(k.indice);
        return `
          <div class="fila-numero">${numeroMaya(k.tono)}<p>Tu ${termino("kin", "kin")} es <strong>${nombreKin(k)}</strong>. ${n.rasgo}</p></div>
          ${fichaDatos([
            ["Tono", k.tono + " (fuerza " + fuerzaTono(k.tono) + ")"],
            [termino("nawal", "Nawal"), n.nombre],
            ["En maya yucateco", n.yucateco],
            ["Símbolo", n.simbolo],
            ["Rumbo", r.rumbo],
            ["Color", r.color],
          ])}
          <p class="nota-ejemplo">Calculado con la correlación GMT (584283), la que siguen hoy las guías mayas de Guatemala.</p>`;
      },
    },

    pronostico: {
      pintar: function () {
        return `
          ${segmentado("vista", ["Hoy", "Trecena"], maya.vista)}
          <div class="energia" aria-live="polite"></div>
          <p class="nota-ejemplo">Se calcula sin internet, contando días. Es una tradición espiritual, no una predicción.</p>`;
      },
      montar: function (zona, ctx) {
        const caja = zona.querySelector(".energia");
        const yo = kinDe(ctx.fecha);
        function pintar() {
          const hoy = fechaHoy(), k = kinDe(hoy);
          if (maya.vista === 0) {
            const r = relacionNawales(yo.indice, k.indice);
            caja.innerHTML = `
              <div class="fila-numero">${numeroMaya(k.tono)}<p class="luna-destacada">Hoy es <strong>${nombreKin(k)}</strong>, de energía ${fuerzaTono(k.tono)}.</p></div>
              <p>${NAWALES[k.indice].rasgo}</p>
              <p>Con tu nawal: <strong>${r.titulo}</strong>. ${r.texto}</p>`;
          } else {
            const dias = trecenaDe(hoy);
            caja.innerHTML = `<p>Estamos en la ${termino("trecena", "trecena")} de <strong>${NAWALES[kinDe(dias[0]).indice].nombre}</strong>.</p>
              ${tiraDias(dias.map(function (f) { const x = kinDe(f); return { fecha: f, arriba: x.tono, abajo: NAWALES[x.indice].nombre }; })).replace("tira-dias", "tira-dias tira-dias--13")}`;
            prepararTerminos(caja);
          }
        }
        pintar();
        zona.addEventListener("click", function (e) {
          const b = e.target.closest("[data-vista]");
          if (!b) return;
          maya.vista = Number(b.dataset.vista);
          moverSegmentado(b.parentElement, maya.vista);
          fundir(caja, pintar);
        });
      },
    },

    ranking: seccionRanking({
      estado: maya,
      filas: function (ctx) {
        const yo = kinDe(ctx.fecha).indice;
        return proximosDias().map(function (f) {
          const k = kinDe(f);
          return { id: f, nombre: diaCorto(f), valor: relacionNawales(yo, k.indice).estrellas * 2 };
        });
      },
      tuyo: function () { return fechaHoy(); },
      nota: function () { return `Los 7 próximos días, según la relación de su nawal con el tuyo en la ${termino("cruzmaya", "cruz maya")}. La nota es un cálculo de la app. La fila resaltada es hoy.`; },
      ficha: function (id, ctx) {
        const k = kinDe(id), r = relacionNawales(kinDe(ctx.fecha).indice, k.indice);
        return { titulo: diaCorto(id) + " · " + nombreKin(k), pareja: k.indice, html: fichaKin(id) + `<p>Con tu nawal: <strong>${r.titulo}</strong>. ${r.texto}</p>` };
      },
    }),

    compatibilidad: seccionAfinidad({
      estado: maya,
      items: NAWALES,
      columnas: 7,
      yo: function (fecha) { return kinDe(fecha).indice; },
      deFecha: function (fecha) { return kinDe(fecha).indice; },
      calcular: relacionNawales,
      intro: "Escribe otra fecha o elige un nawal. La nota sale de la cruz maya y de los cuatro rumbos.",
      nota: "Cada comunidad lee la cruz a su manera. Aquí se usan los signos de concepción y destino, y los cuatro rumbos.",
    }),

    amuletos: {
      pintar: function (ctx) {
        const k = kinDe(ctx.fecha), n = NAWALES[k.indice], r = rumboDe(k.indice);
        return tablaAmuletos([
          ["Símbolo", n.simbolo],
          ["Color", r.color],
          ["Rumbo", r.rumbo],
          ["Elemento", r.elemento],
          ["Destino", NAWALES[nawalDestino(k.indice)].nombre],
          ["Concepción", NAWALES[nawalConcepcion(k.indice)].nombre],
        ], "El color y el rumbo se reparten en bucle de cuatro. El elemento es una asociación popular y cambia según la comunidad.");
      },
    },

    curiosidades: {
      pintar: function (ctx) {
        return tarjetasSaberMas([
          { titulo: "Por qué 260", texto: "Nadie lo sabe con certeza. Se parece al tiempo de un embarazo y es 13 × 20, los dos números sagrados." },
          { titulo: "El fin del mundo", texto: "El 21 de diciembre de 2012 terminó un ciclo de la Cuenta Larga, como cuando un cuentakilómetros llega a cero. Nada más." },
          { titulo: "El cero maya", texto: "Lo escribían con una concha, siglos antes de que el cero se extendiera por Europa." },
          { titulo: "Sigue vivo", texto: "En Guatemala, las guías espirituales llamadas ajq'ij llevan esta cuenta sin haberla interrumpido." },
          { titulo: "Códice de Dresde", texto: "Uno de los pocos libros mayas que se conservan. Tiene tablas para predecir eclipses y los movimientos de Venus." },
          { titulo: "Otra cuenta, el Haab", texto: "Junto al Tzolk'in usaban un año de 365 días. Combinados, tardan 52 años en repetirse." },
        ]);
      },
    },

    extra: {
      pintar: function (ctx) {
        const k = kinDe(ctx.fecha);
        const cuenta = cuentaLarga(ctx.fecha);
        const unidades = ["Baktun", "Katun", "Tun", "Winal", "Kin"];
        const columnas = cuenta.map(function (n, i) {
          return `<li>${numeroMaya(n)}<span>${n}</span><small>${unidades[i]}</small></li>`;
        }).join("");
        return `
          <div class="fila-botones">${segmentado("ruedas", ["Tu kin", "Hoy"], maya.ruedas)}<span class="kin-ruedas luna-destacada"></span></div>
          <div class="carta-fila">
            <div class="hueco-ruedas">${ruedasDentadas(maya.ruedas === 0 ? k : kinDe(fechaHoy()))}</div>
            <div class="carta-texto">
              <h2 class="titulo-seccion">Tu ${termino("cuentalarga", "Cuenta Larga")}</h2>
              <ol class="cuenta-larga">${columnas}</ol>
              <p class="nota-ejemplo">${cuenta.join(".")}: los días pasados desde el 11 de agosto de 3114 a. C.</p>
            </div>
          </div>`;
      },
      montar: function (zona, ctx) {
        const texto = zona.querySelector(".kin-ruedas");
        function dato() { return maya.ruedas === 0 ? kinDe(ctx.fecha) : kinDe(fechaHoy()); }
        function poner() { texto.innerHTML = `<strong>${nombreKin(dato())}</strong>`; }
        poner();
        zona.addEventListener("click", function (e) {
          const b = e.target.closest("[data-ruedas]");
          if (!b) return;
          maya.ruedas = Number(b.dataset.ruedas);
          moverSegmentado(b.parentElement, maya.ruedas);
          // Se cambia el giro de las ruedas sin volver a dibujarlas: así se ve la transición CSS
          const k = dato();
          const grupos = zona.querySelectorAll(".rueda-giro");
          grupos[0].style.transform = `rotate(${-(k.tono - 1) * 360 / 13}deg)`;
          grupos[1].style.transform = `rotate(${180 - k.indice * 360 / 20}deg)`;
          grupos[0].querySelectorAll(".etiqueta-rueda").forEach(function (t, i) { t.classList.toggle("activa", i === k.tono - 1); });
          grupos[1].querySelectorAll(".etiqueta-rueda").forEach(function (t, i) { t.classList.toggle("activa", i === k.indice); });
          poner();
        });
      },
    },
  },
};
