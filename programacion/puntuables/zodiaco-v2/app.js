// ============================================================
// ZODIACO V2: LA APP (web de una sola página)
// Une todas las piezas:
//   1. el astrolabio (comun/rueda.js)
//   2. la fecha (comun/fecha.js y comun/campo-fecha.js)
//   3. la ruta: lo que va detrás de # dice qué se ve
//        ""  o  #inicio   -> portada (eliges un cielo)
//        #maya/ranking    -> lámina maya, sección Ranking
//   4. la portada y la lámina, con sus transiciones
//   5. las ventanas emergentes (comun/emergentes.js)
// Cada sistema pone su contenido en LAMINAS (sistemas/<clave>.js).
// ============================================================

const FECHA_EJEMPLO = "1990-03-25";
const GRADOS_SISTEMA = 360 / SISTEMAS.length;      // 8 sistemas -> 45° cada uno

// Las 7 secciones son LAS MISMAS en los 8 sistemas: al cambiar de
// sistema te quedas en la misma sección (por ejemplo, en el ranking).
const SECCIONES = [
  { clave: "signo", nombre: "Tu signo" },
  { clave: "pronostico", nombre: "Pronóstico" },
  { clave: "ranking", nombre: "Ranking" },
  { clave: "compatibilidad", nombre: "Afinidad" },
  { clave: "amuletos", nombre: "Amuletos" },
  { clave: "curiosidades", nombre: "Saber más" },
  { clave: "extra", nombre: "Extra" },
];

let fecha = leerFecha();                  // "" si nunca se ha guardado una
const estado = { vista: "portada", sistema: 0, seccion: 0 };

const app = document.querySelector(".app");
const portada = document.getElementById("portada");
const lamina = document.getElementById("lamina");
const cabeza = document.getElementById("cabeza");
const seccion = document.getElementById("seccion");
const escena = document.querySelector(".escena");
const pista = document.getElementById("pestanas");
const hoja = document.getElementById("hoja");
const modal = document.getElementById("modal");

function fechaActual() { return fecha || FECHA_EJEMPLO; }

// Iconos SVG en los botones de cerrar y en "volver"
document.querySelectorAll("[data-cerrar]").forEach(function (b) { b.innerHTML = TRAZOS.cerrar; });
document.getElementById("marca-flecha").innerHTML = TRAZOS.volver;
prepararDialogo(hoja);
prepararDialogo(modal);

// ============================================================
// 1. EL ASTROLABIO
// ============================================================
const divisionesMes = [], rayitasDias = [], nombresMes = [];
for (let mes = 1; mes <= 12; mes++) {
  divisionesMes.push(anguloDelAnio(mes, 1));
  for (let dia = 6; dia <= 26; dia += 5) rayitasDias.push(anguloDelAnio(mes, dia));
  nombresMes.push({ texto: NOMBRES_MES[mes - 1].slice(0, 3).toUpperCase(), angulo: anguloDelAnio(mes, 15) });
}

const rueda = crearRueda(document.getElementById("rueda"), {
  etiqueta: "Astrolabio: elige un sistema zodiacal",
  escalas: [
    { interior: 172, exterior: 194, divisiones: divisionesMes, rayitas: rayitasDias, marcas: nombresMes },
    { interior: 150, exterior: 172, divisiones: SIGNOS.map(function (_, i) { return i * 30; }),
      marcas: SIGNOS.map(function (s, i) { return { texto: s.nombre.toUpperCase(), angulo: i * 30 + 15 }; }) },
  ],
  alidada: true,
  sectores: SISTEMAS.map(function (s, i) {
    return { etiqueta: s.nombre, icono: ICONOS[s.clave], desde: i * GRADOS_SISTEMA, hasta: (i + 1) * GRADOS_SISTEMA };
  }),
  alElegir: function (indice) { irA(indice, SECCIONES[estado.seccion].clave); },
});

