// Los cuatro hechizos. Gastan maná, pero nunca un intento.

const MANA_MAXIMO = 3;

const HECHIZOS = {
  ojo: { nombre: "Ojo arcano", coste: 1 },
  eco: { nombre: "Eco", coste: 1 },
  llama: { nombre: "Llama de la verdad", coste: 2 },
  sello: { nombre: "Romper sello", coste: 3 },
};

let mana = MANA_MAXIMO;
let hechizo_activo = ""; // hechizo que está esperando a que se elija una rueda
let eco_usado = false;
let ojo_usado = [false, false, false];
let llama_usada = [false, false, false];

// Al pulsar el botón de un hechizo
function pulsar_hechizo(id) {
  if (bloqueado || terminada || mana < HECHIZOS[id].coste) {
    return;
  }
  if (id == hechizo_activo) {
    cancelar_hechizo();
    return;
  }
  desactivar_hechizo();

  if (id == "eco") {
    lanzar_eco(); // el único que no pide rueda
    return;
  }
  hechizo_activo = id;
  document.body.classList.add("eligiendo");
  document.getElementById("cancelar").hidden = false;
  avisar(HECHIZOS[id].nombre + ": elige una rueda (pulsa sobre su número).");
  refrescar_controles();
}

// Deja de esperar rueda, sin gastar nada
function desactivar_hechizo() {
  hechizo_activo = "";
  document.body.classList.remove("eligiendo");
  document.getElementById("cancelar").hidden = true;
  refrescar_controles();
}

function cancelar_hechizo() {
  if (hechizo_activo != "" && !bloqueado) {
    desactivar_hechizo();
    avisar("Hechizo cancelado. No has gastado maná.");
  }
}

// Al pulsar el número de una rueda
function elegir_rueda(i) {
  if (hechizo_activo == "" || bloqueado || terminada) {
    return;
  }
  if (fijas[i]) {
    avisar("Ese sello ya está abierto. Elige otra rueda.");
  } else if (hechizo_activo == "ojo") {
    lanzar_ojo(i);
  } else if (hechizo_activo == "llama") {
    lanzar_llama(i);
  } else {
    lanzar_sello(i);
  }
}

function lanzar_eco() {
  if (eco_usado) {
    avisar("Ya has usado el Eco en esta partida. No gastas maná.");
    return;
  }
  eco_usado = true;
  let texto = "menos de 14";
  if (secreto1 + secreto2 + secreto3 >= 14) {
    texto = "14 o más";
  }
  gastar("eco", null, `la suma de los tres números es <b>${texto}</b>.`);
}

function lanzar_ojo(i) {
  if (ojo_usado[i]) {
    avisar("El Ojo arcano ya ha mirado esa rueda. No gastas maná.");
    return;
  }
  ojo_usado[i] = true;
  let texto = "impar";
  if (secreto_de(i) % 2 == 0) {
    texto = "par";
  }
  gastar("ojo", i, `el número de la rueda ${i + 1} es <b>${texto}</b>.`);
}

function lanzar_llama(i) {
  if (llama_usada[i]) {
    avisar("La Llama ya ha ardido en esa rueda. No gastas maná.");
    return;
  }
  llama_usada[i] = true;

  // Saca números al azar hasta tener 3 distintos que no sean el secreto
  let quemados = [];
  while (quemados.length < 3) {
    let numero = numero_aleatorio();
    if (numero != secreto_de(i) && !quemados.includes(numero)) {
      quemados.push(numero);
    }
  }
  quemados.sort();
  for (let numero of quemados) {
    marcar_quemado(i, numero);
  }
  gastar("llama", i, `en la rueda ${i + 1} no está <b>${quemados.join(", ")}</b>.`);
}

function lanzar_sello(i) {
  girar_hasta(i, secreto_de(i));
  pista_visual(i, "correcto");
  fijar_rueda(i);
  gastar("sello", i, `el número de la rueda ${i + 1} es <b>${secreto_de(i)}</b>.`);
  document.getElementById("pistas").innerHTML = ""; // las pistas escritas ya no valen
  if (fijas[0] && fijas[1] && fijas[2]) {
    avisar("Los tres sellos están abiertos. Pulsa «Probar combinación».");
  }
  alAcertarRueda(i);
}

// Cobra el hechizo y apunta lo averiguado en el panel de visiones
function gastar(id, rueda, texto) {
  mana -= HECHIZOS[id].coste;
  desactivar_hechizo();
  mostrar_mana();

  let frase = HECHIZOS[id].nombre + ": " + texto;
  if (document.querySelectorAll(".vision").length == 0) {
    document.getElementById("visiones").innerHTML = "";
  }
  document.getElementById("visiones").innerHTML +=
    `<div class="vision"><svg aria-hidden="true"><use href="#i-${id}"/></svg><span>${frase}</span></div>`;
  avisar(frase);
  alLanzarHechizo(id, rueda);
}

function mostrar_mana() {
  for (let n = 1; n <= MANA_MAXIMO; n++) {
    document.getElementById("gema" + n).classList.toggle("vacia", n > mana);
  }
  document.getElementById("mana").setAttribute("aria-label", `Maná: ${mana} de ${MANA_MAXIMO}`);
}

// Deja los hechizos como al principio
function reiniciar_hechizos() {
  mana = MANA_MAXIMO;
  eco_usado = false;
  ojo_usado = [false, false, false];
  llama_usada = [false, false, false];
  document.getElementById("visiones").innerHTML = "Todavía no has visto nada";
  desactivar_hechizo();
  mostrar_mana();
}
