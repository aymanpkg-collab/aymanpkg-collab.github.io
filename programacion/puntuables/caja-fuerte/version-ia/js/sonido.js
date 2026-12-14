// Sonido hecho con Web Audio: no hay archivos de audio, cada nota se calcula al momento.
// El navegador solo deja sonar después de un clic, por eso el audio se crea en activar_sonido().

let audio = null; // el AudioContext (la «mesa de sonido»)
let salida = null; // por aquí pasa todo
let eco_sala = null; // reverberación: da sensación de espacio grande
let silenciado = false;
let fuentes = new Set(); // sonidos en marcha, para poder pararlos
let ambiente = new Set(); // el fondo continuo

// Si el navegador no puede crear el audio, se juega sin sonido
function activar_sonido() {
  try {
    preparar_sonido();
  } catch (error) {
    audio = null;
  }
}

function preparar_sonido() {
  // hasBeenActive: el jugador ya ha hecho clic (la tecla Escape no cuenta para el navegador)
  if (silenciado || (navigator.userActivation && !navigator.userActivation.hasBeenActive)) {
    return;
  }
  if (audio == null) {
    audio = new AudioContext();
    salida = audio.createGain();
    salida.gain.value = 0.7;
    // El compresor evita que el sonido se rompa cuando coinciden muchas notas
    salida.connect(audio.createDynamicsCompressor()).connect(audio.destination);

    eco_sala = audio.createConvolver();
    eco_sala.buffer = crear_ruido(2.2, true);
    let volumen_eco = audio.createGain();
    volumen_eco.gain.value = 0.35;
    eco_sala.connect(volumen_eco).connect(salida);
  }
  if (!document.hidden) {
    audio.resume();
  }
  iniciar_ambiente();
}

// Ruido blanco (valores al azar). Si se apaga poco a poco, sirve de reverberación
function crear_ruido(segundos, se_apaga) {
  let muestras = audio.sampleRate * segundos;
  let buffer = audio.createBuffer(1, muestras, audio.sampleRate);
  let datos = buffer.getChannelData(0);
  for (let n = 0; n < muestras; n++) {
    let volumen = 1;
    if (se_apaga) {
      volumen = (1 - n / muestras) ** 3;
    }
    datos[n] = (Math.random() * 2 - 1) * volumen;
  }
  return buffer;
}

function puede_sonar() {
  return audio != null && !silenciado && !document.hidden;
}

// Conecta una fuente con su volumen y la apunta en la lista
function lanzar_fuente(fuente, filtro, espera, duracion, volumen, ataque, lista) {
  let cuando = audio.currentTime + espera;
  let mando = audio.createGain();
  mando.gain.setValueAtTime(0.0001, cuando);
  mando.gain.linearRampToValueAtTime(volumen, cuando + ataque);
  if (lista == fuentes) {
    mando.gain.exponentialRampToValueAtTime(0.0001, cuando + duracion);
    fuente.stop(cuando + duracion + 0.05);
  }
  if (filtro == null) {
    fuente.connect(mando);
  } else {
    fuente.connect(filtro).connect(mando);
  }
  mando.connect(salida);
  mando.connect(eco_sala);

  let sonido = { fuente: fuente, mando: mando };
  lista.add(sonido);
  fuente.onended = function () {
    lista.delete(sonido);
    mando.disconnect();
  };
}

// Una nota. Si «hasta» es mayor que 0, el tono se desliza hasta esa frecuencia
function nota(frecuencia, espera, duracion, volumen, tipo = "sine", ataque = 0.01, hasta = 0) {
  if (!puede_sonar()) {
    return;
  }
  let fuente = audio.createOscillator();
  let cuando = audio.currentTime + espera;
  fuente.type = tipo;
  fuente.frequency.setValueAtTime(frecuencia, cuando);
  if (hasta > 0) {
    fuente.frequency.exponentialRampToValueAtTime(hasta, cuando + duracion);
  }
  fuente.start(cuando);
  lanzar_fuente(fuente, null, espera, duracion, volumen, ataque, fuentes);
}

// Ruido filtrado: sirve para viento, fuego, truenos y golpes
function soplo(espera, duracion, volumen, tono, hasta = tono, ataque = 0.01) {
  if (!puede_sonar()) {
    return;
  }
  let cuando = audio.currentTime + espera;
  let fuente = audio.createBufferSource();
  fuente.buffer = crear_ruido(1, false);
  fuente.loop = true;
  let filtro = audio.createBiquadFilter();
  filtro.frequency.setValueAtTime(tono, cuando);
  filtro.frequency.exponentialRampToValueAtTime(hasta, cuando + duracion);
  fuente.start(cuando);
  lanzar_fuente(fuente, filtro, espera, duracion, volumen, ataque, fuentes);
}

// Varias notas, una detrás de otra
function arpegio(notas, espera, separacion, duracion, volumen, tipo = "triangle") {
  for (let n = 0; n < notas.length; n++) {
    nota(notas[n], espera + n * separacion, duracion, volumen, tipo);
  }
}

