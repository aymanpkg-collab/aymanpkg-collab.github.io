// ============================================================
// PIEZAS PARA LAS LÁMINAS (las pueden usar los 8 sistemas)
//   - TRAZOS: iconos pequeños de la interfaz, en SVG
//   - segmentado(): botones unidos con una ficha que se desliza
//   - fundir(): cambia una parte de la lámina con un fundido corto
//   - termino(): una palabra del glosario
// ============================================================

const CURVA_SALIDA = "cubic-bezier(0.23, 1, 0.32, 1)";

// Nada de caracteres sueltos (×, ‹, ›) haciendo de iconos: todo en SVG
const TRAZOS = {
  cerrar: '<svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  anterior: '<svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  siguiente: '<svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
  volver: '<svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-6 6 6 6"/><path d="M8 12h12"/></svg>',
};

// segmentado("periodo", ["Hoy", "Semana", "Mes"], 0)
// Cada botón lleva data-periodo="0", "1"... para saber cuál se pulsó.
function segmentado(grupo, opciones, elegida) {
  const botones = opciones.map(function (texto, i) {
    return `<button type="button" data-${grupo}="${i}" aria-pressed="${i === elegida}">${texto}</button>`;
  }).join("");
  return `<div class="segmentado" role="group" style="--n:${opciones.length}; --i:${elegida}">
    <span class="segmentado-ficha" aria-hidden="true"></span>${botones}</div>`;
}

// Mueve la ficha sin volver a pintar el control (así se ve deslizarse)
function moverSegmentado(contenedor, indice) {
  contenedor.style.setProperty("--i", indice);
  contenedor.querySelectorAll("button").forEach(function (b, i) { b.setAttribute("aria-pressed", i === indice); });
}

// Fundido corto: se apaga (90 ms), cambia el contenido y se enciende (160 ms).
// element.animate() es la Web Animations API: fotogramas clave escritos en JS.
function fundir(elemento, pintar) {
  if (sinMovimiento.matches) { pintar(); return; }
  const fuera = elemento.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 90, fill: "forwards" });
  setTimeout(function () {
    pintar();
    fuera.cancel();
    elemento.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: "ease-out" });
  }, 90);
}

// termino("cuspide", "Cúspide") -> botón con subrayado de puntos que abre el glosario
function termino(clave, texto) {
  return `<button class="termino" type="button" data-termino="${clave}">${texto}</button>`;
}

// SEGURIDAD: un texto que llega de internet se "escapa" antes de meterlo con innerHTML.
// Así, si trajera "<script>", se vería como texto y no se ejecutaría.
function escaparHTML(texto) {
  return String(texto)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