// El cubo central enseña el sistema elegido (o "Ocho cielos" en la portada)
function mostrarEnCubo(indice) {
  document.getElementById("centro-icono").innerHTML = indice < 0 ? "" : iconoSvg(SISTEMAS[indice].clave);
  document.getElementById("centro-nombre").textContent = indice < 0 ? "Ocho cielos" : SISTEMAS[indice].nombre;
}

function moverAlidada() {
  const partes = fechaActual().split("-");
  const angulo = anguloDelAnio(Number(partes[1]), Number(partes[2]));
  rueda.alidadaA(angulo);
  const grados = angulo.toFixed(1).replace(".", ",");
  const lectura = document.getElementById("lectura");
  lectura.innerHTML =
    (fecha ? "" : "Fecha de ejemplo. ") +
    `La ${termino("alidada", "alidada")} marca el Sol en <strong>${calcularSigno(fechaActual()).signo.nombre}</strong>, ` +
    `a <span class="grados">${grados}°</span> del ${termino("equinoccio", "equinoccio")}.`;
  prepararTerminos(lectura);
  document.getElementById("chip-texto").textContent = fechaCorta(fechaActual());   // 25/03/1990
}

// ============================================================
// 2. LA FECHA: en la portada y en la ventana del botón de la barra
// ============================================================
const campoPortada = crearCampoFecha(document.getElementById("hueco-fecha-portada"), { id: "nacimiento", etiqueta: "Tu fecha de nacimiento" });
const campoPop = crearCampoFecha(document.getElementById("hueco-fecha-pop"), { id: "nacimiento-pop", etiqueta: "Fecha de nacimiento" });
campoPortada.poner(fecha);

// Guarda una fecha nueva y lo actualiza todo. Devuelve el error (o "")
function cambiarFecha(campo) {
  const error = campo.error();
  if (error) return error;
  fecha = campo.leer();
  guardarFecha(fecha);
  campoPortada.poner(fecha);
  moverAlidada();                         // la alidada gira hasta la fecha nueva (650 ms)
  pintarCielos();
  avisar("Fecha guardada en este navegador: " + fechaCorta(fecha) + ".");
  return "";
}

document.getElementById("formulario-portada").addEventListener("submit", function (evento) {
  evento.preventDefault();
  document.getElementById("error-portada").textContent = cambiarFecha(campoPortada);
});

// Ventana de la fecha, anclada al botón de la barra
const chip = document.getElementById("chip-fecha");
const pop = document.getElementById("pop-fecha");

function abrirPop() {
  if (!pop.hidden) return;
  pop.hidden = false;
  // que nazca justo debajo del botón, sin salirse de la pantalla
  pop.style.left = Math.max(0, Math.min(chip.offsetLeft, pop.parentElement.clientWidth - pop.offsetWidth)) + "px";
  pop.classList.remove("saliendo");
  pop.classList.add("entrando");
  chip.setAttribute("aria-expanded", "true");
  campoPop.poner(fechaActual());
  document.getElementById("error-pop").textContent = "";
  campoPop.enfocar();
}
function cerrarPop(devolverFoco) {
  if (pop.hidden || pop.classList.contains("saliendo")) return;
  chip.setAttribute("aria-expanded", "false");
  pop.classList.remove("entrando");
  pop.classList.add("saliendo");
  alTerminar(pop, function () { pop.hidden = true; pop.classList.remove("saliendo"); });
  if (devolverFoco) chip.focus();
}
chip.addEventListener("click", function () { if (pop.hidden) abrirPop(); else cerrarPop(true); });
document.addEventListener("pointerdown", function (evento) {
  if (!pop.hidden && !pop.contains(evento.target) && !chip.contains(evento.target)) cerrarPop(false);
});
document.addEventListener("keydown", function (evento) { if (evento.key === "Escape" && !pop.hidden) cerrarPop(true); });

document.getElementById("formulario-pop").addEventListener("submit", function (evento) {
  evento.preventDefault();
  const error = cambiarFecha(campoPop);
  document.getElementById("error-pop").textContent = error;
  if (error) return;
  cerrarPop(true);
  fundirLamina();                          // el signo puede haber cambiado: la lámina se funde
});