// Varias notas a la vez, que entran despacio
function acorde(notas, espera, duracion, volumen) {
  for (let frecuencia of notas) {
    nota(frecuencia, espera, duracion, volumen, "triangle", 0.35);
    nota(frecuencia * 1.004, espera, duracion, volumen * 0.6, "sine", 0.5);
  }
}

// ---------- parar ----------

function apagar_lista(lista) {
  for (let sonido of lista) {
    let ahora = audio.currentTime;
    sonido.mando.gain.cancelScheduledValues(ahora);
    sonido.mando.gain.setTargetAtTime(0, ahora, 0.03); // bajada corta, para que no dé un chasquido
    sonido.fuente.stop(ahora + 0.2);
  }
  lista.clear();
}

function parar_sonidos() {
  apagar_lista(fuentes);
}

function parar_ambiente() {
  apagar_lista(ambiente);
}

// ---------- fondo: un acorde grave y viento ----------

function iniciar_ambiente() {
  if (!puede_sonar() || ambiente.size > 0) {
    return;
  }
  for (let frecuencia of [73.4, 110, 110.6]) {
    let fuente = audio.createOscillator();
    fuente.frequency.value = frecuencia;
    fuente.start();
    lanzar_fuente(fuente, null, 0, 0, 0.022, 3, ambiente);
  }
  let viento = audio.createBufferSource();
  viento.buffer = crear_ruido(4, false);
  viento.loop = true;
  let filtro = audio.createBiquadFilter();
  filtro.frequency.value = 320;
  viento.start();
  lanzar_fuente(viento, filtro, 0, 0, 0.03, 3, ambiente);
}

// ---------- botón de silencio ----------

function cambiar_silencio() {
  silenciado = !silenciado;
  let boton = document.getElementById("silencio");
  boton.setAttribute("aria-pressed", silenciado);
  if (silenciado) {
    boton.title = "Activar sonido";
    parar_sonidos();
    parar_ambiente();
  } else {
    boton.title = "Silenciar sonido";
    activar_sonido();
    if (escena != "") {
      parar_ambiente(); // durante las escenas no hay fondo
    }
  }
}

// Si se saltó la intro con Escape, el audio empieza con el primer clic.
// «true» hace que se ejecute antes que la acción del propio botón.
document.addEventListener("click", function () {
  if (audio == null) {
    activar_sonido();
  }
}, true);

// Con la pestaña oculta no suena nada
document.addEventListener("visibilitychange", function () {
  if (audio == null) {
    return;
  }
  if (document.hidden) {
    audio.suspend();
  } else if (!silenciado) {
    audio.resume();
    if (ambiente.size == 0 && escena == "" && !terminada) {
      iniciar_ambiente();
    }
  }
});

// ---------- los sonidos del juego ----------

const SONIDOS = {
  clic: function (numero) {
    nota(620 + numero * 28, 0, 0.07, 0.09, "triangle");
    soplo(0, 0.03, 0.06, 2500);
  },
  comenzar: function () {
    arpegio([293.7, 440, 587.3, 880], 0, 0.11, 1.4, 0.1);
  },
  rayo: function () {
    nota(220, 0, 0.22, 0.08, "sawtooth", 0.02, 900);
    soplo(0.16, 0.3, 0.16, 3500, 500);
  },
  fallo: function () {
    nota(150, 0.32, 0.5, 0.28, "sine", 0.01, 45);
    arpegio([2100, 1650, 2600, 1300], 0.14, 0.04, 0.35, 0.05); // el cristal
    soplo(0.14, 0.16, 0.1, 5000);
  },
  acierto: function (rueda) {
    let subida = [1, 1.125, 1.26][rueda];
    arpegio([587.3 * subida, 740 * subida, 880 * subida], 0.3, 0.08, 0.9, 0.1);
  },
  ojo: function () {
    nota(330, 0, 1.1, 0.08, "sine", 0.25, 660);
    nota(495, 0.15, 1, 0.06, "sine", 0.25, 990);
  },
  eco: function () {
    for (let n = 0; n < 4; n++) {
      nota(392, n * 0.24, 0.8, 0.13 / (n + 1), "sine");
      nota(784, n * 0.24, 0.5, 0.06 / (n + 1), "triangle");
    }
  },
  llama: function () {
    soplo(0, 1.2, 0.3, 300, 1500, 0.2);
    nota(90, 0, 1, 0.12, "sawtooth", 0.2, 55);
  },
  sello: function () {
    soplo(0.14, 0.7, 0.4, 5000, 120);
    nota(1200, 0.14, 0.3, 0.1, "sawtooth", 0.01, 90);
    nota(70, 0.2, 0.9, 0.3, "sine", 0.01, 35);
  },
  trueno: function () {
    soplo(0, 1.8, 0.6, 700, 60);
    nota(60, 0, 1.2, 0.25, "sine", 0.02, 30);
  },
  derrota: function () {
    arpegio([293.7, 277.2, 220, 174.6], 0.5, 0.42, 1.6, 0.12);
    acorde([73.4, 87.3, 110], 2.2, 3, 0.1);
  },
};

