// =============================================================
// CALCULADORA DE HABILIDAD EN VIDEOJUEGOS (versión IA)
// Misma lógica que la versión original: variables globales,
// cadenas concatenadas, switch para las imágenes e innerHTML.
// =============================================================

// ---------- Variables globales ----------
let total_puntuaciones = 0; // suma de todas las puntuaciones
let numero_puntuaciones = 0; // cuántas puntuaciones hay
let ultima_puntuacion = 0; // la última añadida (para poder eliminarla)
let filas = ""; // HTML de las filas de la tabla (una cadena de texto)
let resultado = ""; // HTML de la fila de resumen
let puede_eliminar = false; // interruptor: solo se puede eliminar una vez seguida
let total_ponderado = 0; // suma de puntuación * peso
let suma_pesos = 0; // suma de todos los pesos
let ultimo_peso = 0; // peso de la última puntuación (para poder eliminarla)

// ---------- Agregar puntuación ----------
function juegos() {
  // .trim() quita espacios al principio y al final; .toLowerCase() pasa a minúsculas.
  // Así "  TETRIS " y "tetris" cuentan como el mismo juego.
  let juego = document.getElementById("juego").value.trim().toLowerCase();
  let puntuacion_texto = document.getElementById("puntuacion").value;
  let peso_texto = document.getElementById("peso").value;

  // Validaciones: si algo está mal, avisamos y salimos con return
  if (juego == "") {
    mostrar_mensaje("Escribe o elige el nombre del juego", "error");
    return;
  }
  if (puntuacion_texto == "") {
    mostrar_mensaje("Escribe una puntuación", "error");
    return;
  }

  let puntuacion = Number(puntuacion_texto);
  if (puntuacion < 0 || puntuacion > 100) {
    mostrar_mensaje("La puntuación tiene que estar entre 0 y 100", "error");
    return;
  }

  // Si el peso está vacío vale 1
  let peso = 1;
  if (peso_texto != "") {
    peso = Number(peso_texto);
  }
  // Un peso 0 o negativo rompería la media ponderada (dividir entre 0)
  if (peso <= 0) {
    mostrar_mensaje("El peso tiene que ser mayor que 0", "error");
    return;
  }

  // Duplicados: buscamos el nombre dentro del texto HTML de las filas.
  // La celda del nombre lleva class='nombre' para no confundirla con
  // la celda de la puntuación (por ejemplo, un juego llamado "50").
  if (filas.includes("<td class='nombre'>" + juego + "</td>")) {
    mostrar_mensaje("Ese juego ya está en la tabla", "error");
    return;
  }

  let imagen;

  // El switch SOLO elige la imagen
  switch (juego) {
    case "mario":
      imagen = "imagenes/mario.svg";
      break;
    case "project zomboid":
      imagen = "imagenes/zomboid.svg";
      break;
    case "dark souls":
      imagen = "imagenes/darksouls.svg";
      break;
    case "tetris":
      imagen = "imagenes/tetris.svg";
      break;
    case "minecraft":
      imagen = "imagenes/minecraft.svg";
      break;
    case "fortnite":
      imagen = "imagenes/fortnite.svg";
      break;
    default:
      imagen = "imagenes/generica.svg";
  }

  // Añadimos la fila nueva al final de la cadena
  filas =
    filas +
    "<tr>" +
    "<td><img src='" +
    imagen +
    "' width='48' alt='' /></td>" +
    "<td class='nombre'>" +
    juego +
    "</td>" +
    "<td>" +
    puntuacion +
    "</td>" +
    "<td>" +
    peso +
    "</td>" +
    "</tr>";

  // Actualizamos las variables globales
  total_puntuaciones = total_puntuaciones + puntuacion;
  numero_puntuaciones = numero_puntuaciones + 1;
  ultima_puntuacion = puntuacion;
  ultimo_peso = peso;
  total_ponderado = total_ponderado + puntuacion * peso;
  suma_pesos = suma_pesos + peso;
  puede_eliminar = true;

  calcular_resumen();
  tabla();
  animar_ultima_fila();
  sonar("agregar");
  mostrar_mensaje("Añadido: " + juego + " (" + puntuacion + ")", "ok");
}

