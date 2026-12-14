// Intro, victoria y derrota. Cada escena es una lista de pasos con su momento (en milisegundos).

let escena = ""; // "", "intro", "prologo", "victoria" o "derrota"
let momento_inicio = 0; // para no saltar la cinemática sin querer al empezar
let fuerza = 1; // de 1 a 6, según el maná guardado y los intentos

// ---------- intro ----------

function abrir_intro() {
  escena = "intro";
  document.querySelector(".hero").inert = true; // el juego no se puede tocar mientras tanto
  document.body.classList.add("en-intro", "sin-interfaz");
  document.getElementById("intro").hidden = false;
  document.getElementById("comenzar").focus();
}

// Con «Saltar intro» se va directo al juego
function cerrar_intro() {
  if (escena == "intro") {
    empezar_partida();
  }
}

// Quita la escena que haya y deja el juego listo
function empezar_partida() {
  cancelar_efectos();
  limpiar_escena();
  activar_sonido();
  document.getElementById("ventana0").focus({ preventScroll: true });
  scrollTo(0, 0);
}

// ---------- prólogo: unos 14 segundos, después de «Comenzar» ----------

// Orden en que el mundo pierde el color
const PERDIDAS = [
  ["cielo", "sol", "nubes-altas"],
  ["montanas", "niebla"],
  ["campos", "rio"],
  ["bosque", "bosque-cerca"],
  ["aldea", "nubes"],
];

function ver_prologo() {
  if (escena != "intro") {
    return;
  }
  escena = "prologo";
  momento_inicio = performance.now();
  activar_sonido();
  parar_ambiente();
  quitar_escenario();
  document.querySelector(".hero").inert = true;
  document.getElementById("cine").hidden = false;
  document.body.classList.add("en-cine", "sin-interfaz", "cine-caida", "cine-alto", "con-vida");
  for (let parte of document.querySelectorAll(".parte")) {
    parte.classList.add("restaurada");
  }
  document.getElementById("saltar").focus({ preventScroll: true });

  programar(400, function () {
    mostrar_texto("Hubo un tiempo en que la magia daba color al mundo.");
    MUSICA.recuerdo();
  });
  programar(4300, prologo_perdida);
  programar(8200, prologo_cofre);
  programar(11200, prologo_mago);
  programar(14400, cerrar_prologo);
}

function prologo_perdida() {
  mostrar_texto("Hasta que alguien la encerró… y todo se apagó.");
  MUSICA.perdida();
  document.body.classList.remove("con-vida");
  poner_tension(0.6);
  programar(300, lanzar_relampago);
  for (let n = 0; n < PERDIDAS.length; n++) {
    programar(500 + n * 550, function () {
      for (let id of PERDIDAS[n]) {
        document.getElementById(id).classList.remove("restaurada");
      }
    });
  }
}

// La cámara baja hasta el cofre
function prologo_cofre() {
  mostrar_texto("Su último resto, el Alba, duerme tras tres sellos.");
  document.body.classList.remove("cine-alto");
  poner_tension(0.2);
  for (let i = 0; i < 3; i++) {
    programar(1300 + i * 350, function () {
      let ventana = centro_de("ventana" + i);
      onda(ventana.x, ventana.y, ventana.ancho, ORO, 0.7, 5);
      soltar(8, ventana.x, ventana.y, { forma: "runa", color: ORO, fuerza: 130, tam: 15 });
      SONIDOS.clic(i * 4);
    });
  }
}

function prologo_mago() {
  mostrar_texto("Solo queda un mago: tú. Tienes 5 intentos.");
  SONIDOS.comenzar();
  poner_tension(0);
  document.getElementById("mago").classList.add("alza");
  for (let n = 0; n < 10; n++) {
    programar(n * 130, function () {
      let orbe = centro_de("orbe");
      soltar(3, orbe.x, orbe.y, { color: ORO, fuerza: 150, vida: 1.1, tam: 13 });
    });
  }
}

