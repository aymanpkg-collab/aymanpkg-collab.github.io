// =============================================================
// MINIJUEGOS: "Demostrar jugando"
// Abre una ventana (modal) con un <canvas> donde se juega a un
// minijuego. Al terminar, la puntuación (0-100) se escribe sola
// en la caja de puntuación.
//
// CONTRATO de cada minijuego (registrado en MINIJUEGOS):
//   titulo        → texto de la cabecera de la ventana
//   instrucciones → cómo se juega (texto corto)
//   iniciar(canvas, ctx, terminar) → arranca el juego.
//     - terminar(puntuacion) se llama UNA vez al acabar (entero 0-100).
//     - iniciar DEBE devolver una función parar(). parar() tiene que
//       dejarlo todo limpio: cancelar requestAnimationFrame, cancelar
//       los setTimeout/setInterval pendientes y quitar TODOS los
//       eventos (teclado y ratón) que el juego haya añadido.
//
// ESTILO PIXEL ART: el canvas mide 320x180 (baja resolución) y el CSS
// lo muestra al doble. Se dibuja con fillRect y números enteros.
//
// Los 7 juegos están en js/minijuegos/*.js. Todos usan el "motor"
// de este archivo (crear_iniciar), que se encarga de lo común:
// pantalla de título, cuenta atrás, marcador, pantalla final y limpieza.
// =============================================================

// Registro: cada archivo de js/minijuegos/ añade aquí su juego.
// Clave = nombre del juego en minúsculas ("reflejos" = cualquier otro).
const MINIJUEGOS = {};

// Estado de la ventana
let parar_juego_actual = null; // función parar del juego en marcha (o null)
let juego_terminado = false; // para que terminar() solo cuente una vez
let minijuego_actual = null; // el objeto del registro que se está jugando
let nombre_juego_modal = ""; // nombre que había en la caja al abrir
let puntuacion_modal = null; // última puntuación conseguida

// Teclas a las que quitamos su efecto normal (que la página no haga scroll)
const TECLAS_DE_JUEGO = ["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];

// -------------------------------------------------------------
// AYUDA: posición del ratón dentro del canvas, en coordenadas del
// juego (320x180). El canvas se ve más grande en pantalla, así que
// hay que dividir por la escala.
// -------------------------------------------------------------
function posicion_raton(canvas, evento) {
  let caja = canvas.getBoundingClientRect();
  let escala_x = canvas.width / caja.width;
  let escala_y = canvas.height / caja.height;
  return {
    x: Math.floor((evento.clientX - caja.left) * escala_x),
    y: Math.floor((evento.clientY - caja.top) * escala_y),
  };
}

// Deja el "pincel" del canvas como nuevo antes de cada partida,
// por si el juego anterior cambió algo (transparencia, letra...)
function preparar_lienzo(canvas, ctx) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.globalAlpha = 1;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.font = "10px sans-serif"; // la letra por defecto del canvas
  ctx.imageSmoothingEnabled = false; // sin suavizado: píxeles cuadrados
}