// ---------- Fila de resumen ----------
function calcular_resumen() {
  // Sin puntuaciones no hay resumen (evita dividir entre 0)
  if (numero_puntuaciones == 0) {
    resultado = "";
    return;
  }

  let media = division();
  let media_ponderada = total_ponderado / suma_pesos;
  let imagen_nivel;
  let texto_nivel;
  let clase_nivel; // la usa el CSS para el color de la barra

  if (media >= 80) {
    imagen_nivel = "imagenes/alto.svg";
    texto_nivel = "Nivel alto";
    clase_nivel = "nivel-alto";
  } else if (media >= 50) {
    imagen_nivel = "imagenes/medio.svg";
    texto_nivel = "Nivel medio";
    clase_nivel = "nivel-medio";
  } else {
    imagen_nivel = "imagenes/bajo.svg";
    texto_nivel = "Nivel bajo";
    clase_nivel = "nivel-bajo";
  }

  // El enunciado dice que la suma de pesos debería ser igual al número
  // de juegos. Si no lo es, lo avisamos en el resumen.
  // (Comparamos con un margen pequeño porque 0.7 + 1.3 en JavaScript
  // puede dar 1.9999999999 en vez de 2.)
  let aviso_pesos = "";
  if (Math.abs(suma_pesos - numero_puntuaciones) > 0.001) {
    aviso_pesos =
      "<br /><small class='aviso-pesos'>Ojo: la suma de pesos es " +
      suma_pesos.toFixed(1) +
      " y debería ser " +
      numero_puntuaciones +
      "</small>";
  }

  // Barra de progreso por bloques, estilo consola antigua:
  // 20 bloques, cada uno vale 5 puntos. Se encienden los que tocan.
  let bloques_encendidos = Math.round(media / 5);
  let barra = "";
  for (let i = 0; i < 20; i++) {
    if (i < bloques_encendidos) {
      // animation-delay hace que se enciendan uno detrás de otro
      barra =
        barra +
        "<span class='bloque lleno " +
        clase_nivel +
        "' style='animation-delay: " +
        (i * 0.04).toFixed(2) +
        "s'></span>";
    } else {
      barra = barra + "<span class='bloque'></span>";
    }
  }

  // Primera fila: imagen, texto del nivel y medias
  // Segunda fila: la barra de bloques
  resultado =
    "<tr class='resumen'>" +
    "<td><img src='" +
    imagen_nivel +
    "' width='48' alt='' /></td>" +
    "<td>" +
    texto_nivel +
    "</td>" +
    "<td colspan='2'>Media: " +
    media.toFixed(2) +
    "<br />Ponderada: " +
    media_ponderada.toFixed(2) +
    aviso_pesos +
    "</td>" +
    "</tr>" +
    "<tr class='resumen'>" +
    "<td colspan='4'>" +
    "<div class='barra'>" +
    barra +
    "</div>" +
    "</td>" +
    "</tr>";
}

// ---------- Dibujar la tabla ----------
function tabla() {
  // thead = cabecera, tbody = filas de juegos, tfoot = resumen
  document.getElementById("resultado").innerHTML =
    "<table>" +
    "<thead><tr>" +
    "<th>Imagen</th>" +
    "<th>Juego</th>" +
    "<th>Puntuación</th>" +
    "<th>Peso</th>" +
    "</tr></thead>" +
    "<tbody>" +
    filas +
    "</tbody>" +
    "<tfoot>" +
    resultado +
    "</tfoot>" +
    "</table>";
}

// ---------- Reiniciar ----------
function reiniciar() {
  total_puntuaciones = 0;
  numero_puntuaciones = 0;
  ultima_puntuacion = 0;
  filas = "";
  resultado = "";
  puede_eliminar = false;
  total_ponderado = 0;
  suma_pesos = 0;
  ultimo_peso = 0;

  // Borramos la tabla y dejamos las cajas vacías
  document.getElementById("resultado").innerHTML = "";
  document.getElementById("juego").value = "";
  document.getElementById("puntuacion").value = "";
  document.getElementById("peso").value = "";
  document.getElementById("selector_juego").value = "";
  marcar_cartucho("");

  sonar("eliminar");
  mostrar_mensaje("Tabla reiniciada", "ok");
}