// Al acabar o al saltarlo
function cerrar_prologo() {
  if (escena == "prologo") {
    empezar_partida();
  }
}

// ---------- victoria ----------

// Qué partes del mundo recupera cada onda y qué texto la acompaña
const ONDAS = [
  { texto: "Vuelve el cielo.", partes: ["cielo", "sol", "nubes-altas"] },
  { texto: "Despiertan las montañas.", partes: ["montanas", "niebla"] },
  { texto: "Florecen los campos.", partes: ["campos"] },
  { texto: "Corre de nuevo el río.", partes: ["rio"] },
  { texto: "Respira el bosque.", partes: ["bosque", "bosque-cerca"] },
  { texto: "Se encienden los hogares.", partes: ["aldea", "nubes"] },
];

function abrir_cinematica(intentos, mana) {
  escena = "victoria";
  momento_inicio = performance.now();
  fuerza = mana + 1;
  if (intentos == 1) {
    fuerza = mana + 3;
  } else if (intentos <= 3) {
    fuerza = mana + 2;
  }
  parar_ambiente();
  document.querySelector(".hero").inert = true;
  document.body.classList.add("en-cine", "sin-interfaz");
  document.getElementById("cine").hidden = false;
  poner_tension(0.75);
  programar(800, () => document.getElementById("saltar").focus({ preventScroll: true }));

  let guion = guion_completo();
  if (sin_movimiento()) {
    guion = guion_tranquilo();
  }
  for (let [momento, paso] of guion) {
    programar(momento, paso);
  }
}

function guion_completo() {
  let guion = [
    [700, escena_sellos],
    [3400, escena_abrir],
    [5300, escena_absorber],
    [9100, escena_destello],
    [16000, escena_final],
    [20600, cerrar_cinematica],
  ];
  for (let n = 0; n < ONDAS.length; n++) {
    guion.push([9500 + n * 1050, () => restaurar_parte(n)]);
  }
  return guion;
}

// Con «movimiento reducido»: solo textos y el color que vuelve poco a poco
function guion_tranquilo() {
  let guion = [
    [200, () => mostrar_texto("Los tres sellos ceden y el cofre se abre.")],
    [2400, abrir_tapa],
    [2600, () => poner_tension(0)],
    [9600, () => mostrar_texto(texto_final())],
    [12500, cerrar_cinematica],
  ];
  for (let n = 0; n < ONDAS.length; n++) {
    guion.push([3000 + n * 1050, () => restaurar_parte(n)]);
  }
  return guion;
}

function mostrar_texto(texto) {
  let caja = document.getElementById("cine-texto");
  caja.innerHTML = texto;
  animar(caja, [{ opacity: 0 }, { opacity: 1 }], { duration: 500 });
}

function texto_final() {
  if (fuerza >= 5) {
    return "El Alba arde como mil soles. Nadie olvidará tu nombre.";
  } else if (fuerza >= 3) {
    return "El Alba brilla de nuevo. El mundo respira.";
  } else {
    return "Agotado, pero en pie. El mundo vuelve a amanecer.";
  }
}

function escena_sellos() {
  mostrar_texto("Los tres sellos ceden…");
  MUSICA.sellos();
  document.body.classList.add("cine-cerca");
  programar(2300, () => sacudir(9)); // el cofre tiembla antes de abrirse
  for (let i = 0; i < 3; i++) {
    programar(400 + i * 650, function () {
      partir_sello(i, 220);
      programar(220, function () {
        MUSICA.romper(i);
        sacudir(4 + i * 2);
      });
    });
  }
}

function abrir_tapa() {
  document.body.classList.add("cofre-abierto");
}

function escena_abrir() {
  mostrar_texto("…y el Alba despierta.");
  MUSICA.abrir();
  abrir_tapa();
  // Motas que suben por la columna de luz
  for (let n = 0; n < 14; n++) {
    programar(300 + n * 130, function () {
      let c = centro_de("cofre");
      soltar(4, c.x, c.y - c.ancho * 0.2, {
        ancho: c.ancho * 0.25,
        angulo: -Math.PI / 2,
        apertura: 0.5,
        fuerza: 340,
        vida: 1.5,
        tam: 22,
      });
    });
  }
}