// =============================================================
// MOTOR COMÚN DE LOS MINIJUEGOS
// crear_iniciar(fabrica) devuelve la función iniciar() del contrato.
// "fabrica" es una función que crea una partida NUEVA (así "Volver a
// jugar" empieza de cero). La partida es un objeto con:
//   titulo, ayuda (lista de líneas), color (fondo del título)
//   actualizar(dt)      → mueve el juego (dt = segundos desde el fotograma anterior)
//   dibujar(ctx)        → pinta el juego
//   hud()               → { izquierda: "...", derecha: "..." } para el marcador
//   terminado()         → true cuando la partida acaba
//   puntuacion()        → 0-100
//   resumen()           → texto corto para la pantalla final
//   tecla(codigo), soltar(codigo), raton(tipo, x, y) → opcionales
//   cursor              → opcional, cursor del ratón ("none" para la mira)
// La fábrica recibe "motor", con:
//   motor.teclas      → teclas pulsadas ahora, p. ej. motor.teclas["ArrowLeft"]
//   motor.programar() → como setTimeout, pero se cancela solo al parar
//   motor.cancelar(id) → cancela uno de esos temporizadores antes de tiempo
// =============================================================
function crear_iniciar(fabrica) {
  return function iniciar(canvas, ctx, terminar) {
    let teclas = {};
    let temporizadores = []; // ids de setTimeout pendientes
    let parado = false;

    let motor = {
      teclas: teclas,
      programar: function (funcion, milisegundos) {
        let id = setTimeout(function () {
          // ya ha saltado: lo quitamos de la lista de pendientes
          let posicion = temporizadores.indexOf(id);
          if (posicion != -1) {
            temporizadores.splice(posicion, 1);
          }
          if (!parado) {
            funcion();
          }
        }, milisegundos);
        temporizadores.push(id);
        return id;
      },
      // Cancela un temporizador creado con programar()
      cancelar: function (id) {
        clearTimeout(id);
        let posicion = temporizadores.indexOf(id);
        if (posicion != -1) {
          temporizadores.splice(posicion, 1);
        }
      },
    };

    let juego = fabrica(motor);
    let fase = "titulo"; // titulo → cuenta → jugando → fin
    let reloj_fase = 0; // segundos que llevamos en la fase actual
    let ultimo_instante = 0;
    let id_animacion = 0;
    let ultimo_numero = 4; // para que el pitido de la cuenta suene una vez por número

    function empezar_cuenta() {
      fase = "cuenta";
      reloj_fase = 0;
      ultimo_numero = 4;
    }

    // ---------- Eventos ----------
    function al_bajar_tecla(evento) {
      if (TECLAS_DE_JUEGO.indexOf(evento.code) != -1) {
        evento.preventDefault();
      }
      if (fase == "titulo") {
        if (evento.code == "Space" || evento.code == "Enter") {
          empezar_cuenta();
        }
        return;
      }
      teclas[evento.code] = true;
      if (fase == "jugando" && !evento.repeat && juego.tecla) {
        juego.tecla(evento.code);
      }
    }

    function al_subir_tecla(evento) {
      teclas[evento.code] = false;
      if (fase == "jugando" && juego.soltar) {
        juego.soltar(evento.code);
      }
    }

    // Si la ventana del navegador pierde el foco (Alt-Tab), no llega el
    // "keyup" de las teclas pulsadas y se quedarían atascadas: las soltamos todas
    function al_perder_foco() {
      for (let codigo in teclas) {
        teclas[codigo] = false;
      }
    }

    function al_pulsar_raton(evento) {
      let p = posicion_raton(canvas, evento);
      if (fase == "titulo") {
        empezar_cuenta();
        return;
      }
      if (fase == "jugando" && juego.raton) {
        juego.raton("pulsar", p.x, p.y);
      }
    }

    function al_mover_raton(evento) {
      let p = posicion_raton(canvas, evento);
      if (fase != "fin" && juego.raton) {
        juego.raton("mover", p.x, p.y);
      }
    }

    function al_soltar_raton(evento) {
      let p = posicion_raton(canvas, evento);
      if (fase == "jugando" && juego.raton) {
        juego.raton("soltar", p.x, p.y);
      }
    }

    // ---------- Pantallas comunes ----------
    function dibujar_titulo() {
      juego.dibujar(ctx); // el juego de fondo...
      ctx.globalAlpha = 0.8;
      rect(ctx, 0, 0, 320, 180, juego.color || PALETA.azul_oscuro); // ...tapado con un velo
      ctx.globalAlpha = 1;

      dibujar_texto_sombra(ctx, juego.titulo, 160, 24, 5, PALETA.amarillo, PALETA.morado, "centro");
      for (let i = 0; i < juego.ayuda.length; i++) {
        dibujar_texto(ctx, juego.ayuda[i], 160, 70 + i * 14, 2, PALETA.blanco, "centro");
      }
      // El aviso parpadea (visible la mitad del tiempo)
      if (Math.floor(reloj_fase * 2) % 2 == 0) {
        dibujar_texto_sombra(ctx, "ESPACIO O CLIC PARA EMPEZAR", 160, 150, 2, PALETA.acento, PALETA.negro, "centro");
      }
    }

    function dibujar_hud() {
      let datos = juego.hud();
      rect(ctx, 0, 0, 320, 13, PALETA.negro);
      rect(ctx, 0, 13, 320, 1, PALETA.acento);
      dibujar_texto(ctx, datos.izquierda, 4, 2, 2, PALETA.blanco, "izquierda");
      dibujar_texto(ctx, datos.derecha, 316, 2, 2, PALETA.amarillo, "derecha");
    }

    function dibujar_final(puntos) {
      ctx.globalAlpha = 0.7;
      rect(ctx, 0, 0, 320, 180, PALETA.negro);
      ctx.globalAlpha = 1;
      // Recuadro con marco pixelado
      rect(ctx, 56, 22, 208, 140, PALETA.acento);
      rect(ctx, 60, 26, 200, 132, PALETA.azul_oscuro);

      dibujar_texto_sombra(ctx, "FIN", 160, 34, 4, PALETA.amarillo, PALETA.morado, "centro");
      dibujar_texto(ctx, juego.resumen(), 160, 62, 2, PALETA.blanco, "centro");
      dibujar_texto_sombra(ctx, "PUNTOS: " + puntos, 160, 82, 3, PALETA.acento, PALETA.negro, "centro");

      // Estrellas: las ganadas en amarillo, las que faltan en gris
      let ganadas = estrellas_de(puntos);
      for (let i = 0; i < 3; i++) {
        let color = PALETA.gris_oscuro;
        if (i < ganadas) {
          color = PALETA.amarillo;
        }
        dibujar_estrella(ctx, 114 + i * 32, 112, 4, color);
      }
    }

    // ---------- Bucle principal ----------
    function bucle(ahora) {
      id_animacion = requestAnimationFrame(bucle);

      // dt = segundos desde el fotograma anterior (máximo 0,05 para
      // que, si el navegador se atasca, nada atraviese las paredes)
      let dt = 0;
      if (ultimo_instante != 0) {
        dt = Math.min((ahora - ultimo_instante) / 1000, 0.05);
      }
      ultimo_instante = ahora;
      reloj_fase = reloj_fase + dt;

      // Por si un juego dejó el pincel movido (temblor) o transparente
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;

      if (fase == "titulo") {
        dibujar_titulo();
      } else if (fase == "cuenta") {
        let numero = 3 - Math.floor(reloj_fase);
        if (numero != ultimo_numero && numero >= 1) {
          ultimo_numero = numero;
          sonar("cuenta");
        }
        juego.dibujar(ctx);
        dibujar_hud();
        if (reloj_fase >= 3) {
          fase = "jugando";
          reloj_fase = 0;
          sonar("ya");
        } else {
          dibujar_texto_sombra(ctx, String(numero), 160, 64, 10, PALETA.amarillo, PALETA.negro, "centro");
        }
      } else if (fase == "jugando") {
        juego.actualizar(dt);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        juego.dibujar(ctx);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = 1;
        dibujar_hud();
        if (reloj_fase < 0.7) {
          dibujar_texto_sombra(ctx, "YA!", 160, 70, 8, PALETA.acento, PALETA.negro, "centro");
        }
        if (juego.terminado()) {
          acabar();
        }
      }
    }

    function acabar() {
      fase = "fin";
      let puntos = Math.round(limitar(juego.puntuacion(), 0, 100));
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      juego.dibujar(ctx);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      dibujar_final(puntos);
      if (puntos >= 50) {
        sonar("victoria");
      } else {
        sonar("derrota");
      }
      terminar(puntos); // la ventana llamará a parar()
    }

    // ---------- Limpieza ----------
    function parar() {
      parado = true;
      cancelAnimationFrame(id_animacion);
      for (let i = 0; i < temporizadores.length; i++) {
        clearTimeout(temporizadores[i]);
      }
      temporizadores.length = 0;
      document.removeEventListener("keydown", al_bajar_tecla);
      document.removeEventListener("keyup", al_subir_tecla);
      canvas.removeEventListener("mousedown", al_pulsar_raton);
      canvas.removeEventListener("mousemove", al_mover_raton);
      canvas.removeEventListener("mouseup", al_soltar_raton);
      window.removeEventListener("blur", al_perder_foco);
      canvas.style.cursor = "";
    }

    // ---------- Arranque ----------
    document.addEventListener("keydown", al_bajar_tecla);
    document.addEventListener("keyup", al_subir_tecla);
    window.addEventListener("blur", al_perder_foco);
    canvas.addEventListener("mousedown", al_pulsar_raton);
    canvas.addEventListener("mousemove", al_mover_raton);
    canvas.addEventListener("mouseup", al_soltar_raton);
    canvas.style.cursor = juego.cursor || "pointer";
    id_animacion = requestAnimationFrame(bucle);

    return parar;
  };
}

