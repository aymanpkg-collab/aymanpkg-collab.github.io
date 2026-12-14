// =============================================================
// SONIDO: efectos chiptune hechos con Web Audio (sin archivos).
// Un "oscilador" es un generador de tono: le dices la frecuencia
// (grave o aguda) y la forma de onda ("square" suena a consola).
// =============================================================

let contexto_audio = null; // se crea al primer sonido (los navegadores lo exigen)
let silencio = false;

// Recuperamos si el usuario lo había silenciado (se guarda en el navegador)
try {
  silencio = localStorage.getItem("calculadora_silencio") == "si";
} catch (error) {
  silencio = false; // si localStorage no está disponible, seguimos con sonido
}

// Cada sonido es una lista de notas: [frecuencia, empieza, dura, onda, frecuencia_final]
// (empieza y dura en segundos; si hay frecuencia_final, el tono se desliza hasta ella)
const SONIDOS = {
  clic: [[880, 0, 0.04, "square"]],
  agregar: [[523, 0, 0.07, "square"], [659, 0.07, 0.07, "square"], [784, 0.14, 0.12, "square"]],
  error: [[220, 0, 0.1, "square"], [160, 0.1, 0.18, "square"]],
  eliminar: [[600, 0, 0.15, "square", 200]],
  victoria: [
    [523, 0, 0.1, "square"], [659, 0.1, 0.1, "square"], [784, 0.2, 0.1, "square"],
    [1047, 0.3, 0.3, "square"],
  ],
  derrota: [[392, 0, 0.15, "triangle"], [330, 0.15, 0.15, "triangle"], [262, 0.3, 0.35, "triangle"]],
  cuenta: [[440, 0, 0.08, "square"]],
  ya: [[880, 0, 0.18, "square"]],
  salto: [[300, 0, 0.12, "square", 700]],
  moneda: [[988, 0, 0.05, "square"], [1319, 0.05, 0.12, "square"]],
  golpe: [[200, 0, 0.08, "square", 80]],
  dano: [[300, 0, 0.25, "sawtooth", 60]],
  gol: [[523, 0, 0.08, "square"], [784, 0.08, 0.08, "square"], [1047, 0.16, 0.25, "square"]],
  chute: [[150, 0, 0.06, "triangle", 90]],
  disparo: [["ruido", 0, 0.08]],
  vacio: [[1200, 0, 0.02, "square"]],
  recarga: [[400, 0, 0.05, "square"], [600, 0.08, 0.05, "square"]],
  picar: [[180, 0, 0.05, "square", 120]],
  diamante: [[1319, 0, 0.06, "square"], [1760, 0.06, 0.15, "square"]],
  explosion: [["ruido", 0, 0.45]],
  perfecto: [[1047, 0, 0.06, "square"], [1568, 0.06, 0.12, "square"]],
  caer: [[400, 0, 0.3, "triangle", 100]],
};

function obtener_audio() {
  if (contexto_audio == null) {
    if (typeof AudioContext == "undefined") {
      return null; // navegador sin Web Audio: no sonará nada, pero no falla
    }
    contexto_audio = new AudioContext();
  }
  if (contexto_audio.state == "suspended") {
    contexto_audio.resume();
  }
  return contexto_audio;
}

// Ruido blanco (para disparos y explosiones): valores al azar
function tocar_ruido(audio, empieza, dura) {
  let muestras = Math.floor(audio.sampleRate * dura);
  let buffer = audio.createBuffer(1, muestras, audio.sampleRate);
  let datos = buffer.getChannelData(0);
  for (let i = 0; i < muestras; i++) {
    datos[i] = Math.random() * 2 - 1;
  }
  let fuente = audio.createBufferSource();
  fuente.buffer = buffer;
  let volumen = audio.createGain();
  volumen.gain.setValueAtTime(0.12, empieza);
  volumen.gain.exponentialRampToValueAtTime(0.001, empieza + dura);
  fuente.connect(volumen);
  volumen.connect(audio.destination);
  fuente.start(empieza);
}

function sonar(nombre) {
  if (silencio) {
    return;
  }
  let notas = SONIDOS[nombre];
  if (notas == undefined) {
    return;
  }
  let audio = obtener_audio();
  if (audio == null) {
    return;
  }
  let ahora = audio.currentTime;

  for (let i = 0; i < notas.length; i++) {
    let nota = notas[i];
    let empieza = ahora + nota[1];
    let dura = nota[2];

    if (nota[0] == "ruido") {
      tocar_ruido(audio, empieza, dura);
      continue;
    }

    let oscilador = audio.createOscillator();
    let volumen = audio.createGain();
    oscilador.type = nota[3];
    oscilador.frequency.setValueAtTime(nota[0], empieza);
    if (nota[4] != undefined) {
      oscilador.frequency.linearRampToValueAtTime(nota[4], empieza + dura);
    }
    // Volumen bajito y que se apague al final (si no, hace "clic")
    volumen.gain.setValueAtTime(0.06, empieza);
    volumen.gain.exponentialRampToValueAtTime(0.001, empieza + dura);
    oscilador.connect(volumen);
    volumen.connect(audio.destination);
    oscilador.start(empieza);
    oscilador.stop(empieza + dura + 0.02);
  }
}

// Botón 🔊/🔇 de la cabecera
function cambiar_silencio() {
  silencio = !silencio;
  try {
    localStorage.setItem("calculadora_silencio", silencio ? "si" : "no");
  } catch (error) {
    // sin localStorage no se guarda, pero el botón sigue funcionando
  }
  actualizar_boton_sonido();
  sonar("clic");
}

function actualizar_boton_sonido() {
  let boton = document.getElementById("boton_sonido");
  if (boton == null) {
    return;
  }
  if (silencio) {
    boton.value = "🔇 SIN SONIDO";
  } else {
    boton.value = "🔊 SONIDO";
  }
}

actualizar_boton_sonido();