// Punto donde flota el mago: de ahí nacen las ondas
function punto_mago() {
  return { x: innerWidth / 2, y: innerHeight * 0.42 };
}

// Calcula cuánto tiene que moverse el mago desde su sitio hasta ese punto
function colocar_mago() {
  let mago = document.getElementById("mago");
  // Se mide sin el desplazamiento anterior (hace falta si cambia el tamaño de la ventana)
  mago.style.transition = "none";
  mago.style.translate = "0 0";
  mago.style.scale = "1";
  let c = centro_de("mago");
  let alto = mago.getBoundingClientRect().height;
  let destino = punto_mago();
  mago.style.setProperty("--ida", `${destino.x - c.x}px ${destino.y - c.y}px`);
  mago.style.setProperty("--tam", (innerHeight * 0.34) / alto);
  mago.style.translate = "";
  mago.style.scale = "";
  mago.getBoundingClientRect(); // obliga a aplicar lo anterior antes de volver a animar
  mago.style.transition = "";

  let aureola = document.getElementById("aureola");
  aureola.style.left = destino.x + "px";
  aureola.style.top = destino.y + "px";
}

function escena_absorber() {
  mostrar_texto("El último mago la recibe.");
  MUSICA.absorber();
  colocar_mago();
  dibujar_aureola();
  document.body.classList.add("cine-ascenso");
  for (let n = 0; n < 24; n++) {
    programar(700 + n * 110, function () {
      let c = centro_de("cofre");
      let forma = "luz";
      let color = ORO;
      if (n % 3 == 0) {
        forma = "runa";
      }
      if (n % 2 == 0) {
        color = VIOLETA;
      }
      soltar(3, c.x, c.y, {
        forma: forma,
        color: color,
        ancho: c.ancho * 0.7,
        alto: 60,
        fuerza: 420,
        vida: 1.1,
        tam: 20,
        hacia: punto_mago(),
      });
    });
  }
}

// Círculos de runas: de 2 a 4 según la fuerza
function dibujar_aureola() {
  let circulos = 2 + Math.floor(fuerza / 2.5);
  let html = "";
  for (let n = 0; n < circulos; n++) {
    let radio = 70 + n * 34;
    let cuantas = 10 + n * 4;
    let signos = "";
    for (let k = 0; k < cuantas; k++) {
      let puntos = RUNAS[k % RUNAS.length].map((valor) => valor * 6);
      signos += `<polyline points="${puntos}" transform="rotate(${(k * 360) / cuantas}) translate(0 ${-radio})"/>`;
    }
    let clase = "circulo";
    if (n % 2 == 1) {
      clase += " al-reves";
    }
    html += `<svg class="${clase}" viewBox="-200 -200 400 400" style="--n:${n}">
      <circle r="${radio - 13}"/><circle r="${radio + 13}"/>${signos}</svg>`;
  }
  document.getElementById("aureola").innerHTML = html;
}

function escena_destello() {
  mostrar_texto("Y la luz vuelve al mundo.");
  MUSICA.destello();
  programar(300, MUSICA.restaurar);
  document.body.classList.remove("cine-cerca");
  document.body.classList.add("cine-alto"); // la cámara sube: se ve el valle
  document.getElementById("mago").classList.add("alza");
  animar(
    document.getElementById("destello"),
    [{ opacity: 0 }, { opacity: 0.95, offset: 0.12 }, { opacity: 0 }],
    { duration: 1300, easing: "ease-out" },
  );
  poner_tension(0);
  let c = punto_mago();
  soltar(40, c.x, c.y, { fuerza: 620, vida: 1.3, tam: 34 });
  soltar(16, c.x, c.y, { forma: "runa", fuerza: 420, vida: 1.6, tam: 22 });
}

