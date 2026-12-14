// Efectos del juego. El juego avisa aquí de lo que pasa (funciones «al...», al final del archivo)
// cuando ya ha actualizado sus datos y la pantalla. Las ruedas se numeran 0, 1 y 2.

const ORO = "#ffd36b";
const VIOLETA = "#b78cff";
const ROSA = "#ff9ec7";
const BRASA = "#ff7a3c";
const CELESTE = "#7ff3ff";
const CENIZA = "#8d8794";

// ---------- control central: temporizadores, bloqueo y limpieza ----------

let temporizadores = new Set();
let animaciones = new Set();
let bloqueos = new Set(); // cada efecto tiene su número: uno no puede desbloquear a otro
let ultimo_bloqueo = 0;
let foco_anterior = null;

// Como setTimeout, pero se puede cancelar todo junto
function programar(milisegundos, funcion) {
  let numero = setTimeout(function () {
    temporizadores.delete(numero);
    funcion();
  }, milisegundos);
  temporizadores.add(numero);
}

// Bloquea los controles y los suelta solo al pasar el tiempo.
// El tiempo es también el seguro: no depende de que la animación termine bien.
function bloquear_durante(milisegundos) {
  ultimo_bloqueo++;
  let numero = ultimo_bloqueo;
  if (bloqueos.size == 0) {
    foco_anterior = document.activeElement; // un botón desactivado pierde el foco del teclado
  }
  bloqueos.add(numero);
  bloquearControles();
  programar(milisegundos, function () {
    bloqueos.delete(numero);
    if (bloqueos.size > 0) {
      return; // todavía hay otro efecto en marcha
    }
    desbloquearControles();
    if (document.activeElement == document.body && !terminada) {
      foco_anterior.focus({ preventScroll: true });
    }
  });
}

// Como elemento.animate, pero se puede cancelar todo junto
function animar(elemento, fotogramas, opciones, al_acabar) {
  let animacion = elemento.animate(fotogramas, opciones);
  animaciones.add(animacion);
  animacion.onfinish = function () {
    animaciones.delete(animacion);
    if (al_acabar) {
      al_acabar();
    }
  };
}

// Quita todo lo que esté a medias: lo usan reiniciar y saltar
function cancelar_efectos() {
  for (let numero of temporizadores) {
    clearTimeout(numero);
  }
  temporizadores.clear();
  for (let animacion of animaciones) {
    animacion.onfinish = null;
    animacion.cancel();
  }
  animaciones.clear();
  for (let elemento of document.querySelectorAll(".fx, .copia-color")) {
    elemento.remove();
  }
  particulas = [];
  trazos = [];
  parar_sonidos();
  document.getElementById("mago").classList.remove("alza");
  bloqueos.clear();
  desbloquearControles();
}

function sin_movimiento() {
  return menos_movimiento.matches;
}

// Centro de un elemento en la pantalla
function centro_de(id) {
  let caja = document.getElementById(id).getBoundingClientRect();
  return { x: caja.x + caja.width / 2, y: caja.y + caja.height / 2, ancho: caja.width };
}

// Oscurece el cielo y acerca la tormenta: de 0 (nada) a 1 (todo)
function poner_tension(valor) {
  document.querySelector(".hero").style.setProperty("--tension", valor);
}

// El fondo sonoro vuelve solo si el audio ya se había activado con un clic
function reanudar_sonido() {
  if (audio != null) {
    activar_sonido();
  }
}

// ---------- lienzo de partículas ----------

const MAX_PARTICULAS = 150;
let lienzo = document.getElementById("lienzo");
let pincel = lienzo.getContext("2d");
let particulas = []; // luces, runas, esquirlas y lluvia
let trazos = []; // rayos y ondas
let fotograma = 0; // 0 = el bucle está parado
let ultimo_tiempo = 0;
let brillos = {}; // una luz difuminada por color, ya dibujada: copiarla es muy barato

// Runas sencillas hechas con líneas: cada lista son puntos x, y de -1 a 1
const RUNAS = [
  [-0.5, 1, -0.5, -1, 0.5, -0.4, -0.5, 0.1],
  [-0.6, 1, 0, -1, 0.6, 1],
  [-0.5, -1, 0.5, -0.3, -0.5, 0.3, 0.5, 1],
  [0, 1, 0, -1, 0.6, -0.4, 0, 0.1, -0.6, -0.4, 0, -1],
  [-0.6, 0, 0, -1, 0.6, 0, 0, 1, -0.6, 0],
];

