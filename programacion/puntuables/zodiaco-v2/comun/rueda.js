// ============================================================
// EL ASTROLABIO (rueda reutilizable)
// Dibuja en SVG un astrolabio con tres piezas, como el de verdad:
//   1. La MADRE (fija): borde y escalas grabadas (calendario, zodiaco...).
//   2. La ALIDADA: una regla que gira hasta una fecha (opcional).
//   3. La RED: la pieza calada con un medallón por sector. Gira para
//      dejar el sector elegido bajo el índice de arriba, y los
//      medallones se mantienen derechos mientras gira (como una noria).
//
// Uso:
//   const rueda = crearRueda(contenedor, {
//     etiqueta: "Astrolabio",
//     sectores: [ { etiqueta: "Maya", icono: "<path .../>", desde: 0, hasta: 45 }, ... ],
//     escalas:  [ { interior: 150, exterior: 172, divisiones: [0, 30, ...],
//                   rayitas: [...], marcas: [ { texto: "Aries", angulo: 15 } ] } ],
//     alidada: true,
//     alElegir: function (indice) { ... },
//   });
//   rueda.marcar(3);       // resalta el medallón 3
//   rueda.girarA(105);     // deja el ángulo 105° bajo el índice
//   rueda.alidadaA(4);     // apunta la alidada al ángulo 4°
// ============================================================

const SVG_NS = "http://www.w3.org/2000/svg";
const CENTRO = 200;          // el dibujo mide 400 x 400 unidades
const RADIO_RED = 112;       // círculo por el que van los medallones
const RADIO_CUBO = 76;       // círculo central (el "cubo")

// Ángulo (0° = arriba, en el sentido del reloj) y radio -> punto x, y.
// Trigonometría: coseno para x, seno para y.
function puntoEnRueda(radio, grados) {
  const radianes = (grados - 90) * Math.PI / 180;
  return { x: CENTRO + radio * Math.cos(radianes), y: CENTRO + radio * Math.sin(radianes) };
}

function crearSvg(nombre, atributos) {
  const elemento = document.createElementNS(SVG_NS, nombre);
  for (const clave in atributos) elemento.setAttribute(clave, atributos[clave]);
  return elemento;
}

function linea(padre, radio1, radio2, angulo, clase) {
  const a = puntoEnRueda(radio1, angulo);
  const b = puntoEnRueda(radio2, angulo);
  padre.appendChild(crearSvg("line", { x1: a.x, y1: a.y, x2: b.x, y2: b.y, class: clase }));
}

// Una escala grabada en la madre: dos círculos, divisiones, rayitas y textos
function dibujarEscala(padre, escala) {
  const grupo = crearSvg("g", { class: "rueda-escala" });
  grupo.appendChild(crearSvg("circle", { cx: CENTRO, cy: CENTRO, r: escala.exterior, class: "rueda-trazo" }));
  grupo.appendChild(crearSvg("circle", { cx: CENTRO, cy: CENTRO, r: escala.interior, class: "rueda-trazo" }));

  (escala.divisiones || []).forEach(function (angulo) {
    linea(grupo, escala.interior, escala.exterior, angulo, "rueda-trazo");
  });
  (escala.rayitas || []).forEach(function (angulo) {
    linea(grupo, escala.exterior - 5, escala.exterior, angulo, "rueda-trazo fino");
  });
  (escala.marcas || []).forEach(function (marca) {
    const radio = (escala.interior + escala.exterior) / 2;
    const p = puntoEnRueda(radio, marca.angulo);
    // La madre no gira: en la mitad de abajo damos la vuelta al texto para que se lea
    const angulo = ((marca.angulo % 360) + 360) % 360;
    const giro = angulo > 90 && angulo < 270 ? angulo + 180 : angulo;
    const texto = crearSvg("text", { x: p.x, y: p.y, class: "rueda-grabado", transform: `rotate(${giro} ${p.x} ${p.y})` });
    texto.textContent = marca.texto;
    grupo.appendChild(texto);
  });
  padre.appendChild(grupo);
}