// Una onda de color que nace en el mago y devuelve la vida a una parte del mundo
function restaurar_parte(n) {
  let duracion = 1500;
  mostrar_texto(ONDAS[n].texto);
  MUSICA.onda(n);
  if (n == 2) {
    document.body.classList.add("con-flores");
  } else if (n == 5) {
    document.body.classList.add("con-vida");
  }
  for (let id of ONDAS[n].partes) {
    if (id.startsWith("nubes") || id == "niebla" || sin_movimiento()) {
      document.getElementById(id).classList.add("restaurada"); // con su transición de color
    } else {
      revelar(id, duracion);
    }
  }
  let c = punto_mago();
  let color = ORO;
  if (n % 2 == 1) {
    color = ROSA;
  }
  onda(c.x, c.y, radio_pantalla(c), color, duracion / 1000, 4 + fuerza);
  soltar(8 + fuerza * 2, c.x, c.y, { fuerza: 520, vida: 1.2, tam: 20 });
}

// Distancia hasta la esquina más lejana: con ese radio el círculo cubre toda la pantalla
function radio_pantalla(c) {
  return Math.hypot(Math.max(c.x, innerWidth - c.x), Math.max(c.y, innerHeight - c.y)) * 1.1;
}

// Pone encima una copia en color y la descubre con un círculo que crece
function revelar(id, duracion) {
  let capa = document.getElementById(id);
  let copia = capa.cloneNode(true);
  copia.removeAttribute("id");
  copia.classList.add("restaurada", "copia-color");
  for (let defs of copia.querySelectorAll("defs")) {
    defs.remove(); // los degradados del original sirven para la copia
  }
  capa.after(copia);
  let c = punto_mago();
  let caja = capa.getBoundingClientRect();
  let lugar = `at ${c.x - caja.x}px ${c.y - caja.y}px`;
  animar(
    copia,
    [{ clipPath: `circle(0px ${lugar})` }, { clipPath: `circle(${radio_pantalla(c)}px ${lugar})` }],
    { duration: duracion, fill: "forwards" },
    function () {
      capa.classList.add("restaurada");
      copia.remove();
    },
  );
}

function escena_final() {
  mostrar_texto(texto_final());
  document.body.classList.add("cine-final");
  MUSICA.final();
  // Fuegos mágicos: de 4 a 9 según la fuerza (menos de 3 por segundo, para que no parpadee)
  let cuantos = 3 + fuerza;
  for (let n = 0; n < cuantos; n++) {
    programar(200 + n * (3300 / cuantos), lanzar_fuego);
  }
}

// Un cohete sube y estalla en un color del juego
function lanzar_fuego() {
  let colores = [ORO, VIOLETA, ROSA, CELESTE, "#ffb48a"];
  let color = colores[Math.floor(azar(0, colores.length))];
  let x = innerWidth * azar(0.12, 0.88);
  let y = innerHeight * azar(0.14, 0.34);
  let suelo = innerHeight * 0.62;
  soltar(5, x, suelo, {
    fuerza: (suelo - y) / 0.45, // velocidad para llegar arriba en 0,45 s
    angulo: -Math.PI / 2,
    apertura: 0.04,
    vida: 0.5,
    tam: 14,
  });
  programar(430, function () {
    MUSICA.fuego();
    soltar(36, x, y, { color: color, fuerza: 210 + fuerza * 12, caida: 130, vida: 1.4, tam: 22 });
    soltar(5, x, y, { forma: "runa", color: color, fuerza: 90, caida: 40, vida: 1.5, tam: 18 });
  });
}

// Final de la cinemática, por acabar o por saltarla: el mundo queda siempre restaurado
function cerrar_cinematica() {
  if (escena != "victoria") {
    return;
  }
  escena = "";
  cancelar_efectos();
  quitar_escenario();
  poner_tension(0);
  document.body.classList.add("cofre-abierto", "con-flores", "con-vida", "mundo-vivo");
  document.body.classList.toggle("con-arcoiris", fuerza >= 5);
  for (let parte of document.querySelectorAll(".parte")) {
    parte.classList.add("restaurada");
  }
  reanudar_sonido();
  document.getElementById("reiniciar").focus({ preventScroll: true });
  document.getElementById("panel-estado").scrollIntoView({ block: "nearest" });
}

