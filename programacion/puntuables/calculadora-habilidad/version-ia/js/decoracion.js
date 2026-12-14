// =============================================================
// DECORACIÓN: fondo de estrellas y logo pixelado de la cabecera.
// Solo es adorno: la calculadora funciona igual sin esto.
// =============================================================

// Si el usuario pidió "reducir movimiento" en su sistema, no animamos
const movimiento_reducido =
  typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

// -------------------------------------------------------------
// FONDO DE ESTRELLAS (parallax): tres capas que se mueven a
// distinta velocidad. Las lejanas, lentas; las cercanas, rápidas.
// Se dibuja a 1/3 de resolución y el CSS lo amplía (píxeles grandes).
// -------------------------------------------------------------
const lienzo_fondo = document.getElementById("fondo");
const ctx_fondo = lienzo_fondo.getContext("2d");
let estrellas = [];

function preparar_fondo() {
  lienzo_fondo.width = Math.ceil(innerWidth / 3);
  lienzo_fondo.height = Math.ceil(innerHeight / 3);
  estrellas = [];
  let capas = [
    { cantidad: 45, velocidad: 1.5, color: PALETA.gris_oscuro },
    { cantidad: 25, velocidad: 4, color: PALETA.lavanda },
    { cantidad: 10, velocidad: 8, color: PALETA.blanco },
  ];
  for (let c = 0; c < capas.length; c++) {
    for (let i = 0; i < capas[c].cantidad; i++) {
      estrellas.push({
        x: Math.random() * lienzo_fondo.width,
        y: Math.random() * lienzo_fondo.height,
        velocidad: capas[c].velocidad,
        color: capas[c].color,
        brillo: Math.random() * 6, // para que parpadeen a destiempo
      });
    }
  }
}

function dibujar_fondo(segundos) {
  ctx_fondo.fillStyle = "#0a0a14";
  ctx_fondo.fillRect(0, 0, lienzo_fondo.width, lienzo_fondo.height);
  for (let i = 0; i < estrellas.length; i++) {
    let e = estrellas[i];
    // Se mueven hacia la izquierda y vuelven a salir por la derecha (%)
    let x = (e.x - segundos * e.velocidad) % lienzo_fondo.width;
    if (x < 0) {
      x = x + lienzo_fondo.width;
    }
    // Parpadeo: de vez en cuando una estrella se apaga un momento
    if (Math.sin(segundos * 2 + e.brillo * 5) > -0.95) {
      ctx_fondo.fillStyle = e.color;
      ctx_fondo.fillRect(Math.floor(x), Math.floor(e.y), 1, 1);
    }
  }
}

// -------------------------------------------------------------
// LOGO: el título escrito con la fuente pixelada (pixel.js),
// con sombra morada y un brillo que lo cruza de vez en cuando.
// -------------------------------------------------------------
const lienzo_logo = document.getElementById("logo");
const ctx_logo = lienzo_logo.getContext("2d");
const LINEA_1 = "CALCULADORA DE HABILIDAD";
const LINEA_2 = "EN VIDEOJUEGOS";

function dibujar_logo(segundos) {
  ctx_logo.clearRect(0, 0, lienzo_logo.width, lienzo_logo.height);
  // El brillo recorre el logo cada 5 segundos
  let posicion_brillo = ((segundos % 5) / 5) * 160 - 30;

  let lineas = [
    { texto: LINEA_1, y: 1, color: PALETA.acento },
    { texto: LINEA_2, y: 8, color: PALETA.amarillo },
  ];
  for (let l = 0; l < lineas.length; l++) {
    let pixeles = pixeles_texto(lineas[l].texto);
    // Centramos cada línea en el lienzo
    let x0 = Math.floor((lienzo_logo.width - ancho_texto(lineas[l].texto, 1)) / 2);
    for (let i = 0; i < pixeles.length; i++) {
      let x = x0 + pixeles[i][0];
      let y = lineas[l].y + pixeles[i][1];
      // sombra dura
      ctx_logo.fillStyle = PALETA.morado;
      ctx_logo.fillRect(x + 1, y + 1, 1, 1);
      // si el píxel está en la franja diagonal del brillo, va en blanco
      let en_brillo = x + y - posicion_brillo;
      if (!movimiento_reducido && en_brillo >= 0 && en_brillo < 3) {
        ctx_logo.fillStyle = PALETA.blanco;
      } else {
        ctx_logo.fillStyle = lineas[l].color;
      }
      ctx_logo.fillRect(x, y, 1, 1);
    }
  }
}

// -------------------------------------------------------------
// Bucle de animación (solo si se permite el movimiento).
// Se puede pausar: mientras se juega un minijuego, el fondo no se
// ve, así que lo paramos para no gastar CPU (minijuegos.js llama a
// pausar_decoracion() al abrir y a reanudar_decoracion() al cerrar).
// -------------------------------------------------------------
let decoracion_activa = false;
let id_decoracion = 0;

function animar_decoracion(ahora) {
  if (!decoracion_activa) {
    return;
  }
  let segundos = ahora / 1000;
  dibujar_fondo(segundos);
  dibujar_logo(segundos);
  id_decoracion = requestAnimationFrame(animar_decoracion);
}

function pausar_decoracion() {
  decoracion_activa = false;
  cancelAnimationFrame(id_decoracion);
}

function reanudar_decoracion() {
  if (movimiento_reducido || decoracion_activa) {
    return; // sin animación, o ya estaba en marcha
  }
  decoracion_activa = true;
  id_decoracion = requestAnimationFrame(animar_decoracion);
}

preparar_fondo();
addEventListener("resize", function () {
  preparar_fondo();
  if (movimiento_reducido) {
    dibujar_fondo(0);
  }
});

if (movimiento_reducido) {
  dibujar_fondo(0);
  dibujar_logo(0);
} else {
  reanudar_decoracion();
}