function ajustar_lienzo() {
  lienzo.width = innerWidth;
  lienzo.height = innerHeight;
}

function brillo(color) {
  if (!brillos[color]) {
    let hoja = document.createElement("canvas");
    hoja.width = 64;
    hoja.height = 64;
    let pluma = hoja.getContext("2d");
    let degradado = pluma.createRadialGradient(32, 32, 0, 32, 32, 32);
    degradado.addColorStop(0, "#fff");
    degradado.addColorStop(0.2, color);
    degradado.addColorStop(1, color + "00"); // el mismo color, transparente
    pluma.fillStyle = degradado;
    pluma.fillRect(0, 0, 64, 64);
    brillos[color] = hoja;
  }
  return brillos[color];
}

function arrancar_lienzo() {
  if (fotograma == 0 && !document.hidden) {
    ultimo_tiempo = performance.now();
    fotograma = requestAnimationFrame(dibujar);
  }
}

// Valor al azar entre dos números
function azar(minimo, maximo) {
  return minimo + Math.random() * (maximo - minimo);
}

// Suelta partículas. Lo que no se indique en «opciones» toma estos valores
function soltar(cuantas, x, y, opciones) {
  if (sin_movimiento()) {
    return;
  }
  let o = {
    forma: "luz", // luz, runa, esquirla o lluvia
    color: ORO,
    fuerza: 160, // velocidad en píxeles por segundo
    angulo: 0,
    apertura: Math.PI * 2, // en todas direcciones
    caida: 0, // gravedad
    vida: 0.9, // segundos
    tam: 12,
    ancho: 2, // zona de la que salen
    alto: 2,
    hacia: null, // punto que las atrae
    ...opciones, // lo indicado sustituye a lo anterior
  };
  for (let n = 0; n < cuantas && particulas.length < MAX_PARTICULAS; n++) {
    let direccion = o.angulo + azar(-0.5, 0.5) * o.apertura;
    let velocidad = o.fuerza * azar(0.35, 1);
    particulas.push({
      ...o,
      x: x + azar(-1, 1) * o.ancho,
      y: y + azar(-1, 1) * o.alto,
      vx: Math.cos(direccion) * velocidad,
      vy: Math.sin(direccion) * velocidad,
      vida: o.vida * azar(0.6, 1),
      tam: o.tam * azar(0.6, 1.2),
      edad: 0,
      giro: azar(0, 6),
      runa: Math.floor(azar(0, RUNAS.length)),
    });
  }
  arrancar_lienzo();
}

// Rayo quebrado entre dos puntos
function rayo(desde, hasta, color, duracion, grosor) {
  if (sin_movimiento()) {
    return;
  }
  let puntos = [desde];
  for (let n = 1; n < 9; n++) {
    let parte = n / 9;
    puntos.push({
      x: desde.x + (hasta.x - desde.x) * parte + azar(-16, 16),
      y: desde.y + (hasta.y - desde.y) * parte + azar(-16, 16),
    });
  }
  puntos.push(hasta);
  trazos.push({ tipo: "rayo", puntos: puntos, color: color, vida: duracion, edad: 0, grosor: grosor });
  arrancar_lienzo();
}

// Círculo que crece
function onda(x, y, radio, color, duracion, grosor) {
  if (sin_movimiento()) {
    return;
  }
  trazos.push({ tipo: "onda", x: x, y: y, radio: radio, color: color, vida: duracion, edad: 0, grosor: grosor });
  arrancar_lienzo();
}

// Dibuja un fotograma y pide el siguiente mientras quede algo
function dibujar(ahora) {
  let segundos = Math.min((ahora - ultimo_tiempo) / 1000, 0.05); // desde el fotograma anterior
  segundos = Math.max(segundos, 0);
  ultimo_tiempo = ahora;
  pincel.clearRect(0, 0, lienzo.width, lienzo.height);
  pincel.globalCompositeOperation = "lighter"; // las luces se suman al cruzarse
  pincel.lineCap = "round";
  pincel.lineJoin = "round";

  for (let t of trazos) {
    t.edad += segundos;
    dibujar_trazo(t, Math.min(t.edad / t.vida, 1));
  }
  for (let p of particulas) {
    p.edad += segundos;
    mover_particula(p, segundos);
    dibujar_particula(p, Math.max(1 - p.edad / p.vida, 0));
  }
  pincel.globalAlpha = 1;
  trazos = trazos.filter((t) => t.edad < t.vida);
  particulas = particulas.filter((p) => p.edad < p.vida);

  if (trazos.length + particulas.length > 0) {
    fotograma = requestAnimationFrame(dibujar);
  } else {
    fotograma = 0; // no queda nada: el bucle se para y no gasta batería
    pincel.clearRect(0, 0, lienzo.width, lienzo.height);
  }
}