// Los primeros instantes no cuentan: una pulsación repetida en «Probar» saltaría sin querer
function saltar() {
  if (performance.now() - momento_inicio < 600) {
    return;
  }
  if (escena == "prologo") {
    cerrar_prologo();
  } else if (escena == "victoria") {
    cerrar_cinematica();
  } else if (escena == "derrota") {
    cerrar_derrota();
  }
}

// Quita bandas, cámara y textos
function quitar_escenario() {
  document.querySelector(".hero").inert = false;
  document.body.classList.remove(
    "en-cine", "en-intro", "sin-interfaz", "cine-cerca", "cine-ascenso", "cine-alto", "cine-final",
    "cine-caida", "cine-noche",
  );
  document.getElementById("cine").hidden = true;
  document.getElementById("intro").hidden = true;
  document.getElementById("cine-texto").innerHTML = "";
  document.getElementById("aureola").innerHTML = "";
  document.getElementById("mago").classList.remove("alza");
  // Todo vuelve a su sitio de golpe: así los botones se pueden pulsar enseguida
  let piezas = document.querySelectorAll("#mundo, #torre, .cofre, .pedestal, .mago");
  for (let pieza of piezas) {
    pieza.style.transition = "none";
    pieza.getBoundingClientRect(); // obliga a aplicar el cambio
    pieza.style.transition = "";
  }
}

// ---------- derrota ----------

// Es el reverso de la victoria: en vez de volver el color, el mundo se apaga por partes
const SOMBRAS = [
  { texto: "Se apagan los hogares.", partes: ["aldea", "nubes"] },
  { texto: "Calla el bosque.", partes: ["bosque", "bosque-cerca"] },
  { texto: "Se detiene el río.", partes: ["rio", "campos"] },
  { texto: "Y el cielo se cierra.", partes: ["montanas", "niebla", "cielo", "sol", "nubes-altas"] },
];

function empezar_derrota() {
  escena = "derrota";
  momento_inicio = performance.now();
  parar_ambiente();
  document.querySelector(".hero").inert = true;
  let guion = guion_derrota();
  if (sin_movimiento()) {
    guion = guion_derrota_tranquilo();
  }
  // Se espera un momento para que se vea estallar el último cristal
  programar(900, function () {
    document.body.classList.add("en-cine", "cine-caida", "sin-interfaz");
    document.getElementById("cine").hidden = false;
    poner_tension(0.5);
    document.getElementById("saltar").focus({ preventScroll: true });
  });
  for (let [momento, paso] of guion) {
    programar(momento, paso);
  }
}

function guion_derrota() {
  let guion = [
    [1100, derrota_cristal],
    [3700, derrota_cofre],
    [6600, derrota_piedra],
    [9600, derrota_valle],
    [16000, derrota_noche],
    [21500, cerrar_derrota],
  ];
  for (let n = 0; n < SOMBRAS.length; n++) {
    guion.push([10600 + n * 1250, () => apagar_parte(n)]);
  }
  return guion;
}

// Con «movimiento reducido»: solo textos y el mundo que se oscurece
function guion_derrota_tranquilo() {
  let guion = [
    [1100, derrota_cristal],
    [3400, derrota_piedra],
    [11000, derrota_noche],
    [15500, cerrar_derrota],
  ];
  for (let n = 0; n < SOMBRAS.length; n++) {
    guion.push([5600 + n * 1250, () => apagar_parte(n)]);
  }
  return guion;
}

function derrota_cristal() {
  mostrar_texto("La última luz se apaga…");
  SONIDOS.derrota();
  document.body.classList.add("derrota", "cine-cerca");
}