function crearRueda(contenedor, opciones) {
  const svg = crearSvg("svg", { viewBox: "0 0 400 400", class: "rueda-disco", role: "group", "aria-label": opciones.etiqueta || "Astrolabio" });

  // ---------- 1. La madre (fija) ----------
  const madre = crearSvg("g", { class: "rueda-madre" });
  madre.appendChild(crearSvg("circle", { cx: CENTRO, cy: CENTRO, r: 197, class: "rueda-borde" }));
  (opciones.escalas || []).forEach(function (escala) { dibujarEscala(madre, escala); });
  svg.appendChild(madre);

  // ---------- 2. La alidada (opcional) ----------
  let alidada = null;
  if (opciones.alidada) {
    alidada = crearSvg("g", { class: "rueda-alidada" });
    alidada.appendChild(crearSvg("line", { x1: CENTRO, y1: CENTRO, x2: CENTRO, y2: 4, class: "regla" }));
    alidada.appendChild(crearSvg("rect", { x: CENTRO - 4, y: 30, width: 8, height: 14, class: "pinula" }));  // la mirilla
    svg.appendChild(alidada);
  }

  // ---------- 3. La red con los medallones ----------
  const red = crearSvg("g", { class: "rueda-red" });
  red.appendChild(crearSvg("circle", { cx: CENTRO, cy: CENTRO, r: RADIO_RED, class: "rueda-aro" }));
  red.appendChild(crearSvg("circle", { cx: CENTRO, cy: CENTRO, r: RADIO_CUBO, class: "rueda-aro" }));

  const total = opciones.sectores.length;
  const radioMedallon = Math.min(24, (2 * Math.PI * RADIO_RED / total) * 0.28);
  const grupos = [];

  opciones.sectores.forEach(function (sector, indice) {
    const medio = (sector.desde + sector.hasta) / 2;
    const p = puntoEnRueda(RADIO_RED, medio);

    // radio que une el cubo con el medallón
    linea(red, RADIO_CUBO, RADIO_RED - radioMedallon, medio, "rueda-radio");

    const grupo = crearSvg("g", { class: "rueda-sector", transform: `translate(${p.x} ${p.y})`, tabindex: "0", role: "button", "aria-label": sector.etiqueta });
    // El contenido gira al revés que la red, así siempre queda derecho
    const contenido = crearSvg("g", { class: "rueda-contenido" });
    contenido.appendChild(crearSvg("circle", { r: radioMedallon + 6, class: "rueda-zona" }));   // zona invisible para pulsar
    contenido.appendChild(crearSvg("circle", { r: radioMedallon, class: "rueda-medallon" }));
    const tam = radioMedallon * 1.15;
    const icono = crearSvg("svg", { x: -tam / 2, y: -tam / 2, width: tam, height: tam, viewBox: "0 0 24 24", class: "icono" });
    icono.innerHTML = sector.icono || "";
    contenido.appendChild(icono);
    // El nombre no se escribe en el medallón (lo enseña el cubo central):
    // sale como aviso al pasar el ratón por encima
    const aviso = crearSvg("title", {});
    aviso.textContent = sector.etiqueta;
    grupo.appendChild(aviso);
    grupo.appendChild(contenido);

    if (opciones.alElegir) {
      grupo.addEventListener("click", function () { opciones.alElegir(indice); });
      grupo.addEventListener("keydown", function (evento) {
        if (evento.key === "Enter" || evento.key === " ") {
          evento.preventDefault();          // que el espacio no haga scroll
          opciones.alElegir(indice);
        }
      });
    }
    red.appendChild(grupo);
    grupos.push(grupo);
  });
  svg.appendChild(red);

  // ---------- 4. El índice fijo de arriba ----------
  const yIndice = CENTRO - RADIO_RED - radioMedallon - 3;
  svg.appendChild(crearSvg("path", { d: `M ${CENTRO - 7} ${yIndice - 12} L ${CENTRO + 7} ${yIndice - 12} L ${CENTRO} ${yIndice} Z`, class: "rueda-indice" }));

  contenedor.appendChild(svg);

  // Para girar siempre por el camino más corto (regla de Emil Kowalski)
  let giroRed = 0;
  let giroAlidada = 0;
  function caminoCorto(actual, objetivo) {
    const diferencia = ((objetivo - actual) % 360 + 540) % 360 - 180;   // entre -180 y 180
    return actual + diferencia;
  }

  return {
    girarA: function (grados) {
      giroRed = caminoCorto(giroRed, -grados);
      red.style.setProperty("--giro", giroRed + "deg");
    },
    alidadaA: function (grados) {
      if (!alidada) return;
      giroAlidada = caminoCorto(giroAlidada, grados);
      alidada.style.setProperty("--giro-alidada", giroAlidada + "deg");
    },
    marcar: function (indiceElegido) {
      grupos.forEach(function (grupo, indice) {
        const elegido = indice === indiceElegido;
        grupo.classList.toggle("activo", elegido);
        grupo.setAttribute("aria-pressed", elegido);
      });
    },
  };
}