function dibujar_trazo(t, parte) {
  pincel.beginPath();
  if (t.tipo == "onda") {
    pincel.arc(t.x, t.y, t.radio * parte, 0, Math.PI * 2);
  } else {
    for (let punto of t.puntos) {
      pincel.lineTo(punto.x, punto.y);
    }
  }
  // Tres pasadas, de ancha y tenue a fina y blanca: parece luz
  trazar(t.color, t.grosor * 5, 0.18 * (1 - parte));
  trazar(t.color, t.grosor * 2.2, 0.4 * (1 - parte));
  trazar("#ffffff", t.grosor * 0.8, 0.9 * (1 - parte));
}

function trazar(color, ancho, opacidad) {
  pincel.strokeStyle = color;
  pincel.lineWidth = ancho;
  pincel.globalAlpha = opacidad;
  pincel.stroke();
}

function mover_particula(p, segundos) {
  if (p.hacia != null) {
    // Atraída por un punto: se curva y acelera hacia él, con algo de freno
    p.vx += (p.hacia.x - p.x) * 9 * segundos;
    p.vy += (p.hacia.y - p.y) * 9 * segundos;
    p.vx *= 1 - 1.8 * segundos;
    p.vy *= 1 - 1.8 * segundos;
  }
  p.vy += p.caida * segundos;
  p.x += p.vx * segundos;
  p.y += p.vy * segundos;
}

// «queda» va de 1 (recién nacida) a 0 (apagada)
function dibujar_particula(p, queda) {
  pincel.globalAlpha = Math.min(1, queda * 1.6);
  pincel.fillStyle = p.color;
  pincel.strokeStyle = p.color;
  if (p.forma == "luz") {
    let lado = p.tam * (0.5 + queda);
    pincel.drawImage(brillo(p.color), p.x - lado / 2, p.y - lado / 2, lado, lado);
    return;
  }
  pincel.beginPath();
  if (p.forma == "lluvia") {
    pincel.globalAlpha = 0.35;
    pincel.lineWidth = 1.2;
    pincel.moveTo(p.x, p.y);
    pincel.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03);
    pincel.stroke();
  } else if (p.forma == "runa") {
    let signo = RUNAS[p.runa];
    pincel.lineWidth = 2;
    for (let n = 0; n < signo.length; n += 2) {
      pincel.lineTo(p.x + signo[n] * p.tam * 0.5, p.y + signo[n + 1] * p.tam * 0.6);
    }
    pincel.stroke();
  } else {
    // esquirla: un triángulo que gira
    let angulo = p.giro + p.edad * 6;
    for (let n = 0; n < 3; n++) {
      let punta = angulo + n * 2.3;
      pincel.lineTo(p.x + Math.cos(punta) * p.tam * 0.5, p.y + Math.sin(punta) * p.tam * 0.5);
    }
    pincel.fill();
  }
}

addEventListener("resize", ajustar_lienzo);
document.addEventListener("visibilitychange", function () {
  if (document.hidden) {
    cancelAnimationFrame(fotograma);
    fotograma = 0;
  } else if (trazos.length + particulas.length > 0) {
    arrancar_lienzo();
  }
});

// ---------- piezas que se repiten ----------

// Añade un dibujo temporal (clase «fx»). Se quita al acabar o al cancelar
function poner_fx(clase, x, y, lado, html) {
  let caja = document.createElement("div");
  caja.className = "fx " + clase;
  caja.style.cssText = `left:${x}px; top:${y}px; width:${lado}px; height:${lado}px`;
  caja.setAttribute("aria-hidden", "true");
  caja.innerHTML = html;
  document.querySelector(".hero").append(caja);
  return caja;
}

// El mago levanta la vara y lanza un rayo
function lanzar_rayo(destino, color, grosor) {
  if (sin_movimiento()) {
    return;
  }
  let mago = document.getElementById("mago");
  mago.classList.add("alza");
  let vara = centro_de("orbe");
  soltar(10, vara.x, vara.y, { color: color, fuerza: 60, vida: 0.35, tam: 16 });
  programar(170, function () {
    let punta = centro_de("orbe");
    rayo(punta, destino, color, 0.24, grosor);
    programar(70, () => rayo(punta, destino, color, 0.22, grosor * 0.7));
    soltar(16, destino.x, destino.y, { color: color, fuerza: 190, vida: 0.5, tam: 18 });
  });
  programar(520, () => mago.classList.remove("alza"));
}