// ---------- Eliminar la última puntuación ----------
function eliminar() {
  // Solo guardamos UNA puntuación anterior, así que solo se puede
  // eliminar una vez seguida. El interruptor lo controla.
  if (puede_eliminar == false) {
    mostrar_mensaje("Solo se puede eliminar la última puntuación añadida", "error");
    return;
  }
  puede_eliminar = false;

  // Cortamos el texto desde el último "<tr>" hasta el final:
  // eso es justo la última fila.
  filas = filas.substring(0, filas.lastIndexOf("<tr>"));

  total_puntuaciones = total_puntuaciones - ultima_puntuacion;
  numero_puntuaciones = numero_puntuaciones - 1;
  total_ponderado = total_ponderado - ultima_puntuacion * ultimo_peso;
  suma_pesos = suma_pesos - ultimo_peso;

  calcular_resumen();
  tabla();
  sonar("eliminar");
  mostrar_mensaje("Última puntuación eliminada", "ok");
}

// ---------- Media ----------
function division() {
  let dividir = total_puntuaciones / numero_puntuaciones;
  return dividir;
}

// =============================================================
// FUNCIONES DE AYUDA (presentación)
// =============================================================

// Muestra un mensaje que aparece y se va solo (en lugar de alert()).
// tipo puede ser "ok" (verde) o "error" (rojo).
function mostrar_mensaje(texto, tipo) {
  let aviso = document.createElement("div");
  aviso.className = "aviso " + tipo;
  aviso.textContent = texto;
  document.getElementById("avisos").appendChild(aviso);
  if (tipo == "error") {
    sonar("error"); // sonido de error (sonido.js)
  }

  // A los 3 segundos lo quitamos de la página
  setTimeout(function () {
    aviso.remove();
  }, 3000);
}

// Pone la clase "fila-nueva" a la última fila de juegos para que
// el CSS la anime. (Si animáramos todas, al redibujar con innerHTML
// se moverían todas las filas cada vez.)
function animar_ultima_fila() {
  let cuerpo = document.querySelector("#resultado tbody");
  if (cuerpo != null && cuerpo.lastElementChild != null) {
    cuerpo.lastElementChild.className = "fila-nueva";
  }
}

// Resalta el cartucho del panel que corresponde al juego elegido.
// nombre: "mario", "tetris"... , "otro" (tarjeta de reflejos) o "" (ninguno)
function marcar_cartucho(nombre) {
  let cartuchos = document.querySelectorAll("[data-juego]");
  for (let i = 0; i < cartuchos.length; i++) {
    if (cartuchos[i].getAttribute("data-juego") == nombre) {
      cartuchos[i].classList.add("activo");
    } else {
      cartuchos[i].classList.remove("activo");
    }
  }
}

// Clic en el panel "Juegos disponibles": rellena la caja y el desplegable
function elegir_juego(nombre) {
  document.getElementById("juego").value = nombre;
  document.getElementById("selector_juego").value = nombre;
  marcar_cartucho(nombre);
  sonar("clic");
  document.getElementById("puntuacion").focus();
}

// Clic en la tarjeta "cualquier otro juego": como elegir "Otro" en el desplegable
function elegir_otro() {
  document.getElementById("selector_juego").value = "otro";
  cambiar_selector();
}

// Al cambiar el desplegable: copia el juego a la caja de texto.
// Con "Otro" vaciamos la caja y ponemos el cursor en ella para escribir.
// Con "— Elige un juego —" (valor vacío) no tocamos lo que haya escrito.
function cambiar_selector() {
  let valor = document.getElementById("selector_juego").value;
  let caja = document.getElementById("juego");

  if (valor == "") {
    return;
  }
  if (valor == "otro") {
    caja.value = "";
    caja.focus();
  } else {
    caja.value = valor;
  }
  marcar_cartucho(valor);
  sonar("clic");
}

// Al escribir en la caja: el desplegable se pone a juego con lo escrito
// (si es uno de la lista lo marca; si no, marca "Otro").
function sincronizar_selector() {
  let escrito = document.getElementById("juego").value.trim().toLowerCase();
  let selector = document.getElementById("selector_juego");

  if (escrito == "") {
    selector.value = "";
  } else if (
    escrito == "mario" ||
    escrito == "project zomboid" ||
    escrito == "dark souls" ||
    escrito == "tetris" ||
    escrito == "minecraft" ||
    escrito == "fortnite"
  ) {
    selector.value = escrito;
  } else {
    selector.value = "otro";
  }
  marcar_cartucho(selector.value);
}
