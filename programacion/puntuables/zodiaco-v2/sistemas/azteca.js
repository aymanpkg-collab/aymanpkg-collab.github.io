// ============================================================
// SISTEMA AZTECA: el Tonalpohualli de 260 días
// Usa la misma cuenta que el maya (comprobado: el 13 de agosto de
// 1521 juliano, la caída de Tenochtitlan, da 1 Cóatl).
// Los augurios son los del libro 4 del Códice Florentino (Sahagún).
// ============================================================

// patron = deidad protectora del signo. rumbo: se reparte en bucle de cuatro.
const SIGNOS_AZTECAS = [
  { nombre: "Cipactli", significa: "Caimán", patron: "Tonacatecuhtli" },
  { nombre: "Ehécatl", significa: "Viento", patron: "Quetzalcóatl" },
  { nombre: "Calli", significa: "Casa", patron: "Tepeyóllotl" },
  { nombre: "Cuetzpalin", significa: "Lagartija", patron: "Huehuecóyotl" },
  { nombre: "Cóatl", significa: "Serpiente", patron: "Chalchiuhtlicue" },
  { nombre: "Miquiztli", significa: "Muerte", patron: "Tecuciztécatl" },
  { nombre: "Mázatl", significa: "Venado", patron: "Tláloc" },
  { nombre: "Tochtli", significa: "Conejo", patron: "Mayáhuel" },
  { nombre: "Atl", significa: "Agua", patron: "Xiuhtecuhtli" },
  { nombre: "Itzcuintli", significa: "Perro", patron: "Mictlantecuhtli" },
  { nombre: "Ozomatli", significa: "Mono", patron: "Xochipilli" },
  { nombre: "Malinalli", significa: "Hierba", patron: "Patécatl" },
  { nombre: "Ácatl", significa: "Caña", patron: "Tezcatlipoca" },
  { nombre: "Océlotl", significa: "Jaguar", patron: "Tlazoltéotl" },
  { nombre: "Cuauhtli", significa: "Águila", patron: "Xipe Tótec" },
  { nombre: "Cozcacuauhtli", significa: "Buitre", patron: "Itzpapálotl" },
  { nombre: "Ollin", significa: "Movimiento", patron: "Xólotl" },
  { nombre: "Técpatl", significa: "Pedernal", patron: "Chalchiuhtotolin" },
  { nombre: "Quiáhuitl", significa: "Lluvia", patron: "Tonatiuh" },
  { nombre: "Xóchitl", significa: "Flor", patron: "Xochiquétzal" },
];

const RUMBOS_AZTECAS = [
  { rumbo: "Este", color: "Rojo" },
  { rumbo: "Norte", color: "Negro" },
  { rumbo: "Oeste", color: "Blanco" },
  { rumbo: "Sur", color: "Azul" },
];

const SENORES_NOCHE = ["Xiuhtecuhtli", "Itztli", "Piltzintecuhtli", "Centéotl", "Mictlantecuhtli", "Chalchiuhtlicue", "Tlazoltéotl", "Tepeyóllotl", "Tláloc"];

// Qué dice Sahagún de cada trecena, según el signo con el que empieza.
// 2 buena, 0 mala, 1 indiferente o sin veredicto claro en el título del capítulo.
const AUGURIO_TRECENA = {
  "Cipactli": 2, "Mázatl": 2, "Miquiztli": 2, "Cóatl": 2,
  "Océlotl": 0, "Ácatl": 0, "Quiáhuitl": 0, "Malinalli": 0, "Ehécatl": 0,
};
const NOMBRE_AUGURIO = ["Desfavorable", "Sin veredicto", "Favorable"];
const VALOR_AUGURIO = [2, 5, 8];

const azteca = { pareja: null, vista: 0 };