// El cofre le roba la magia: las luces viajan del mago al cofre
function derrota_cofre() {
  mostrar_texto("…y el cofre devora tu magia.");
  MUSICA.devorar();
  for (let n = 0; n < 20; n++) {
    programar(n * 120, function () {
      let mago = centro_de("mago");
      let color = VIOLETA;
      let forma = "luz";
      if (n % 2 == 0) {
        color = ORO;
      }
      if (n % 3 == 0) {
        forma = "runa";
      }
      soltar(4, mago.x, mago.y, {
        forma: forma,
        color: color,
        ancho: mago.ancho * 0.3,
        alto: 80,
        fuerza: 300,
        vida: 1.2,
        tam: 18,
        hacia: centro_de("cofre"),
      });
    });
  }
  programar(2300, function () {
    let cofre = centro_de("cofre");
    onda(cofre.x, cofre.y, cofre.ancho, VIOLETA, 0.8, 7);
    sacudir(10);
  });
}

function derrota_piedra() {
  mostrar_texto("El último mago se convierte en piedra.");
  MUSICA.piedra();
  document.body.classList.add("mago-piedra");
  for (let n = 0; n < 16; n++) {
    programar(n * 130, function () {
      let mago = centro_de("mago");
      soltar(3, mago.x, mago.y, {
        forma: "esquirla",
        color: CENIZA,
        ancho: mago.ancho * 0.35,
        alto: 110,
        fuerza: 70,
        caida: 160,
        vida: 1.2,
        tam: 9,
      });
    });
  }
}

// La cámara sube y la tormenta cubre el valle
function derrota_valle() {
  mostrar_texto("Sin magia, el mundo se rinde.");
  document.body.classList.remove("cine-cerca");
  document.body.classList.add("cine-alto");
  MUSICA.valle();
  for (let n = 0; n < 90; n++) {
    programar(900 + n * 70, soltar_lluvia);
  }
  for (let momento of [1200, 3300, 5400]) {
    programar(momento, lanzar_relampago);
  }
}

function apagar_parte(n) {
  mostrar_texto(SOMBRAS[n].texto);
  MUSICA.apagar(n);
  for (let id of SOMBRAS[n].partes) {
    document.getElementById(id).classList.add("apagada");
  }
  poner_tension(0.5 + (n + 1) * 0.12);
}

// Todo queda negro, salvo una chispa: se puede volver a intentar
function derrota_noche() {
  mostrar_texto("Todo es oscuridad.");
  document.body.classList.add("cine-noche");
  programar(2200, function () {
    mostrar_texto("Pero una chispa aún respira. ¿Lo intentarás otra vez?");
    MUSICA.chispa();
  });
}

// Final de la derrota, por acabar o por saltarla: el mundo queda siempre a oscuras
function cerrar_derrota() {
  if (escena != "derrota") {
    return;
  }
  escena = "";
  cancelar_efectos();
  quitar_escenario();
  document.body.classList.add("derrota", "mago-piedra");
  poner_tension(1);
  for (let parte of document.querySelectorAll(".parte")) {
    parte.classList.add("apagada");
  }
  document.getElementById("reiniciar").focus({ preventScroll: true });
  document.getElementById("panel-estado").scrollIntoView({ block: "nearest" });
}

function soltar_lluvia() {
  soltar(5, innerWidth / 2, -20, {
    forma: "lluvia",
    color: "#a9b4ff",
    ancho: innerWidth * 0.6,
    angulo: 1.75,
    apertura: 0.02,
    fuerza: 1500,
    vida: 0.9,
  });
}

// Un solo destello suave y un rayo en el cielo
function lanzar_relampago() {
  SONIDOS.trueno();
  let x = innerWidth * azar(0.3, 0.7);
  rayo({ x: x, y: 0 }, { x: x + azar(-90, 90), y: innerHeight * 0.34 }, "#c9b8ff", 0.5, 4);
  animar(
    document.getElementById("relampago"),
    [{ opacity: 0 }, { opacity: 0.35, offset: 0.1 }, { opacity: 0 }],
    { duration: 700 },
  );
}

