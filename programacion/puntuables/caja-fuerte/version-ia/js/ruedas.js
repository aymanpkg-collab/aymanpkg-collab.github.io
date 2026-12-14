// Las tres ruedas: cilindros de 10 caras que giran con CSS.

let numeros = [0, 0, 0]; // número que muestra cada rueda
let pasos = [0, 0, 0]; // caras giradas en total: no vuelve a 0, así de 9 a 0 gira solo 36°
let fijas = [false, false, false]; // ruedas que ya no se pueden mover
let ultimo_giro_raton = 0;

function siguiente(numero) {
  if (numero == 9) {
    return 0;
  }
  return numero + 1;
}

function anterior(numero) {
  if (numero == 0) {
    return 9;
  }
  return numero - 1;
}

// Escribe el HTML de las tres ruedas (una sola vez, al cargar)
function crear_ruedas() {
  let html = "";
  for (let i = 0; i < 3; i++) {
    let caras = "";
    for (let n = 0; n <= 9; n++) {
      caras +=
        `<div class="cara" id="cara${i}-${n}" style="--k:${n}">` +
        `<img src="imagenes/${n}.svg" alt="" draggable="false"></div>`;
    }
    html += `
      <div class="rueda" id="rueda${i}">
        <button class="flecha" id="arriba${i}" onclick="subir(${i})" aria-label="Subir rueda ${i + 1}">
          <svg viewBox="0 0 36 22"><path d="M18 2 L33 20 H3Z"/></svg></button>
        <div class="ventana" id="ventana${i}" tabindex="0" role="spinbutton"
          aria-label="Rueda ${i + 1}" aria-valuemin="0" aria-valuemax="9"
          onclick="elegir_rueda(${i})" onkeydown="tecla_rueda(event, ${i})">
          <div class="cilindro" id="cilindro${i}">${caras}</div>
        </div>
        <button class="flecha" id="abajo${i}" onclick="bajar(${i})" aria-label="Bajar rueda ${i + 1}">
          <svg viewBox="0 0 36 22"><path d="M18 20 L33 2 H3Z"/></svg></button>
      </div>`;
  }
  document.getElementById("ruedas").innerHTML = html;

  for (let i = 0; i < 3; i++) {
    // passive: false permite impedir que la página se desplace al girar la rueda
    document.getElementById("rueda" + i).addEventListener(
      "wheel",
      function (evento) {
        raton_rueda(evento, i);
      },
      { passive: false },
    );
  }
}

function puede_girar(i) {
  return !bloqueado && !terminada && !fijas[i];
}

function subir(i) {
  if (puede_girar(i)) {
    numeros[i] = siguiente(numeros[i]);
    pasos[i]++;
    mostrar_rueda(i);
    alGirar(i, numeros[i]);
  }
}

function bajar(i) {
  if (puede_girar(i)) {
    numeros[i] = anterior(numeros[i]);
    pasos[i]--;
    mostrar_rueda(i);
    alGirar(i, numeros[i]);
  }
}

function tecla_rueda(evento, i) {
  if (evento.key == "ArrowUp") {
    subir(i);
  } else if (evento.key == "ArrowDown") {
    bajar(i);
  } else if (evento.key == "Enter" || evento.key == " ") {
    elegir_rueda(i);
  } else {
    return;
  }
  evento.preventDefault(); // que la tecla no mueva la página
}

function raton_rueda(evento, i) {
  evento.preventDefault();
  // Los paneles táctiles mandan muchos avisos seguidos: se atiende uno cada 120 ms
  let ahora = Date.now();
  if (evento.deltaY == 0 || ahora - ultimo_giro_raton < 120) {
    return;
  }
  ultimo_giro_raton = ahora;
  if (evento.deltaY < 0) {
    subir(i);
  } else {
    bajar(i);
  }
}

// Gira una rueda hasta un número por el camino más corto
function girar_hasta(i, numero) {
  let diferencia = numero - numeros[i];
  if (diferencia > 5) {
    diferencia -= 10;
  } else if (diferencia < -5) {
    diferencia += 10;
  }
  pasos[i] += diferencia;
  numeros[i] = numero;
  mostrar_rueda(i);
}

// El giro es una variable CSS; la transición la hace la hoja de estilos
function mostrar_rueda(i) {
  document.getElementById("cilindro" + i).style.setProperty("--giro", pasos[i] * -36 + "deg");

  let ventana = document.getElementById("ventana" + i);
  let texto = String(numeros[i]);
  if (document.getElementById(`cara${i}-${numeros[i]}`).classList.contains("quemada")) {
    texto += ", quemado";
  }
  if (fijas[i]) {
    texto += ", sello abierto";
  }
  ventana.setAttribute("aria-valuenow", numeros[i]);
  ventana.setAttribute("aria-valuetext", texto);
}

// Deja una rueda quieta, iluminada y sin flechas
function fijar_rueda(i) {
  fijas[i] = true;
  document.getElementById("rueda" + i).classList.add("acertada", "sin-flechas");
  mostrar_rueda(i);
}

function ocultar_flechas(i) {
  document.getElementById("rueda" + i).classList.add("sin-flechas");
}

// Resalta la flecha que indica hacia dónde está el secreto
function pista_visual(i, resultado) {
  document.getElementById("arriba" + i).classList.toggle("pista", resultado == "mayor");
  document.getElementById("abajo" + i).classList.toggle("pista", resultado == "menor");
}

function marcar_quemado(i, numero) {
  document.getElementById(`cara${i}-${numero}`).classList.add("quemada");
  mostrar_rueda(i);
}

// Deja las ruedas como al principio
function reiniciar_ruedas() {
  for (let i = 0; i < 3; i++) {
    fijas[i] = false;
    document.getElementById("rueda" + i).classList.remove("acertada", "sin-flechas");
    for (let n = 0; n <= 9; n++) {
      document.getElementById(`cara${i}-${n}`).classList.remove("quemada");
    }
    pista_visual(i, "");
    girar_hasta(i, 0);
  }
}