// ============================================================
// 3. LA RUTA (#sistema/seccion)
// ============================================================
function irA(indiceSistema, claveSeccion) {
  location.hash = rutaSistema(SISTEMAS[indiceSistema], claveSeccion);
}

function leerRuta() {
  const partes = location.hash.slice(1).split("/");
  const s = SISTEMAS.findIndex(function (x) { return x.clave === partes[0]; });
  if (s < 0) return { vista: "portada" };          // "", "#inicio" o algo desconocido
  const c = SECCIONES.findIndex(function (x) { return x.clave === partes[1]; });
  return { vista: "lamina", sistema: s, seccion: c < 0 ? 0 : c };
}

function aplicarRuta(primeraVez) {
  const ruta = leerRuta();
  const inicio = primeraVez === true;

  if (ruta.vista === "portada") {
    const venia = estado.vista;
    estado.vista = "portada";
    rueda.marcar(-1);
    rueda.girarA(0);
    mostrarEnCubo(-1);
    expandir(false);
    document.title = "Zodiaco · El astrolabio";
    if (inicio || venia !== "portada") cambiarVista("portada", -1, inicio);
    return;
  }

  const desdePortada = estado.vista === "portada";
  const cambiaSistema = ruta.sistema !== estado.sistema;
  const direccion = Math.sign(ruta.seccion - estado.seccion);    // -1 izquierda, 1 derecha
  estado.vista = "lamina";
  estado.sistema = ruta.sistema;
  estado.seccion = ruta.seccion;

  rueda.marcar(estado.sistema);
  rueda.girarA(estado.sistema * GRADOS_SISTEMA + GRADOS_SISTEMA / 2);   // el medallón queda bajo el índice
  mostrarEnCubo(estado.sistema);
  marcarPestana();
  document.title = SISTEMAS[estado.sistema].nombre + " · Zodiaco";

  if (inicio || desdePortada) {
    pintarCabeza(); pintarSeccion();
    cambiarVista("lamina", 1, inicio);
    if (!fecha) setTimeout(abrirPop, 700);   // sin fecha guardada: se ofrece ponerla
  } else if (cambiaSistema) {
    fundirLamina();
  } else {
    deslizarSeccion(direccion);
  }
}
window.addEventListener("hashchange", aplicarRuta);

// ============================================================
// 4. TRANSICIONES
// ============================================================

// Portada <-> lámina: el panel sale 16 px hacia un lado y el otro entra
// desde el contrario. El astrolabio no se mueve.
let turnoVista = 0;
function cambiarVista(nombre, direccion, instantaneo) {
  const entra = nombre === "portada" ? portada : lamina;
  const sale = nombre === "portada" ? lamina : portada;
  const turno = ++turnoVista;
  app.dataset.vista = nombre;

  function terminar() {
    [portada, lamina].forEach(function (v) { v.getAnimations().forEach(function (a) { a.cancel(); }); });
    sale.hidden = true;
    entra.hidden = false;
    if (nombre === "lamina") colocarIndicador();
  }
  if (instantaneo || sinMovimiento.matches || sale.hidden) { terminar(); return; }

  sale.animate(
    [{ opacity: 1, transform: "none" }, { opacity: 0, transform: `translateX(${-direccion * 16}px)` }],
    { duration: 140, easing: "ease-out", fill: "forwards" });
  setTimeout(function () {
    if (turno !== turnoVista) return;       // si mientras se ha pedido otra vista, gana la última
    terminar();
    entra.animate(
      [{ opacity: 0, transform: `translateX(${direccion * 24}px)` }, { opacity: 1, transform: "none" }],
      { duration: 280, easing: CURVA_SALIDA });
  }, 140);
}

// Otro sistema: la lámina se funde (180 ms) mientras gira la red
let turnoLamina = 0;
function fundirLamina() {
  const turno = ++turnoLamina;
  if (sinMovimiento.matches) { pintarCabeza(); pintarSeccion(); return; }
  lamina.classList.add("cambiando");
  setTimeout(function () {
    if (turno !== turnoLamina) return;
    pintarCabeza(); pintarSeccion(); escena.scrollTop = 0;
    lamina.classList.remove("cambiando");
  }, 180);
}

