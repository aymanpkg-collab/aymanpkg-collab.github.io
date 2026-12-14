// =============================================================
// PIXEL: herramientas de dibujo pixel art que comparten el logo
// y todos los minijuegos.
//   - PALETA: los colores permitidos (tipo PICO-8)
//   - rect(): dibuja un rectángulo con coordenadas enteras
//   - una fuente de letras de 3x5 píxeles hecha a mano
//   - dibujar_estrella(): estrella pixelada para las puntuaciones
// =============================================================

const PALETA = {
  negro: "#000000",
  azul_oscuro: "#1d2b53",
  morado: "#7e2553",
  verde_oscuro: "#008751",
  marron: "#ab5236",
  gris_oscuro: "#5f574f",
  gris: "#c2c3c7",
  blanco: "#fff1e8",
  rojo: "#ff004d",
  naranja: "#ffa300",
  amarillo: "#ffec27",
  verde: "#00e436",
  azul: "#29adff",
  lavanda: "#83769c",
  rosa: "#ff77a8",
  piel: "#ffccaa",
  acento: "#33ff66", // el verde de la calculadora
};

// Rectángulo con coordenadas redondeadas: así nunca sale un píxel "borroso"
function rect(ctx, x, y, ancho, alto, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(ancho), Math.round(alto));
}

// Deja un número entre un mínimo y un máximo
function limitar(valor, minimo, maximo) {
  if (valor < minimo) {
    return minimo;
  }
  if (valor > maximo) {
    return maximo;
  }
  return valor;
}

// Número entero al azar entre min y max (ambos incluidos)
function azar_entero(minimo, maximo) {
  return minimo + Math.floor(Math.random() * (maximo - minimo + 1));
}

// -------------------------------------------------------------
// FUENTE 3x5: cada letra son 15 ceros y unos (5 filas de 3).
// Ejemplo, la A:   010
//                  101
//                  111
//                  101
//                  101   → "010101111101101"
// -------------------------------------------------------------
const FUENTE = {
  A: "010101111101101", B: "110101110101110", C: "011100100100011", D: "110101101101110",
  E: "111100110100111", F: "111100110100100", G: "011100101101011", H: "101101111101101",
  I: "111010010010111", J: "001001001101010", K: "101101110101101", L: "100100100100111",
  M: "101111101101101", N: "110101101101101", O: "010101101101010", P: "110101110100100",
  Q: "010101101110011", R: "110101110101101", S: "011100010001110", T: "111010010010010",
  U: "101101101101111", V: "101101101101010", W: "101101111111101", X: "101101010101101",
  Y: "101101010010010", Z: "111001010100111",
  0: "111101101101111", 1: "010110010010111", 2: "110001010100111", 3: "110001010001110",
  4: "101101111001001", 5: "111100110001110", 6: "011100111101111", 7: "111001010010010",
  8: "111101111101111", 9: "111101111001110",
  " ": "000000000000000", ".": "000000000000010", ":": "000010000010000", "!": "010010010000010",
  "?": "110001010000010", "-": "000000111000000", "/": "001001010100100", "+": "000010111010000",
  "%": "101001010100101", "(": "010100100100010", ")": "010001001001010", ">": "100010001010100",
  "<": "001010100010001", ",": "000000000010100", "=": "000111000111000", "*": "000101010101000",
};

// Pasa el texto a mayúsculas y quita tildes (á → A, ñ → N),
// porque la fuente solo tiene letras sin acentos.
function preparar_texto(texto) {
  return String(texto)
    .toUpperCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // borra las tildes sueltas que deja normalize
    .replace(/[¡¿]/g, "");
}

// Ancho en píxeles de un texto (cada letra: 3 de ancho + 1 de separación)
function ancho_texto(texto, escala) {
  let largo = preparar_texto(texto).length;
  if (largo == 0) {
    return 0;
  }
  return (largo * 4 - 1) * escala;
}

// Devuelve la lista de píxeles [x, y] encendidos de un texto a escala 1.
// La usan dibujar_texto() y el logo de la cabecera.
function pixeles_texto(texto) {
  let lista = [];
  let limpio = preparar_texto(texto);
  for (let i = 0; i < limpio.length; i++) {
    let glifo = FUENTE[limpio[i]];
    if (glifo == undefined) {
      glifo = FUENTE[" "]; // carácter desconocido = espacio
    }
    for (let p = 0; p < 15; p++) {
      if (glifo[p] == "1") {
        lista.push([i * 4 + (p % 3), Math.floor(p / 3)]);
      }
    }
  }
  return lista;
}

// Dibuja un texto pixelado. alineacion: "izquierda", "centro" o "derecha"
function dibujar_texto(ctx, texto, x, y, escala, color, alineacion) {
  let inicio_x = x;
  if (alineacion == "centro") {
    inicio_x = x - Math.floor(ancho_texto(texto, escala) / 2);
  } else if (alineacion == "derecha") {
    inicio_x = x - ancho_texto(texto, escala);
  }
  ctx.fillStyle = color;
  let pixeles = pixeles_texto(texto);
  for (let i = 0; i < pixeles.length; i++) {
    ctx.fillRect(
      Math.round(inicio_x + pixeles[i][0] * escala),
      Math.round(y + pixeles[i][1] * escala),
      escala,
      escala
    );
  }
}

// Igual, pero con una sombra dura debajo (queda más "de consola")
function dibujar_texto_sombra(ctx, texto, x, y, escala, color, color_sombra, alineacion) {
  dibujar_texto(ctx, texto, x + escala, y + escala, escala, color_sombra, alineacion);
  dibujar_texto(ctx, texto, x, y, escala, color, alineacion);
}

// -------------------------------------------------------------
// ESTRELLAS de la pantalla final
// -------------------------------------------------------------
const FORMA_ESTRELLA = [
  "...#...",
  "...#...",
  "..###..",
  "#######",
  ".#####.",
  "..###..",
  ".##.##.",
  "##...##",
];

function dibujar_estrella(ctx, x, y, escala, color) {
  ctx.fillStyle = color;
  for (let fila = 0; fila < FORMA_ESTRELLA.length; fila++) {
    for (let col = 0; col < 7; col++) {
      if (FORMA_ESTRELLA[fila][col] == "#") {
        ctx.fillRect(x + col * escala, y + fila * escala, escala, escala);
      }
    }
  }
}

// Cuántas estrellas vale una puntuación (mismos cortes que los niveles).
// Con 0 puntos no hay ninguna estrella.
function estrellas_de(puntuacion) {
  if (puntuacion >= 80) {
    return 3;
  }
  if (puntuacion >= 50) {
    return 2;
  }
  if (puntuacion > 0) {
    return 1;
  }
  return 0;
}
