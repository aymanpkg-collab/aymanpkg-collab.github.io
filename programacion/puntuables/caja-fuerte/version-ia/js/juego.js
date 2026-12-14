// Lógica del juego: combinación secreta, intentos, pistas, historial y final.

const MAX_INTENTOS = 5;

let secreto1;
let secreto2;
let secreto3;

let intentos = 0;
let combinaciones = []; // combinaciones ya probadas
let terminada = false; // la partida ha acabado
let bloqueado = false; // hay una animación en marcha

function numero_aleatorio() {
  return Math.floor(Math.random() * 10);
}

function generar_combinacion() {
  secreto1 = numero_aleatorio();
  secreto2 = numero_aleatorio();
  secreto3 = numero_aleatorio();
}

// Secreto de la rueda 0, 1 o 2
function secreto_de(i) {
  return [secreto1, secreto2, secreto3][i];
}

// «mayor» significa que el número secreto es mayor que el elegido
function comparar(numero, secreto) {
  if (numero < secreto) {
    return "mayor";
  } else if (numero > secreto) {
    return "menor";
  } else {
    return "correcto";
  }
}

function valoracion() {
  if (intentos == 1) {
    return "Habilidad excelente";
  } else if (intentos <= 3) {
    return "Buena intuición";
  } else {
    return "Has necesitado esforzarte";
  }
}

function avisar(texto) {
  document.getElementById("aviso").innerHTML = texto;
}

// ---------- probar una combinación ----------

function probar() {
  if (bloqueado || terminada) {
    return;
  }
  desactivar_hechizo();
  avisar("");

  let combinacion = numeros.join(" - ");
  if (combinaciones.includes(combinacion)) {
    avisar("Ya has probado esta combinación");
    return;
  }
  combinaciones.push(combinacion);
  intentos++;

  let resultados = [];
  let nuevas = []; // ruedas que se aciertan en este intento
  for (let i = 0; i < 3; i++) {
    resultados[i] = comparar(numeros[i], secreto_de(i));
    pista_visual(i, resultados[i]);
    if (resultados[i] == "correcto" && !fijas[i]) {
      fijar_rueda(i);
      nuevas.push(i);
    }
  }
  let ganada = fijas[0] && fijas[1] && fijas[2];

  mostrar_intentos();
  mostrar_pistas(resultados);
  anadir_historial(combinacion, resultados);
  mostrar_cristales(ganada);

  if (ganada) {
    terminar(
      "¡Enhorabuena! Has abierto el cofre y el Alba es tuya",
      '<img src="imagenes/felicitacion.svg" alt="Imagen de felicitación" width="260" height="110">',
    );
  } else if (intentos == MAX_INTENTOS) {
    terminar("Has agotado los 5 intentos. El cofre sigue sellado", "");
  }

  // Los efectos, al final: todo lo demás ya está hecho
  alProbar();
  for (let i of nuevas) {
    alAcertarRueda(i);
  }
  if (ganada) {
    alGanar(intentos, mana);
  } else {
    alFallar(intentos);
    if (terminada) {
      alPerder();
    }
  }
}

function mostrar_intentos() {
  document.getElementById("intentos").innerHTML = `Intento ${intentos} de ${MAX_INTENTOS}`;
}

function mostrar_pistas(resultados) {
  let nombres = ["primer", "segundo", "tercer"];
  let html = "";
  for (let i = 0; i < 3; i++) {
    html += `<div class="pista-txt">El ${nombres[i]} número es <b>${resultados[i]}</b></div>`;
  }
  document.getElementById("pistas").innerHTML = html;
}

function anadir_historial(combinacion, resultados) {
  document.getElementById("historial").innerHTML +=
    `<tr><td>${intentos}</td><td>${combinacion}</td><td>${resultados.join(", ")}</td></tr>`;
  document.getElementById("sin-intentos").hidden = true;
  document.getElementById("tabla").hidden = false;
}