// Misma cuenta que el Tzolk'in (kinDe está en maya.js)
function tonalDe(fecha) {
  const k = kinDe(fecha);
  return { numero: k.tono, indice: k.indice, signo: SIGNOS_AZTECAS[k.indice] };
}
function nombreTonal(t) { return t.numero + " " + t.signo.nombre; }
function rumboAzteca(i) { return RUMBOS_AZTECAS[i % 4]; }

// El primer día de la trecena en la que cae una fecha
function primeroTrecena(fecha) { return sumarDias(fecha, 1 - tonalDe(fecha).numero); }
function augurioDe(fecha) {
  const abre = tonalDe(primeroTrecena(fecha)).signo;
  const nivel = AUGURIO_TRECENA[abre.nombre];
  return { abre: abre, nivel: nivel === undefined ? 1 : nivel };
}

// Los nueve Señores de la Noche se turnan cada día y la serie se reinicia en cada cuenta de 260
function senorDeLaNoche(fecha) {
  const k = kinDe(fecha);
  // ¿Qué día de los 260 es? Se prueba uno a uno hasta dar con el que tiene ese número y ese signo.
  let dia = 0;
  while ((dia % 13) + 1 !== k.tono || dia % 20 !== k.indice) dia++;
  return { dia: dia + 1, nombre: SENORES_NOCHE[dia % 9], numero: (dia % 9) + 1 };
}

function relacionAzteca(a, b) {
  const d = restoPositivo(b - a, 20);
  if (d === 0) return { estrellas: 4, titulo: "El mismo signo", texto: "Mismo signo y misma deidad protectora." };
  if (d % 4 === 0) return { estrellas: 5, titulo: "El mismo rumbo", texto: "Los dos pertenecéis al " + rumboAzteca(a).rumbo + ", bajo el color " + rumboAzteca(a).color.toLowerCase() + "." };
  if (d % 4 === 2) return { estrellas: 2, titulo: "Rumbos opuestos", texto: "Direcciones contrarias del mundo mexica." };
  return { estrellas: 3, titulo: "Rumbos vecinos", texto: "Direcciones contiguas: sin nada especial." };
}

function puntosAzteca(n) {
  const puntos = [...Array(n).keys()].map(function () { return `<span></span>`; }).join("");
  return `<span class="puntos-azteca" role="img" aria-label="${n}">${puntos}</span>`;
}

// La rueda de los 20 signos, con el tuyo resaltado
function ruedaSignos(indice, numero) {
  const sectores = SIGNOS_AZTECAS.map(function (s, i) {
    const a = i * 18 - 90;
    return `<g transform="rotate(${a} 150 150)">
      <rect class="sector-azteca ${i === indice ? "activo" : ""}" x="208" y="141" width="86" height="18" rx="2"/>
      <text class="texto-sector ${i === indice ? "activo" : ""}" x="251" y="150" text-anchor="middle" dominant-baseline="central">${s.nombre}</text>
    </g>`;
  }).join("");
  return `
    <svg class="rueda-azteca" viewBox="0 0 300 300" role="img" aria-label="Rueda de los 20 signos, con ${SIGNOS_AZTECAS[indice].nombre} resaltado">
      <circle class="aro-azteca" cx="150" cy="150" r="52"/>
      ${sectores}
      <text class="centro-azteca" x="150" y="150" text-anchor="middle" dominant-baseline="central">${numero}</text>
    </svg>`;
}

function fichaTonal(fecha) {
  const t = tonalDe(fecha), a = augurioDe(fecha);
  return `<dl class="datos">
      <div><dt>Significa</dt><dd>${t.signo.significa}</dd></div>
      <div><dt>Deidad</dt><dd>${t.signo.patron}</dd></div>
      <div><dt>Trecena</dt><dd>1 ${a.abre.nombre}</dd></div>
      <div><dt>Augurio</dt><dd>${NOMBRE_AUGURIO[a.nivel]}</dd></div>
    </dl>`;
}