function sacudir(cuanto) {
  if (sin_movimiento()) {
    return;
  }
  let fotogramas = [0, -1, 0.8, -0.6, 0.35, 0].map((n) => ({ translate: `${n * cuanto}px ${-n * cuanto * 0.4}px` }));
  for (let id of ["mundo", "torre", "cofre", "pedestal", "mago"]) {
    animar(document.getElementById(id), fotogramas, { duration: 360 });
  }
}

// El cristal número n salta en trozos
function estallar_cristal(n) {
  if (sin_movimiento()) {
    return;
  }
  let c = centro_de("cristal" + n);
  for (let k = 0; k < 8; k++) {
    let trozo = poner_fx("trozo", c.x, c.y, azar(8, 15), "");
    let angulo = (k / 8) * Math.PI * 2 + azar(-0.3, 0.3);
    let lejos = azar(22, 46);
    let x = Math.cos(angulo) * lejos;
    let y = Math.sin(angulo) * lejos * 0.6 + 12;
    animar(
      trozo,
      [
        { transform: "translate(-50%, -50%)", opacity: 1 },
        { transform: `translate(${x}px, ${y}px) rotate(${azar(-300, 300)}deg) scale(.3)`, opacity: 0 },
      ],
      { duration: 620, easing: "cubic-bezier(.1, .7, .4, 1)" },
      () => trozo.remove(),
    );
  }
  animar(
    document.getElementById("cristal" + n),
    [{ scale: 1.5, filter: "brightness(3)" }, { scale: 0.9 }, { scale: 1 }],
    { duration: 420 },
  );
}

const DIBUJO_SELLO = `<svg viewBox="0 0 100 100">
  <circle cx="50" cy="50" r="45" fill="#3a1d78ee" stroke="#ffd36b" stroke-width="5"/>
  <circle cx="50" cy="50" r="35" fill="none" stroke="#ffd36b" stroke-width="1.5" stroke-dasharray="5 4"/>
  <path d="M50 18L58 42L82 50L58 58L50 82L42 58L18 50L42 42Z" fill="#ffe08a"/></svg>`;

// Un sello aparece sobre la rueda y, tras la espera, se parte en dos
function partir_sello(i, espera) {
  if (sin_movimiento()) {
    return;
  }
  let c = centro_de("ventana" + i);
  partir_mitad("izquierda", -1, c, espera);
  partir_mitad("derecha", 1, c, espera);
  programar(espera, function () {
    soltar(14, c.x, c.y, { forma: "esquirla", fuerza: 260, caida: 420, vida: 0.8, tam: 13 });
    soltar(8, c.x, c.y, { color: VIOLETA, tam: 26 });
    onda(c.x, c.y, c.ancho * 1.6, ORO, 0.5, 4);
  });
}

// Cada mitad es el sello entero recortado por un lado
function partir_mitad(clase, lado, c, espera) {
  let mitad = poner_fx("sello-fx " + clase, c.x, c.y, c.ancho * 1.25, DIBUJO_SELLO);
  animar(
    mitad,
    [{ opacity: 0, scale: 1.3 }, { opacity: 1, scale: 1 }],
    { duration: 150, fill: "forwards" },
  );
  programar(espera, function () {
    animar(
      mitad,
      [
        { opacity: 1, translate: "0 0", rotate: "0deg" },
        { opacity: 0, translate: `${lado * 46}px 50px`, rotate: lado * 50 + "deg" },
      ],
      { duration: 600, easing: "cubic-bezier(.2, .6, .6, 1)", fill: "forwards" },
      () => mitad.remove(),
    );
  });
}

// ---------- un efecto por hechizo ----------