// Música de la cinemática, una parte por escena. Empieza en re menor y acaba en re mayor
const MUSICA = {
  sellos: function () {
    acorde([73.4, 110, 146.8, 174.6], 0, 3.4, 0.05);
  },
  romper: function (cual) {
    nota(95, 0, 0.7, 0.3, "sine", 0.01, 40);
    arpegio([880, 1175, 1480], 0.02, 0.05, 0.6, 0.05 + cual * 0.01);
    soplo(0, 0.4, 0.2, 4000, 300);
  },
  abrir: function () {
    acorde([116.5, 174.6, 233.1, 293.7], 0, 2.6, 0.05);
    arpegio([293.7, 349.2, 440, 587.3, 698.5, 880], 0.2, 0.16, 1.2, 0.06);
  },
  absorber: function () {
    acorde([87.3, 130.8, 174.6, 220], 0, 2, 0.06);
    acorde([110, 164.8, 220, 277.2], 1.7, 2.2, 0.07);
    // Notas cada vez más juntas: aumenta la tensión
    let momento = 0.2;
    for (let n = 0; n < 16; n++) {
      nota([440, 523.3, 659.3, 880][n % 4], momento, 0.35, 0.04 + n * 0.003, "triangle");
      momento += 0.34 - n * 0.015;
    }
    soplo(1.4, 2.4, 0.18, 200, 4500, 2.1);
  },
  destello: function () {
    nota(73.4, 0, 2.6, 0.35, "sine", 0.01, 36);
    soplo(0, 1.8, 0.4, 5000, 150);
    acorde([146.8, 220, 293.7, 370, 440], 0, 3, 0.06);
  },
  restaurar: function () {
    let acordes = [
      [146.8, 220, 293.7, 370],
      [110, 220, 277.2, 329.6],
      [123.5, 185, 246.9, 293.7],
      [98, 196, 246.9, 293.7],
    ];
    let melodia = [587.3, 740, 880, 1109, 987.8, 880, 740, 880, 1175, 987.8, 880, 740];
    for (let n = 0; n < acordes.length; n++) {
      let agudas = acordes[n].map((frecuencia) => frecuencia * 2); // una octava más arriba
      acorde(acordes[n], n * 1.5, 2.1, 0.055);
      arpegio(agudas, n * 1.5, 0.375, 0.8, 0.035);
    }
    for (let n = 0; n < melodia.length; n++) {
      nota(melodia[n], n * 0.5, 1, 0.07, "triangle", 0.03);
    }
  },
  // Cada onda de color sube un escalón
  onda: function (cual) {
    soplo(0, 1.2, 0.12, 300, 2600, 0.3);
    nota([293.7, 370, 440, 493.9, 587.3, 740][cual], 0, 1.4, 0.09, "sine", 0.02);
  },
  final: function () {
    acorde([73.4, 146.8, 220, 293.7, 370, 440], 0, 4.4, 0.06);
    arpegio([587.3, 740, 880, 1175, 1480, 1760], 0.1, 0.14, 2.4, 0.06);
  },
  // Prólogo
  recuerdo: function () {
    acorde([146.8, 220, 293.7, 370], 0, 3.8, 0.05);
    arpegio([587.3, 740, 880, 740, 987.8, 880], 0.3, 0.5, 1.4, 0.06);
  },
  perdida: function () {
    acorde([73.4, 87.3, 110, 146.8], 0, 4.2, 0.06);
    arpegio([440, 349.2, 293.7, 220], 0.6, 0.6, 1.6, 0.07);
  },
  // Derrota
  devorar: function () {
    nota(440, 0, 2.6, 0.08, "sawtooth", 0.3, 55);
    soplo(0, 2.4, 0.2, 3000, 120, 0.4);
    nota(65, 2.3, 1.2, 0.35, "sine", 0.01, 32);
  },
  piedra: function () {
    acorde([73.4, 87.3, 103.8], 0, 3, 0.06);
    for (let n = 0; n < 6; n++) {
      soplo(0.2 + n * 0.32, 0.18, 0.16, 900, 200); // crujidos
    }
  },
  valle: function () {
    acorde([58.3, 87.3, 116.5, 138.6], 0, 4, 0.06);
    acorde([55, 82.4, 110, 130.8], 3.4, 4, 0.06);
    arpegio([349.2, 293.7, 277.2, 220, 207.7, 174.6], 0.6, 0.9, 1.6, 0.07);
  },
  apagar: function (cual) {
    nota([174.6, 146.8, 130.8, 110][cual], 0, 1.4, 0.14, "sine", 0.02, 55);
  },
  chispa: function () {
    arpegio([440, 587.3, 740], 0.1, 0.5, 2.2, 0.06);
  },
  fuego: function () {
    soplo(0, 0.8, 0.14, 2200, 200);
    nota(1500, 0, 0.4, 0.03, "triangle", 0.01, 500);
  },
};