// ---------- vida que aparece al restaurar ----------

// Flores, humo, luces en las casas y pájaros. Se crean una vez y están ocultos hasta ganar.
// Los puntos son coordenadas del dibujo del paisaje (1366 x 768).
const CHIMENEAS = [[595, 300], [478, 304], [410, 306], [550, 319], [436, 322], [357, 324], [506, 339], [303, 340]];
const VENTANAS = [
  [558, 342], [506, 364], [583, 349], [437, 344], [360, 347],
  [306, 366], [549, 354], [522, 330], [411, 325], [479, 323],
];

function crear_vida() {
  let flores = "";
  for (let n = 0; n < 110; n++) {
    // Las multiplicaciones reparten las flores sin que se vea un orden
    let x = (n * 397) % 1400;
    let y = 262 + ((n * 53) % 100) * 3.6;
    let tam = 0.25 + (y - 250) / 330; // más cerca, más grande
    let color = ["#ff8fb8", "#fff3b8", "#c59bff", "#ffb04f"][n % 4];
    flores += `<g transform="translate(${x} ${y}) scale(${tam})"><use class="brote" href="#flor" style="color:${color};--n:${n % 22}"/></g>`;
  }
  document.getElementById("flores").innerHTML = flores;

  let vida = "";
  for (let [x, y] of CHIMENEAS) {
    for (let k = 0; k < 3; k++) {
      vida += `<circle class="humo" cx="${x}" cy="${y}" r="4" style="--n:${k}"/>`;
    }
  }
  for (let [x, y] of VENTANAS) {
    vida += `<circle cx="${x}" cy="${y}" r="11" fill="url(#luz-casa)"/>`;
    vida += `<rect x="${x - 2}" y="${y - 2.5}" width="4" height="5" fill="#fff3b8"/>`;
  }
  for (let n = 0; n < 7; n++) {
    let y = 150 + ((n * 29) % 60);
    vida += `<g transform="translate(${n * 34} ${y})"><path class="ave" style="--n:${n}" d="M-9 -4Q-4 -7 0 0Q4 -7 9 -4"/></g>`;
  }
  document.getElementById("vida").innerHTML = vida;

  // Rayos de sol: triángulos que salen del sol y se abren sobre el valle
  let rayos = '<radialGradient id="luz-rayo" gradientUnits="userSpaceOnUse" cx="520" cy="165" r="620">';
  rayos += '<stop offset=".05" stop-color="#fff0b8" stop-opacity=".38"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>';
  for (let n = 0; n < 11; n++) {
    let angulo = -0.15 + n * 0.33;
    let ancho = 0.05 + (n % 3) * 0.025;
    let x1 = 520 + Math.cos(angulo - ancho) * 700;
    let y1 = 165 + Math.sin(angulo - ancho) * 700;
    let x2 = 520 + Math.cos(angulo + ancho) * 700;
    let y2 = 165 + Math.sin(angulo + ancho) * 700;
    rayos += `<polygon points="520,165 ${x1},${y1} ${x2},${y2}" fill="url(#luz-rayo)"/>`;
  }
  document.getElementById("rayos-sol").innerHTML = rayos;
}

// Deja el escenario como al principio de una partida
function limpiar_escena() {
  escena = "";
  quitar_escenario();
  document.body.classList.remove(
    "cofre-abierto", "con-flores", "con-vida", "mundo-vivo", "con-arcoiris", "derrota", "mago-piedra",
  );
  poner_tension(0);
  for (let parte of document.querySelectorAll(".parte")) {
    parte.classList.remove("restaurada", "apagada");
  }
}

document.addEventListener("keydown", function (evento) {
  if (evento.key != "Escape") {
    return;
  }
  if (escena == "intro") {
    cerrar_intro();
  } else {
    saltar();
  }
});

addEventListener("resize", function () {
  if (document.body.classList.contains("cine-ascenso")) {
    colocar_mago();
  }
});