const EFECTOS = {
  ojo: function (i) {
    let c = centro_de("ventana" + i);
    lanzar_rayo(c, CELESTE, 2);
    let ojo = poner_fx("ojo-fx", c.x, c.y, c.ancho * 2, '<svg class="ico"><use href="#i-ojo"/></svg>');
    let cerrado = "1 0.05"; // aplastado en vertical
    if (sin_movimiento()) {
      cerrado = "1";
    }
    animar(
      ojo,
      [
        { opacity: 0, scale: cerrado },
        { opacity: 1, scale: "1", offset: 0.25 },
        { opacity: 1, scale: "1", offset: 0.75 },
        { opacity: 0, scale: cerrado },
      ],
      { duration: 1100, easing: "ease-in-out" },
      () => ojo.remove(),
    );
    soltar(12, c.x, c.y, { forma: "runa", color: CELESTE, fuerza: 90, vida: 1.1, tam: 15 });
    bloquear_durante(900);
  },

  eco: function () {
    let c = centro_de("cofre");
    lanzar_rayo(c, VIOLETA, 2);
    for (let n = 0; n < 4; n++) {
      programar(200 + n * 190, function () {
        onda(c.x, c.y, c.ancho * 1.15, VIOLETA, 1, 4);
        onda(c.x, c.y, c.ancho * 0.8, ORO, 1, 1.5);
      });
    }
    bloquear_durante(900);
  },

  llama: function (i) {
    let c = centro_de("ventana" + i);
    let base = c.y + c.ancho * 0.5;
    let fuego = { angulo: -Math.PI / 2, apertura: 0.9, ancho: c.ancho * 0.45, caida: -120 };
    lanzar_rayo(c, BRASA, 3);
    for (let n = 0; n < 8; n++) {
      programar(180 + n * 90, function () {
        soltar(6, c.x, base, { ...fuego, color: BRASA, fuerza: 130, vida: 0.7, tam: 34 });
        soltar(2, c.x, base, { ...fuego, color: ORO, fuerza: 170, vida: 0.6, tam: 20 });
        soltar(1, c.x, c.y, { ...fuego, forma: "runa", color: CENIZA, fuerza: 90, vida: 1.6, tam: 15 });
      });
    }
    bloquear_durante(1000);
  },

  sello: function (i) {
    lanzar_rayo(centro_de("ventana" + i), ORO, 6);
    partir_sello(i, 240);
    programar(240, () => sacudir(5));
    bloquear_durante(850);
  },
};

// ---------- enganches: lo que avisa el juego ----------

// Se ha cargado la página y la primera partida está lista
function alIniciar() {
  ajustar_lienzo();
  crear_vida();
  abrir_intro();
}

// El jugador ha girado una rueda y ahora muestra ese número
function alGirar(rueda, numero) {
  SONIDOS.clic(numero);
}

// Se ha probado una combinación válida (las repetidas no avisan)
function alProbar() {
  SONIDOS.rayo();
  lanzar_rayo(centro_de("cofre"), VIOLETA, 4);
  bloquear_durante(620);
}

// El intento no abre el cofre (también en el último, justo antes de alPerder)
function alFallar(intentos) {
  SONIDOS.fallo();
  estallar_cristal(MAX_INTENTOS - intentos + 1);
  programar(260, function () {
    sacudir(4 + intentos);
    poner_tension(intentos * 0.2);
  });
}

// Una rueda queda fija: por acertarla o por Romper sello
function alAcertarRueda(rueda) {
  SONIDOS.acierto(rueda);
  programar(300, function () {
    let c = centro_de("ventana" + rueda);
    onda(c.x, c.y, c.ancho * 1.3, ORO, 0.6, 5);
    soltar(8, c.x, c.y, { fuerza: 130, tam: 16 });
    soltar(9, c.x, c.y, { forma: "runa", fuerza: 120, caida: -60, vida: 1.2, tam: 15 });
    if (!sin_movimiento()) {
      animar(
        document.getElementById("ventana" + rueda),
        [{ filter: "brightness(1.8)" }, { filter: "brightness(1)" }],
        { duration: 600 },
      );
    }
  });
}

// nombre: "ojo", "eco", "llama" o "sello" (en el eco, rueda es null)
function alLanzarHechizo(nombre, rueda) {
  SONIDOS[nombre]();
  EFECTOS[nombre](rueda);
}

// Victoria, con los intentos usados y el maná que ha sobrado
function alGanar(intentos, mana) {
  abrir_cinematica(intentos, mana);
}

// Derrota
function alPerder() {
  empezar_derrota();
}

// Se ha pulsado «Reiniciar juego» y la partida nueva está lista
function alReiniciar() {
  cancelar_efectos();
  limpiar_escena();
  reanudar_sonido();
  // El botón de reiniciar se ha ocultado: el foco del teclado pasa a la primera rueda
  if (document.activeElement == document.body || document.activeElement.id == "reiniciar") {
    document.getElementById("ventana0").focus({ preventScroll: true });
  }
}