// Otra sección: sale 10 px hacia un lado y entra desde el otro
let turnoSeccion = 0;
function deslizarSeccion(direccion) {
  const turno = ++turnoSeccion;
  seccion.getAnimations().forEach(function (a) { a.cancel(); });
  if (sinMovimiento.matches || direccion === 0) { pintarSeccion(); return; }

  seccion.animate(
    [{ opacity: 1, transform: "none" }, { opacity: 0, transform: `translateX(${-direccion * 10}px)` }],
    { duration: 100, easing: "ease-out", fill: "forwards" });
  setTimeout(function () {
    if (turno !== turnoSeccion) return;
    seccion.getAnimations().forEach(function (a) { a.cancel(); });
    pintarSeccion(); escena.scrollTop = 0;
    seccion.animate(
      [{ opacity: 0, transform: `translateX(${direccion * 14}px)` }, { opacity: 1, transform: "none" }],
      { duration: 220, easing: CURVA_SALIDA });
  }, 100);
}

// ============================================================
// 5. LA PORTADA: los ocho cielos
// ============================================================
const listaCielos = document.getElementById("cielos");

function pintarCielos() {
  listaCielos.innerHTML = SISTEMAS.map(function (s, i) {
    const dato = `<strong>${LAMINAS[s.clave].resultado(fechaActual()).titulo}</strong>`;
    return `<li><button type="button" class="cielo" data-indice="${i}">
      <span class="cielo-disco">${iconoSvg(s.clave)}</span>
      <span class="cielo-textos">
        <span class="cielo-nombre">${s.nombre}</span>
        <span class="cielo-dato">${dato}</span>
        <span class="cielo-tipo cielo-tipo--${s.tipo}">${TIPOS_SISTEMA[s.tipo]}</span>
      </span></button></li>`;
  }).join("");
}

listaCielos.addEventListener("click", function (evento) {
  const b = evento.target.closest(".cielo");
  if (b) irA(Number(b.dataset.indice), SECCIONES[estado.seccion].clave);
});
// Al pasar por un cielo (ratón o Tab), su medallón se ilumina en el astrolabio
function senalarCielo(evento) {
  const b = evento.target.closest(".cielo");
  if (!b || estado.vista !== "portada") return;
  rueda.marcar(Number(b.dataset.indice));
  mostrarEnCubo(Number(b.dataset.indice));
}
function apagarCielo() {
  if (estado.vista !== "portada") return;
  rueda.marcar(-1);
  mostrarEnCubo(-1);
}
listaCielos.addEventListener("pointerover", senalarCielo);
listaCielos.addEventListener("focusin", senalarCielo);
listaCielos.addEventListener("pointerleave", apagarCielo);
listaCielos.addEventListener("focusout", apagarCielo);

// ============================================================
// 6. LA LÁMINA: pestañas, cabecera y sección
// ============================================================
SECCIONES.forEach(function (s) {
  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = "pestana";
  boton.setAttribute("role", "tab");
  boton.id = "pestana-" + s.clave;
  boton.textContent = s.nombre;
  boton.setAttribute("aria-controls", "seccion");
  boton.addEventListener("click", function () { irA(estado.sistema, s.clave); });
  pista.appendChild(boton);
});
const indicador = document.createElement("span");
indicador.className = "secciones-indicador";
pista.appendChild(indicador);
const pestanas = pista.querySelectorAll(".pestana");

// Flechas izquierda/derecha, Inicio y Fin para moverse entre pestañas
pista.addEventListener("keydown", function (evento) {
  const pasos = { ArrowRight: 1, ArrowLeft: -1 };
  let destino = null;
  if (evento.key in pasos) destino = (estado.seccion + pasos[evento.key] + SECCIONES.length) % SECCIONES.length;
  if (evento.key === "Home") destino = 0;
  if (evento.key === "End") destino = SECCIONES.length - 1;
  if (destino === null) return;
  evento.preventDefault();
  irA(estado.sistema, SECCIONES[destino].clave);
  pestanas[destino].focus();
});

