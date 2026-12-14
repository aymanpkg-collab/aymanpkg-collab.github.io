// =====================================================================
// calculos.js
// Funciones para calcular el área de cada figura.
// Este archivo lo usan las dos páginas: areas.html y areas-botones.html
// =====================================================================

// ---------------------------------------------------------------------
// FUNCIONES DE AYUDA (se usan dentro de todas las funciones de cálculo)
// ---------------------------------------------------------------------

// Lee lo escrito en una caja de texto y lo devuelve como número.
// Si la caja está vacía, no es un número o es negativo, devuelve null
// (null significa "aquí no hay un valor válido").
function leerNumero(idCaja) {
  let texto = document.getElementById(idCaja).value;

  // Importante: Number("") da 0, no NaN.
  // Por eso comprobamos primero si la caja está vacía.
  if (texto.trim() === "") {
    return null;
  }

  // Convertimos el texto a número
  let numero = Number(texto);

  // isNaN() dice si NO es un número (NaN = "Not a Number")
  if (isNaN(numero) || numero < 0) {
    return null;
  }

  return numero;
}

// Escribe el área en el contenedor de resultado, redondeada a 2 decimales.
function mostrarResultado(idResultado, area) {
  let contenedor = document.getElementById(idResultado);
  contenedor.className = "resultado"; // clase CSS para el color verde
  // toFixed(2) redondea a 2 decimales (por ejemplo 3.14159 -> "3.14")
  contenedor.innerHTML = "Área = " + area.toFixed(2) + " u²";
}

// Escribe un mensaje de error en el contenedor de resultado.
function mostrarError(idResultado) {
  let contenedor = document.getElementById(idResultado);
  contenedor.className = "resultado error"; // clase CSS para el color rojo
  contenedor.innerHTML =
    "Error: rellena todas las casillas con números válidos (0 o mayores).";
}

// ---------------------------------------------------------------------
// FUNCIONES DE CÁLCULO (una por figura)
// Todas siguen los mismos pasos:
//   1. Leer los datos de las cajas
//   2. Si alguno no es válido, mostrar error y salir (return)
//   3. Calcular el área con la fórmula
//   4. Mostrar el resultado
// ---------------------------------------------------------------------

// Rectángulo: base × altura
function calcular_rectangulo() {
  let base = leerNumero("base_rectangulo");
  let altura = leerNumero("altura_rectangulo");

  if (base === null || altura === null) {
    mostrarError("resultado_rectangulo");
    return; // return termina la función aquí
  }

  let area = base * altura;
  mostrarResultado("resultado_rectangulo", area);
}

// Triángulo: (base × altura) / 2
function calcular_triangulo() {
  let base = leerNumero("base_triangulo");
  let altura = leerNumero("altura_triangulo");

  if (base === null || altura === null) {
    mostrarError("resultado_triangulo");
    return;
  }

  let area = (base * altura) / 2;
  mostrarResultado("resultado_triangulo", area);
}

// Rombo: (diagonal mayor × diagonal menor) / 2
function calcular_rombo() {
  let diagonalMayor = leerNumero("diagonal_mayor_rombo");
  let diagonalMenor = leerNumero("diagonal_menor_rombo");

  if (diagonalMayor === null || diagonalMenor === null) {
    mostrarError("resultado_rombo");
    return;
  }

  let area = (diagonalMayor * diagonalMenor) / 2;
  mostrarResultado("resultado_rombo", area);
}

// Cuadrado: lado × lado
function calcular_cuadrado() {
  let lado = leerNumero("lado_cuadrado");

  if (lado === null) {
    mostrarError("resultado_cuadrado");
    return;
  }

  let area = lado * lado;
  mostrarResultado("resultado_cuadrado", area);
}

// Paralelogramo: base × altura
function calcular_paralelogramo() {
  let base = leerNumero("base_paralelogramo");
  let altura = leerNumero("altura_paralelogramo");

  if (base === null || altura === null) {
    mostrarError("resultado_paralelogramo");
    return;
  }

  let area = base * altura;
  mostrarResultado("resultado_paralelogramo", area);
}

// Trapecio: ((base mayor + base menor) × altura) / 2
function calcular_trapecio() {
  let baseMayor = leerNumero("base_mayor_trapecio");
  let baseMenor = leerNumero("base_menor_trapecio");
  let altura = leerNumero("altura_trapecio");

  if (baseMayor === null || baseMenor === null || altura === null) {
    mostrarError("resultado_trapecio");
    return;
  }

  // Como ya son números (gracias a Number), el + suma y no junta textos
  let area = ((baseMayor + baseMenor) * altura) / 2;
  mostrarResultado("resultado_trapecio", area);
}

// Romboide: base × altura
function calcular_romboide() {
  let base = leerNumero("base_romboide");
  let altura = leerNumero("altura_romboide");

  if (base === null || altura === null) {
    mostrarError("resultado_romboide");
    return;
  }

  let area = base * altura;
  mostrarResultado("resultado_romboide", area);
}

// Polígono regular: (perímetro × apotema) / 2
function calcular_poligono_regular() {
  let perimetro = leerNumero("perimetro_poligono_regular");
  let apotema = leerNumero("apotema_poligono_regular");

  if (perimetro === null || apotema === null) {
    mostrarError("resultado_poligono_regular");
    return;
  }

  let area = (perimetro * apotema) / 2;
  mostrarResultado("resultado_poligono_regular", area);
}

// Círculo: π × radio × radio  (Math.PI vale 3.141592...)
function calcular_circulo() {
  let radio = leerNumero("radio_circulo");

  if (radio === null) {
    mostrarError("resultado_circulo");
    return;
  }

  let area = Math.PI * radio * radio;
  mostrarResultado("resultado_circulo", area);
}
