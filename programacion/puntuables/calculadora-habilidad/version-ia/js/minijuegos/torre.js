// =============================================================
// MINIJUEGO "TORRE" (para tetris)
// Un bloque va de lado a lado. Con ESPACIO o clic lo sueltas encima
// del anterior: lo que sobresale se corta y cae. Si no tocas nada
// del bloque de abajo, se acaba. La torre sube y la cámara la sigue.
// Puntuación: 5 por piso + 2 por cada "perfecto" (máximo 100).
// =============================================================

function nuevo_torre(motor) {
  const ALTO = 10; // alto de cada bloque
  const SUELO = 160; // altura (en el mundo) donde empieza la torre
  const COLORES = [PALETA.rojo, PALETA.naranja, PALETA.amarillo, PALETA.verde, PALETA.azul, PALETA.lavanda, PALETA.rosa];

  // Bloques ya colocados. "y" es la posición en el mundo (sin cámara)
  let torre = [{ x: 110, w: 100, y: SUELO, color: PALETA.gris }];
  let movil = null; // el bloque que se mueve
  let trozos = []; // pedazos cortados que caen
  let pisos = 0;
  let perfectos = 0;
  let racha = 0; // perfectos seguidos
  let camara = 0; // cuánto ha subido la vista
  let tiempo = 40;
  let aviso = 0; // tiempo que se ve el texto "PERFECTO!"
  let fallado = false;
  let espera_fin = 0; // un momento para ver caer el bloque fallado
  let fin = false;

  function puntos() {
    return Math.min(100, pisos * 5 + perfectos * 2);
  }

  // Crea un bloque nuevo encima del último, entrando por un lado
  function nuevo_bloque() {
    let arriba = torre[torre.length - 1];
    let desde_izquierda = pisos % 2 == 0;
    movil = {
      x: desde_izquierda ? -arriba.w : 320,
      w: arriba.w,
      y: arriba.y - ALTO,
      dir: desde_izquierda ? 1 : -1,
      velocidad: Math.min(90 + pisos * 7, 230), // cada piso, un poco más rápido
      color: COLORES[pisos % COLORES.length],
    };
  }

  function soltar() {
    if (movil == null || fallado) {
      return;
    }
    let abajo = torre[torre.length - 1];
    let inicio = Math.max(movil.x, abajo.x);
    let final = Math.min(movil.x + movil.w, abajo.x + abajo.w);
    let solape = final - inicio; // cuánto se tocan los dos bloques

    if (solape <= 0) {
      // ¡Fallo! El bloque entero cae
      trozos.push({ x: movil.x, y: movil.y, w: movil.w, vy: 0, color: movil.color });
      movil = null;
      fallado = true;
      espera_fin = 1;
      sonar("caer");
      return;
    }

    if (Math.abs(movil.x - abajo.x) <= 3) {
      // Perfecto: casi exacto, así que lo encajamos sin cortar
      movil.x = abajo.x;
      perfectos = perfectos + 1;
      racha = racha + 1;
      aviso = 0.7;
      sonar("perfecto");
    } else {
      racha = 0;
      // El trozo que sobresale cae
      if (movil.x < abajo.x) {
        trozos.push({ x: movil.x, y: movil.y, w: abajo.x - movil.x, vy: 0, color: movil.color });
      } else {
        trozos.push({ x: final, y: movil.y, w: movil.x + movil.w - final, vy: 0, color: movil.color });
      }
      movil.x = inicio;
      movil.w = solape;
      sonar("golpe");
    }

    torre.push({ x: movil.x, w: movil.w, y: movil.y, color: movil.color });
    pisos = pisos + 1;
    if (puntos() >= 100) {
      fin = true; // ¡torre perfecta!
      return;
    }
    nuevo_bloque();
  }

  function actualizar(dt) {
    tiempo = tiempo - dt;
    aviso = aviso - dt;
    if (tiempo <= 0) {
      tiempo = 0;
      fin = true;
      return;
    }

    // El bloque móvil rebota entre los bordes
    if (movil != null) {
      movil.x = movil.x + movil.dir * movil.velocidad * dt;
      if (movil.x + movil.w > 320 + 20 && movil.dir > 0) {
        movil.dir = -1;
      }
      if (movil.x < -20 && movil.dir < 0) {
        movil.dir = 1;
      }
    }

    // Trozos cayendo con gravedad
    for (let i = trozos.length - 1; i >= 0; i--) {
      trozos[i].vy = trozos[i].vy + 600 * dt;
      trozos[i].y = trozos[i].y + trozos[i].vy * dt;
      if (trozos[i].y + camara > 200) {
        trozos.splice(i, 1); // ya no se ve: lo quitamos
      }
    }

    // La cámara sube poco a poco para que la cima quede a media pantalla
    let objetivo = Math.max(0, pisos * ALTO - 70);
    camara = camara + (objetivo - camara) * Math.min(1, dt * 4);

    if (fallado) {
      espera_fin = espera_fin - dt;
      if (espera_fin <= 0) {
        fin = true;
      }
    }
  }

  function dibujar_bloque(ctx, b, color) {
    let y = Math.round(b.y + camara);
    rect(ctx, b.x, y, b.w, ALTO, color);
    rect(ctx, b.x, y, b.w, 2, PALETA.blanco); // brillo arriba
    rect(ctx, b.x, y + ALTO - 1, b.w, 1, PALETA.negro); // sombra abajo
    rect(ctx, b.x, y, 1, ALTO, PALETA.negro);
    rect(ctx, b.x + b.w - 1, y, 1, ALTO, PALETA.negro);
  }

  function dibujar(ctx) {
    let cam = Math.round(camara);
    // Cielo: cuanto más alto, más oscuro
    rect(ctx, 0, 0, 320, 180, cam > 120 ? PALETA.negro : PALETA.azul_oscuro);
    // Estrellas que bajan despacio (parallax)
    for (let i = 0; i < 40; i++) {
      let ex = (i * 73) % 320;
      let ey = ((i * 37 + cam * 0.3) % 220) - 20;
      rect(ctx, ex, ey, 1, 1, i % 4 == 0 ? PALETA.blanco : PALETA.lavanda);
    }
    // Ciudad al fondo (baja más despacio que la torre)
    for (let i = 0; i < 10; i++) {
      let alto = 20 + ((i * 17) % 30);
      let cy = 180 - alto + cam * 0.5;
      rect(ctx, i * 34, cy, 28, alto + 40, PALETA.morado);
      rect(ctx, i * 34 + 6, cy + 6, 3, 3, PALETA.amarillo);
      rect(ctx, i * 34 + 16, cy + 14, 3, 3, PALETA.amarillo);
    }
    // Suelo
    rect(ctx, 0, SUELO + ALTO + cam, 320, 40, PALETA.gris_oscuro);

    for (let i = 0; i < torre.length; i++) {
      dibujar_bloque(ctx, torre[i], torre[i].color);
    }
    for (let i = 0; i < trozos.length; i++) {
      dibujar_bloque(ctx, trozos[i], trozos[i].color);
    }
    if (movil != null) {
      dibujar_bloque(ctx, movil, movil.color);
      // guía: línea punteada que marca el borde del bloque de abajo
      let abajo = torre[torre.length - 1];
      for (let y = 20; y < movil.y + cam; y = y + 6) {
        rect(ctx, abajo.x, y, 1, 3, PALETA.gris_oscuro);
        rect(ctx, abajo.x + abajo.w - 1, y, 1, 3, PALETA.gris_oscuro);
      }
    }

    if (aviso > 0) {
      let texto = racha > 1 ? "PERFECTO X" + racha : "PERFECTO!";
      dibujar_texto_sombra(ctx, texto, 160, 30, 3, PALETA.amarillo, PALETA.negro, "centro");
    }
  }

  nuevo_bloque();

  return {
    titulo: "TORRE",
    color: PALETA.morado,
    ayuda: ["ESPACIO O CLIC: SOLTAR EL BLOQUE", "LO QUE SOBRESALE SE CORTA", "SI NO TOCAS EL DE ABAJO, SE ACABA", "ENCAJALO EXACTO: PERFECTO!"],
    actualizar: actualizar,
    dibujar: dibujar,
    tecla: function (codigo) {
      if (codigo == "Space" || codigo == "Enter" || codigo == "ArrowDown") {
        soltar();
      }
    },
    raton: function (tipo) {
      if (tipo == "pulsar") {
        soltar();
      }
    },
    hud: function () {
      return {
        izquierda: "PISOS " + pisos + "  PERFECTOS " + perfectos,
        derecha: "TIEMPO " + Math.ceil(tiempo),
      };
    },
    terminado: function () {
      return fin;
    },
    puntuacion: puntos,
    resumen: function () {
      return "PISOS " + pisos + " PERFECTOS " + perfectos;
    },
  };
}

MINIJUEGOS.tetris = {
  titulo: "Torre · Apila bloques",
  instrucciones: "Pulsa Espacio o haz clic para soltar el bloque encima del anterior. Lo que sobresale se corta. Los encajes exactos dan puntos extra.",
  iniciar: crear_iniciar(nuevo_torre),
};