function marcarPestana() {
  pestanas.forEach(function (b, i) {
    const elegida = i === estado.seccion;
    b.setAttribute("aria-selected", elegida);
    b.tabIndex = elegida ? 0 : -1;
  });
  seccion.setAttribute("aria-labelledby", pestanas[estado.seccion].id);
  colocarIndicador();
}

function colocarIndicador() {
  if (lamina.hidden) return;              // oculta no tiene medidas
  const b = pestanas[estado.seccion];
  if (!pista.style.getPropertyValue("--ancho")) {       // la primera vez, aparece en su sitio sin deslizarse
    indicador.style.transition = "none";
    setTimeout(function () { indicador.style.transition = ""; }, 50);
  }
  pista.style.setProperty("--x", b.offsetLeft + "px");
  pista.style.setProperty("--ancho", b.offsetWidth + "px");
  revisarDesborde();
  b.scrollIntoView({ block: "nearest", inline: "nearest", behavior: sinMovimiento.matches ? "auto" : "smooth" });
}
// Si las pestañas no caben (móvil), se difumina el borde para indicar que hay más
function revisarDesborde() {
  pista.classList.toggle("desborda", pista.scrollWidth > pista.clientWidth + 1);
  pista.classList.toggle("al-final", pista.scrollLeft + pista.clientWidth >= pista.scrollWidth - 1);
}
pista.addEventListener("scroll", revisarDesborde);
window.addEventListener("resize", colocarIndicador);

function pintarCabeza() {
  const s = SISTEMAS[estado.sistema];
  const r = LAMINAS[s.clave].resultado(fechaActual());
  // Con este atributo, sistemas/<clave>.css cambia los colores y las fuentes de la lámina y de su hoja
  lamina.dataset.sistema = s.clave;
  hoja.dataset.sistema = s.clave;
  cabeza.innerHTML = `
    <span class="lamina-icono">${iconoSvg(s.clave)}</span>
    <div class="cabeza-textos">
      <h1 class="lamina-titulo">${r.titulo}</h1>
      <div class="cabeza-linea">
        <span><strong>${s.nombre}</strong> · ${r.linea}</span>
        <span class="sello-tipo sello-tipo--${s.tipo}">${TIPOS_SISTEMA[s.tipo]}</span>
      </div>
    </div>`;
}

// Lo que reciben las secciones de cada sistema para hacer su trabajo
function contexto() {
  return {
    fecha: fechaActual(),
    abrirHoja: function (titulo, html, desde) {
      document.getElementById("hoja-titulo").textContent = titulo;
      const cuerpo = document.getElementById("hoja-cuerpo");
      cuerpo.innerHTML = html;
      abrirDialogo(hoja, desde);
      return cuerpo;
    },
    cerrarHoja: function () { cerrarDialogo(hoja, true); },
    irA: function (claveSeccion) { irA(estado.sistema, claveSeccion); },
  };
}

function pintarSeccion() {
  const s = SISTEMAS[estado.sistema];
  const sec = SECCIONES[estado.seccion];
  const pieza = LAMINAS[s.clave].secciones[sec.clave];
  const ctx = contexto();

  // Cada vez, una caja nueva: así los botones de la sección anterior desaparecen con ella
  const zona = document.createElement("div");
  zona.className = "seccion-contenido";
  zona.innerHTML = pieza.pintar(ctx);
  seccion.replaceChildren(zona);
  if (pieza.montar) pieza.montar(zona, ctx);
  prepararTerminos(zona);
}