// =============================================================
// LA VENTANA (modal)
// =============================================================

function abrirMinijuego() {
  let nombre = document.getElementById("juego").value.trim().toLowerCase();

  // Necesitamos saber a qué juego irá la puntuación
  if (nombre == "") {
    mostrar_mensaje("Escribe o elige primero un juego", "error");
    return;
  }

  // hasOwnProperty: solo vale si el juego está de verdad en el registro
  // (así un nombre como "constructor" no engaña al programa)
  let clave = "reflejos";
  if (Object.prototype.hasOwnProperty.call(MINIJUEGOS, nombre)) {
    clave = nombre;
  }
  minijuego_actual = MINIJUEGOS[clave];
  nombre_juego_modal = nombre;

  document.getElementById("modal_titulo").textContent = minijuego_actual.titulo;
  document.getElementById("modal_instrucciones").textContent = minijuego_actual.instrucciones;
  document.getElementById("modal").classList.remove("oculto");
  sonar("clic");

  // Mientras se juega, el fondo animado no se ve: lo paramos para ahorrar CPU
  if (typeof pausar_decoracion == "function") {
    pausar_decoracion();
  }

  lanzar_minijuego();
}

// Empieza (o vuelve a empezar) el minijuego actual
function lanzar_minijuego() {
  // Si ya había uno en marcha, lo paramos antes de empezar otro
  if (parar_juego_actual != null) {
    parar_juego_actual();
    parar_juego_actual = null;
  }

  // Limpiamos los resultados de la partida anterior
  puntuacion_modal = null;
  document.getElementById("modal_puntuacion").textContent = "";
  document.getElementById("modal_estrellas").innerHTML = "";
  document.getElementById("boton_agregar").classList.add("oculto");
  document.getElementById("boton_repetir").classList.add("oculto");

  // Quitamos el foco de cajas y botones para que ESPACIO no los pulse
  if (document.activeElement != null && document.activeElement.blur) {
    document.activeElement.blur();
  }

  let canvas = document.getElementById("lienzo");
  let ctx = canvas.getContext("2d");
  preparar_lienzo(canvas, ctx);

  juego_terminado = false;
  let parar = minijuego_actual.iniciar(canvas, ctx, terminar_minijuego);

  // Comprobamos que el juego cumple el contrato
  if (typeof parar == "function") {
    parar_juego_actual = parar;
    // (por si el juego terminó nada más empezar)
    if (juego_terminado) {
      parar_juego_actual();
      parar_juego_actual = null;
    }
  } else {
    console.error("El minijuego '" + minijuego_actual.titulo + "' no devuelve una función parar()");
    parar_juego_actual = null;
  }
}