Object.assign(GLOSARIO, {
  tonalpohualli: "«La cuenta de los días»: 13 números combinados con 20 signos, 260 días en total.",
  sahagun: "Fray Bernardino de Sahagún recopiló con informantes nahuas el Códice Florentino en el siglo XVI.",
  senornoche: "Nueve deidades que se turnan, una por noche. La serie vuelve a empezar en cada cuenta de 260 días.",
  tonalpouhqui: "El especialista que leía el libro de los días para aconsejar sobre nacimientos y fechas.",
});

LAMINAS.azteca = {
  resultado: function (fecha) {
    const t = tonalDe(fecha);
    return { titulo: nombreTonal(t), linea: t.signo.significa + " · " + t.signo.patron };
  },

  secciones: {
    signo: {
      pintar: function (ctx) {
        const t = tonalDe(ctx.fecha), r = rumboAzteca(t.indice), a = augurioDe(ctx.fecha);
        return `
          <div class="fila-numero">${puntosAzteca(t.numero)}<p>Naciste en <strong>${nombreTonal(t)}</strong>, un día de ${t.signo.significa.toLowerCase()} en el ${termino("tonalpohualli", "tonalpohualli")}.</p></div>
          ${fichaDatos([
            ["Número", t.numero],
            ["Signo", t.signo.nombre + " (" + t.signo.significa + ")"],
            ["Deidad", t.signo.patron],
            ["Rumbo", r.rumbo],
            ["Color", r.color],
            ["Tu trecena", "1 " + a.abre.nombre + " · " + NOMBRE_AUGURIO[a.nivel].toLowerCase()],
          ])}`;
      },
    },

    pronostico: {
      pintar: function () {
        return `
          ${segmentado("vista", ["Hoy", "Trecena"], azteca.vista)}
          <div class="augurio" aria-live="polite"></div>
          <p class="nota-ejemplo">Augurio según los títulos del libro 4 de ${termino("sahagun", "Sahagún")}. Se calcula sin internet.</p>`;
      },
      montar: function (zona) {
        const caja = zona.querySelector(".augurio");
        function pintar() {
          const hoy = fechaHoy(), t = tonalDe(hoy), a = augurioDe(hoy);
          if (azteca.vista === 0) {
            const n = senorDeLaNoche(hoy);
            caja.innerHTML = `
              <div class="fila-numero">${puntosAzteca(t.numero)}<p class="luna-destacada">Hoy es <strong>${nombreTonal(t)}</strong>.</p></div>
              ${fichaDatos([
                ["Significa", t.signo.significa],
                ["Deidad del día", t.signo.patron],
                ["Trecena", "1 " + a.abre.nombre],
                ["Augurio", NOMBRE_AUGURIO[a.nivel]],
                ["Señor de la noche", n.nombre],
                ["Rumbo", rumboAzteca(t.indice).rumbo],
              ])}`;
          } else {
            const inicio = primeroTrecena(hoy);
            const dias = [...Array(13).keys()].map(function (n) { return sumarDias(inicio, n); });
            caja.innerHTML = `<p>Estamos en la trecena <strong>1 ${a.abre.nombre}</strong>: ${NOMBRE_AUGURIO[a.nivel].toLowerCase()}.</p>
              ${tiraDias(dias.map(function (f) { const x = tonalDe(f); return { fecha: f, arriba: x.numero, abajo: x.signo.nombre }; })).replace("tira-dias", "tira-dias tira-dias--13")}`;
          }
          prepararTerminos(caja);
        }
        pintar();
        zona.addEventListener("click", function (e) {
          const b = e.target.closest("[data-vista]");
          if (!b) return;
          azteca.vista = Number(b.dataset.vista);
          moverSegmentado(b.parentElement, azteca.vista);
          fundir(caja, pintar);
        });
      },
    },

    ranking: seccionRanking({
      estado: azteca,
      filas: function (ctx) {
        const yo = tonalDe(ctx.fecha).indice;
        return proximosDias().map(function (f) {
          const t = tonalDe(f);
          const mismoRumbo = restoPositivo(t.indice - yo, 4) === 0;
          return { id: f, nombre: diaCorto(f), valor: VALOR_AUGURIO[augurioDe(f).nivel] + (mismoRumbo ? 1 : 0) };
        });
      },
      tuyo: function () { return fechaHoy(); },
      nota: function () { return "Los 7 próximos días, según el augurio de su trecena. La app suma un punto si el día tiene tu rumbo. Esa suma no es tradición. La fila resaltada es hoy."; },
      ficha: function (id) {
        const t = tonalDe(id);
        return { titulo: diaCorto(id) + " · " + nombreTonal(t), pareja: t.indice, html: fichaTonal(id) };
      },
    }),

    compatibilidad: seccionAfinidad({
      estado: azteca,
      items: SIGNOS_AZTECAS,
      columnas: 7,
      yo: function (fecha) { return tonalDe(fecha).indice; },
      deFecha: function (fecha) { return tonalDe(fecha).indice; },
      calcular: relacionAzteca,
      intro: "Escribe otra fecha o elige un signo. La nota compara el rumbo y el color de los dos.",
      nota: "No se conserva una regla mexica de pareja: esta comparación de rumbos es una simplificación de la app.",
    }),

    amuletos: {
      pintar: function (ctx) {
        const t = tonalDe(ctx.fecha), r = rumboAzteca(t.indice), n = senorDeLaNoche(ctx.fecha);
        return tablaAmuletos([
          ["Deidad", t.signo.patron],
          ["Rumbo", r.rumbo],
          ["Color", r.color],
          ["Señor de la noche", n.nombre],
          ["Símbolo", t.signo.significa],
          ["Número", t.numero],
        ], "El color de cada rumbo cambia según la fuente. Aquí se usa el reparto de los cuatro Tezcatlipocas.");
      },
    },

    curiosidades: {
      pintar: function () {
        return tarjetasSaberMas([
          { titulo: "El libro de los días", texto: "El tonalámatl era un libro pintado. Un especialista, el tonalpouhqui, lo leía al nacer un niño." },
          { titulo: "Códice Borgia", texto: "Uno de los pocos manuscritos anteriores a la conquista. Está en la Biblioteca Vaticana y dedica páginas a los 20 signos." },
          { titulo: "Sahagún", texto: "Reunió en el siglo XVI este saber con informantes nahuas. El libro 4 del Códice Florentino trata solo de los días." },
          { titulo: "Cambiar el destino", texto: "Si un niño nacía en mal día, podían esperar a uno mejor para bautizarlo, y así mejorar su suerte." },
          { titulo: "El Fuego Nuevo", texto: "Cada 52 años apagaban todos los fuegos y encendían uno nuevo. La última ceremonia se hizo en 1507." },
          { titulo: "La Piedra del Sol", texto: "Apareció en 1790 en Ciudad de México. Aunque la llamen calendario, es un monumento al Sol, con los 20 signos tallados." },
        ]);
      },
    },

    extra: {
      pintar: function (ctx) {
        const t = tonalDe(ctx.fecha), n = senorDeLaNoche(ctx.fecha);
        return `
          <div class="carta-fila">
            ${ruedaSignos(t.indice, t.numero)}
            <div class="carta-texto">
              <h2 class="titulo-seccion">Tu ${termino("senornoche", "Señor de la Noche")}</h2>
              <p class="luna-destacada"><strong>${n.nombre}</strong></p>
              <p>Es el señor número ${n.numero} de nueve. Tu día fue el ${n.dia} de los 260 de la cuenta.</p>
              <div class="fila-numero">${puntosAzteca(t.numero)}<p>El número se escribía solo con puntos: los mexicas no usaban la barra de los mayas.</p></div>
              <p class="nota-ejemplo">En los códices, el último día de la cuenta se ajusta para que la serie vuelva a empezar. Aquí se reinicia sin más.</p>
            </div>
          </div>`;
      },
    },
  },
};