// ============================================================
// 7. PASAPORTE Y AYUDA (ventana modal)
// ============================================================
document.getElementById("abrir-pasaporte").addEventListener("click", function (evento) {
  const resultados = SISTEMAS.map(function (s) { return LAMINAS[s.clave].resultado(fechaActual()).titulo; });
  const sellos = SISTEMAS.map(function (s, i) {
    // data-sistema: cada sello toma el color y la letra de su sistema
    return `<li class="sello" data-sistema="${s.clave}" style="--orden:${i}; --inclinado:${i % 2 ? 3 : -3}deg">
      ${iconoSvg(s.clave)}<b>${s.nombre}</b><span>${resultados[i]}</span></li>`;
  }).join("");
  document.getElementById("modal-titulo").textContent = "Pasaporte zodiacal";
  document.getElementById("modal-cuerpo").innerHTML = `
    <p>Tu fecha, ${fechaLarga(fechaActual())}, sellada en los ocho cielos.</p>
    <ul class="sellos">${sellos}</ul>
    <div class="fila-botones">
      <button class="boton boton--secundario boton--chico" type="button" id="copiar-pasaporte">Copiar resumen</button>
      <button class="boton boton--secundario boton--chico" type="button" id="imprimir-pasaporte">Imprimir</button>
    </div>`;
  abrirDialogo(modal, evento.currentTarget);

  document.getElementById("copiar-pasaporte").addEventListener("click", async function () {
    const texto = "Mi pasaporte zodiacal (" + fechaCorta(fechaActual()) + ")\n" +
      SISTEMAS.map(function (s, i) { return s.nombre + ": " + resultados[i]; }).join("\n");
    try {
      await navigator.clipboard.writeText(texto);
      avisar("Resumen copiado.");
    } catch (error) {
      avisar("Este navegador no ha dejado copiar el resumen.");
    }
  });
  document.getElementById("imprimir-pasaporte").addEventListener("click", function () { window.print(); });
});

document.getElementById("abrir-ayuda").addEventListener("click", function (evento) {
  document.getElementById("modal-titulo").textContent = "Cómo se usa";
  document.getElementById("modal-cuerpo").innerHTML = `
    <dl class="datos">
      <div><dt>Fecha</dt><dd>En la portada, o con el botón de la fecha de la barra. Se guarda en este navegador.</dd></div>
      <div><dt>Sistema</dt><dd>Elige un cielo de la lista o pulsa un medallón del astrolabio.</dd></div>
      <div><dt>Secciones</dt><dd>Pestañas de la lámina. Con el teclado: flechas izquierda y derecha.</dd></div>
      <div><dt>Términos</dt><dd>Las palabras subrayadas con puntos explican qué significan.</dd></div>
      <div><dt>Volver</dt><dd>"Zodiaco", arriba a la izquierda, o el botón Atrás del navegador.</dd></div>
      <div><dt>Cerrar</dt><dd>Tecla Esc o clic fuera de la ventana.</dd></div>
    </dl>
    <p>Pronósticos, planetas y panchang: Powered by FreeHoroscopeAPI. Traducción: MyMemory.
      Traducciones guardadas en este navegador: <strong>${traduccionesGuardadas()}</strong> (no se vuelven a pedir).</p>
    <p>La astrología no tiene base científica.</p>`;
  abrirDialogo(modal, evento.currentTarget);
});

// ============================================================
// 8. MÓVIL: el asa agranda la lámina
// ============================================================
const asa = document.getElementById("asa");
const esMovil = window.matchMedia("(max-width: 760px)");
function expandir(si) {
  app.classList.toggle("expandida", si);
  asa.setAttribute("aria-expanded", si);
  asa.setAttribute("aria-label", si ? "Volver a ver el astrolabio" : "Agrandar la lámina");
}
asa.addEventListener("click", function () { expandir(!app.classList.contains("expandida")); });
// Al empezar a desplazar el contenido hacia abajo, la lámina se agranda sola
escena.addEventListener("scroll", function () {
  ocultarBocadillo();
  if (esMovil.matches && escena.scrollTop > 12 && !app.classList.contains("expandida")) expandir(true);
});

// ============================================================
// 9. ARRANQUE
// ============================================================
moverAlidada();
pintarCielos();
aplicarRuta(true);
if (document.fonts) document.fonts.ready.then(colocarIndicador);   // las fuentes cambian el ancho de las pestañas