// Cada fallo apaga un cristal; el intento que gana no apaga ninguno
function mostrar_cristales(ganada) {
  let fallos = intentos;
  if (ganada) {
    fallos--;
  }
  let encendidos = MAX_INTENTOS - fallos;
  for (let n = 1; n <= MAX_INTENTOS; n++) {
    document.getElementById("cristal" + n).classList.toggle("apagado", n > encendidos);
  }
  document
    .getElementById("cristales")
    .setAttribute("aria-label", `Cristales encendidos: ${encendidos} de ${MAX_INTENTOS}`);
}

function terminar(mensaje, imagen) {
  terminada = true;
  document.getElementById("estado").innerHTML =
    `<p>${mensaje}</p>${imagen}<p class="valoracion">${valoracion()}</p>`;
  document.getElementById("reiniciar").hidden = false;
  for (let i = 0; i < 3; i++) {
    ocultar_flechas(i);
  }
  refrescar_controles();
  // En el móvil el resultado puede quedar fuera de la vista
  document.getElementById("panel-estado").scrollIntoView({ block: "nearest" });
}

// ---------- bloqueo de controles (para las animaciones) ----------

function bloquearControles() {
  bloqueado = true;
  refrescar_controles();
}

function desbloquearControles() {
  bloqueado = false;
  refrescar_controles();
}

// Activa o desactiva los botones según el momento. «Reiniciar juego» nunca se bloquea.
function refrescar_controles() {
  let parado = bloqueado || terminada;
  document.getElementById("probar").disabled = parado;
  document.getElementById("cancelar").disabled = parado;
  for (let i = 0; i < 3; i++) {
    document.getElementById("arriba" + i).disabled = parado;
    document.getElementById("abajo" + i).disabled = parado;
  }
  for (let id in HECHIZOS) {
    let boton = document.getElementById("hechizo-" + id);
    boton.disabled = parado || mana < HECHIZOS[id].coste;
    boton.setAttribute("aria-pressed", id == hechizo_activo);
  }
}

// ---------- comprobación, inicio y reinicio ----------

function mostrar_combinacion() {
  document.getElementById("combinacion").innerHTML = `${secreto1} - ${secreto2} - ${secreto3}`;
}

function iniciar() {
  generar_combinacion();
  intentos = 0;
  combinaciones = [];
  terminada = false;
  bloqueado = false;

  reiniciar_ruedas();
  reiniciar_hechizos();
  mostrar_intentos();
  mostrar_cristales(false);

  document.getElementById("historial").innerHTML = "";
  document.getElementById("sin-intentos").hidden = false;
  document.getElementById("tabla").hidden = true;
  document.getElementById("pistas").innerHTML = "";
  document.getElementById("combinacion").innerHTML = "";
  document.getElementById("estado").innerHTML =
    "<p>El cofre está sellado. ¡Adivina la combinación!</p>";
  document.getElementById("reiniciar").hidden = true;
  avisar("");
}

function reiniciar() {
  iniciar();
  alReiniciar();
}

// Escape cancela el hechizo que espera rueda
document.addEventListener("keydown", function (evento) {
  if (evento.key == "Escape") {
    cancelar_hechizo();
  }
});

// Profundidad falsa: cada capa del paisaje se mueve distinto al mover el ratón
let capas = document.querySelectorAll(".capa");
let menos_movimiento = matchMedia("(prefers-reduced-motion: reduce)");
document.addEventListener("mousemove", function (evento) {
  // Durante la cinemática manda la cámara
  if (menos_movimiento.matches || escena == "victoria") {
    return;
  }
  let x = evento.clientX / innerWidth - 0.5;
  let y = evento.clientY / innerHeight - 0.5;
  for (let capa of capas) {
    let fuerza = capa.dataset.p;
    capa.style.transform = `translate(${-x * fuerza}px, ${-y * fuerza * 0.5}px)`;
  }
});

crear_ruedas();
iniciar();
alIniciar();