// Se llama desde el minijuego cuando acaba
function terminar_minijuego(puntuacion) {
  if (juego_terminado == true) {
    return; // ya había terminado (o se cerró la ventana): lo ignoramos
  }
  juego_terminado = true;

  // Paramos el juego (bucle, temporizadores y eventos)
  if (parar_juego_actual != null) {
    parar_juego_actual();
    parar_juego_actual = null;
  }

  // Por si algún minijuego devuelve algo raro: entero entre 0 y 100
  puntuacion = Math.round(puntuacion);
  if (!(puntuacion >= 0)) {
    puntuacion = 0; // también cubre NaN
  }
  if (puntuacion > 100) {
    puntuacion = 100;
  }
  puntuacion_modal = puntuacion;

  document.getElementById("modal_puntuacion").textContent = "Puntuación: " + puntuacion;
  document.getElementById("puntuacion").value = puntuacion;

  // Estrellas en la ventana: llenas o vacías
  let ganadas = estrellas_de(puntuacion);
  let html = "";
  for (let i = 0; i < 3; i++) {
    if (i < ganadas) {
      html = html + "<span class='estrella llena'></span>";
    } else {
      html = html + "<span class='estrella'></span>";
    }
  }
  document.getElementById("modal_estrellas").innerHTML = html;

  document.getElementById("boton_agregar").classList.remove("oculto");
  document.getElementById("boton_repetir").classList.remove("oculto");
}

// Botón "Agregar a la tabla": pasa la puntuación a la calculadora
function agregar_desde_minijuego() {
  if (puntuacion_modal == null) {
    return;
  }
  document.getElementById("juego").value = nombre_juego_modal;
  document.getElementById("puntuacion").value = puntuacion_modal;

  // juegos() es la función de siempre: valida, añade la fila y recalcula.
  // Si algo falla (juego repetido, peso mal...), juegos() muestra el aviso
  // y no añade nada. Lo sabemos porque el número de puntuaciones no sube.
  let antes = numero_puntuaciones;
  juegos();
  if (numero_puntuaciones > antes) {
    cerrarMinijuego(); // solo cerramos si se ha añadido de verdad
  }
}

// Botón "Volver a jugar"
function volver_a_jugar() {
  if (minijuego_actual == null) {
    return;
  }
  sonar("clic");
  lanzar_minijuego();
}

// Cerrar la ventana (botón Cerrar o tecla Escape)
function cerrarMinijuego() {
  // Marcamos como terminado: si el juego llamara tarde a terminar(),
  // ya no escribiría nada en la caja
  juego_terminado = true;
  if (parar_juego_actual != null) {
    parar_juego_actual();
    parar_juego_actual = null;
  }
  document.getElementById("modal").classList.add("oculto");

  // Volvemos a animar el fondo (decoracion.js)
  if (typeof reanudar_decoracion == "function") {
    reanudar_decoracion();
  }
}

document.addEventListener("keydown", function (evento) {
  if (evento.key == "Escape") {
    cerrarMinijuego();
  }
});
