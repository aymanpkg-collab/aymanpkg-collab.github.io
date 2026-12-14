// =============================================================
// MINIJUEGO "TEST DE REFLEJOS" (para cualquier otro juego)
// 5 rondas: espera con la pantalla roja; cuando se ponga verde,
// pulsa lo más rápido posible. Pulsar antes de tiempo cuenta
// como 1000 ms (penalización), y tardar más de 2 s, también.
// Puntuación según el tiempo medio: 200 ms o menos ≈ 100,
// 600 ms o más = 0.
// =============================================================

function nuevo_reflejos(motor) {
  const RONDAS = 5;

  let estado = "preparado"; // preparado → espera → ya → resultado → ...
  let tiempos = []; // milisegundos de cada ronda
  let instante_verde = 0; // cuándo se puso verde (performance.now)
  let id_espera = null; // temporizador de la espera aleatoria
  let id_lento = null; // temporizador de "no ha pulsado en 2 s"
  let mensaje = "";
  let empezado = false;
  let reloj = 0;
  let fin = false;

  function media() {
    if (tiempos.length == 0) {
      return 0;
    }
    let suma = 0;
    for (let i = 0; i < tiempos.length; i++) {
      suma = suma + tiempos[i];
    }
    return suma / tiempos.length;
  }

  function empezar_ronda() {
    estado = "espera";
    // Espera aleatoria para que no se pueda adivinar el momento.
    // Usamos motor.programar: si se cierra la ventana, se cancela solo.
    id_espera = motor.programar(function () {
      id_espera = null;
      estado = "ya";
      instante_verde = performance.now();
      sonar("ya");
      // Si en 2 segundos no ha pulsado, la ronda cuenta como fallo
      id_lento = motor.programar(demasiado_lento, 2000);
    }, azar_entero(1200, 3200));
  }

  function demasiado_lento() {
    id_lento = null;
    if (estado != "ya") {
      return;
    }
    tiempos.push(1000);
    mensaje = "MUY LENTO!";
    estado = "resultado";
    sonar("error");
    motor.programar(siguiente, 1100);
  }

  function siguiente() {
    if (tiempos.length >= RONDAS) {
      fin = true;
    } else {
      empezar_ronda();
    }
  }

  function pulsar() {
    if (estado == "espera") {
      // ¡Demasiado pronto! Cancelamos la espera y penalizamos
      if (id_espera != null) {
        motor.cancelar(id_espera);
        id_espera = null;
      }
      tiempos.push(1000);
      mensaje = "DEMASIADO PRONTO!";
      estado = "resultado";
      sonar("error");
      motor.programar(siguiente, 1100);
    } else if (estado == "ya") {
      // Ha pulsado a tiempo: ya no hace falta el aviso de "muy lento"
      if (id_lento != null) {
        motor.cancelar(id_lento);
        id_lento = null;
      }
      let reaccion = Math.round(performance.now() - instante_verde);
      tiempos.push(reaccion);
      mensaje = reaccion + " MS";
      estado = "resultado";
      sonar("moneda");
      motor.programar(siguiente, 1100);
    }
  }

  function actualizar(dt) {
    reloj = reloj + dt;
    if (!empezado) {
      empezado = true; // la primera ronda empieza tras la cuenta atrás
      empezar_ronda();
    }
  }

  // Color de cada ronda según lo rápido que fue
  function color_tiempo(ms) {
    if (ms <= 250) return PALETA.verde;
    if (ms <= 400) return PALETA.amarillo;
    if (ms < 1000) return PALETA.naranja;
    return PALETA.rojo;
  }

  function dibujar(ctx) {
    let fondo = PALETA.azul_oscuro;
    let texto = "PREPARADO";
    let color_texto = PALETA.blanco;
    let color_sombra = PALETA.negro;
    if (estado == "espera") {
      fondo = PALETA.morado;
      texto = "ESPERA...";
      color_texto = PALETA.rosa;
    } else if (estado == "ya") {
      fondo = PALETA.verde;
      texto = "YA! PULSA!";
      color_sombra = PALETA.verde_oscuro; // sombra verde oscuro: se lee mejor sobre verde
    } else if (estado == "resultado") {
      texto = mensaje;
      // los fallos ("DEMASIADO PRONTO!", "MUY LENTO!") en rojo; los tiempos en amarillo
      color_texto = mensaje.indexOf(" MS") == -1 ? PALETA.rojo : PALETA.amarillo;
    }
    rect(ctx, 0, 0, 320, 180, fondo);

    // Rayo decorativo que late durante la espera
    if (estado == "espera" && Math.floor(reloj * 2) % 2 == 0) {
      rect(ctx, 156, 40, 8, 10, PALETA.amarillo);
      rect(ctx, 150, 50, 14, 6, PALETA.amarillo);
      rect(ctx, 154, 56, 8, 10, PALETA.amarillo);
    }
    dibujar_texto_sombra(ctx, texto, 160, 80, 4, color_texto, color_sombra, "centro");

    // Casillas de las rondas: llenas con el color de su tiempo
    for (let i = 0; i < RONDAS; i++) {
      let x = 100 + i * 26;
      rect(ctx, x, 130, 20, 20, PALETA.negro);
      if (i < tiempos.length) {
        rect(ctx, x + 2, 132, 16, 16, color_tiempo(tiempos[i]));
      } else {
        rect(ctx, x + 2, 132, 16, 16, PALETA.gris_oscuro);
      }
    }
  }

  return {
    titulo: "REFLEJOS",
    color: PALETA.azul_oscuro,
    ayuda: ["5 RONDAS", "CUANDO LA PANTALLA SE PONGA VERDE", "PULSA ESPACIO O HAZ CLIC", "SI PULSAS ANTES, PENALIZA"],
    actualizar: actualizar,
    dibujar: dibujar,
    tecla: function (codigo) {
      if (codigo == "Space" || codigo == "Enter") {
        pulsar();
      }
    },
    raton: function (tipo) {
      if (tipo == "pulsar") {
        pulsar();
      }
    },
    hud: function () {
      let texto_media = "--";
      if (tiempos.length > 0) {
        texto_media = Math.round(media()) + " MS";
      }
      return {
        izquierda: "RONDA " + Math.min(tiempos.length + 1, RONDAS) + "/" + RONDAS,
        derecha: "MEDIA " + texto_media,
      };
    },
    terminado: function () {
      return fin;
    },
    puntuacion: function () {
      return limitar(Math.round(((600 - media()) / 400) * 100), 0, 100);
    },
    resumen: function () {
      return "MEDIA " + Math.round(media()) + " MS";
    },
  };
}

MINIJUEGOS.reflejos = {
  titulo: "Test de reflejos",
  instrucciones: "5 rondas: cuando la pantalla se ponga verde, pulsa Espacio o haz clic lo antes posible. Si pulsas antes, penaliza.",
  iniciar: crear_iniciar(nuevo_reflejos),
};
