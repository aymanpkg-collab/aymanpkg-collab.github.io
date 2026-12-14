// =============================================================
// MINIJUEGO "GALERÍA DE TIRO" (para fortnite)
// Dianas que cruzan por tres raíles o salen de golpe y se esconden.
// Apunta con el ratón (o flechas), dispara con clic (o espacio).
// 6 balas; R para recargar (o se recarga sola al vaciarse). 30 s.
// Puntuación: aciertos x 4 (+1 por cada centro), multiplicado por
// un factor de precisión (de 0,5 a 1).
// =============================================================

function nuevo_galeria(motor) {
  const RAILES = [52, 96, 140]; // altura de cada raíl
  const BALAS_MAX = 6;

  let mira = { x: 160, y: 96 };
  let dianas = [];
  let particulas = [];
  let textos = [];
  let balas = BALAS_MAX;
  let recargando = 0; // segundos que faltan para terminar de recargar
  let disparos = 0;
  let aciertos = 0;
  let centros = 0;
  let fogonazo = 0;
  let proxima_diana = 0.3;
  let tiempo = 30;
  let reloj = 0;
  let fin = false;

  function precision() {
    if (disparos == 0) {
      return 1;
    }
    return aciertos / disparos;
  }

  function crear_diana() {
    let fila = azar_entero(0, 2);
    if (Math.random() < 0.7) {
      // Diana de raíl: cruza la pantalla de un lado a otro
      let hacia_derecha = Math.random() < 0.5;
      let pequena = Math.random() < 0.3;
      dianas.push({
        tipo: "rail",
        x: hacia_derecha ? -12 : 332,
        base_y: RAILES[fila],
        y: RAILES[fila],
        r: pequena ? 6 : 9,
        vx: (hacia_derecha ? 1 : -1) * (pequena ? azar_entero(80, 110) : azar_entero(40, 75)),
        fase: Math.random() * 6, // para el balanceo arriba y abajo
        cayendo: false,
        vy: 0,
      });
    } else {
      // Diana sorpresa: sale en un sitio, espera un poco y se esconde
      dianas.push({
        tipo: "sorpresa",
        x: azar_entero(40, 280),
        base_y: RAILES[fila],
        y: RAILES[fila],
        r: 8,
        vx: 0,
        vida: 1.6,
        fase: 0,
        cayendo: false,
        vy: 0,
      });
    }
  }

  function disparar() {
    if (recargando > 0) {
      return;
    }
    if (balas == 0) {
      sonar("vacio");
      recargar();
      return;
    }
    balas = balas - 1;
    disparos = disparos + 1;
    fogonazo = 0.08;
    sonar("disparo");

    // ¿Le hemos dado a alguna? (de la última dibujada a la primera:
    // así acertamos a la que está "delante")
    for (let i = dianas.length - 1; i >= 0; i--) {
      let d = dianas[i];
      if (d.cayendo) {
        continue;
      }
      let distancia = Math.hypot(mira.x - d.x, mira.y - d.y);
      if (distancia <= d.r) {
        aciertos = aciertos + 1;
        let texto = "+1";
        if (distancia <= 2.5) {
          centros = centros + 1;
          texto = "CENTRO!";
        }
        d.cayendo = true;
        d.vy = -60;
        sonar("golpe");
        for (let p = 0; p < 10; p++) {
          particulas.push({
            x: d.x, y: d.y,
            vx: (Math.random() - 0.5) * 160, vy: (Math.random() - 0.7) * 160,
            vida: 0.5, color: p % 2 == 0 ? PALETA.rojo : PALETA.blanco,
          });
        }
        textos.push({ texto: texto, x: d.x, y: d.y - 12, vida: 0.7 });
        break; // una bala, una diana
      }
    }
    if (balas == 0) {
      recargar();
    }
  }

  function recargar() {
    if (recargando > 0 || balas == BALAS_MAX) {
      return;
    }
    recargando = 1;
    sonar("recarga");
  }

  function actualizar(dt) {
    reloj = reloj + dt;
    tiempo = tiempo - dt;
    fogonazo = fogonazo - dt;
    if (tiempo <= 0) {
      tiempo = 0;
      fin = true;
      return;
    }
    if (recargando > 0) {
      recargando = recargando - dt;
      if (recargando <= 0) {
        recargando = 0;
        balas = BALAS_MAX;
      }
    }

    // Mover la mira con el teclado
    let velocidad = 150 * dt;
    if (motor.teclas["ArrowLeft"] || motor.teclas["KeyA"]) mira.x = mira.x - velocidad;
    if (motor.teclas["ArrowRight"] || motor.teclas["KeyD"]) mira.x = mira.x + velocidad;
    if (motor.teclas["ArrowUp"] || motor.teclas["KeyW"]) mira.y = mira.y - velocidad;
    if (motor.teclas["ArrowDown"] || motor.teclas["KeyS"]) mira.y = mira.y + velocidad;
    mira.x = limitar(mira.x, 0, 319);
    mira.y = limitar(mira.y, 14, 179);

    // Aparecen dianas nuevas (máximo 5 a la vez)
    proxima_diana = proxima_diana - dt;
    if (proxima_diana <= 0) {
      if (dianas.length < 5) {
        crear_diana();
      }
      proxima_diana = 0.5 + Math.random() * 0.4;
    }

    for (let i = dianas.length - 1; i >= 0; i--) {
      let d = dianas[i];
      let quitar = false;
      if (d.cayendo) {
        d.vy = d.vy + 500 * dt;
        d.y = d.y + d.vy * dt;
        quitar = d.y > 200;
      } else if (d.tipo == "rail") {
        d.x = d.x + d.vx * dt;
        d.y = d.base_y + Math.round(Math.sin(reloj * 3 + d.fase) * 3);
        quitar = d.x < -20 || d.x > 340;
      } else {
        d.vida = d.vida - dt;
        quitar = d.vida <= 0;
      }
      if (quitar) {
        dianas.splice(i, 1);
      }
    }

    for (let i = particulas.length - 1; i >= 0; i--) {
      let p = particulas[i];
      p.vy = p.vy + 400 * dt;
      p.x = p.x + p.vx * dt;
      p.y = p.y + p.vy * dt;
      p.vida = p.vida - dt;
      if (p.vida <= 0) {
        particulas.splice(i, 1);
      }
    }
    for (let i = textos.length - 1; i >= 0; i--) {
      textos[i].y = textos[i].y - 25 * dt;
      textos[i].vida = textos[i].vida - dt;
      if (textos[i].vida <= 0) {
        textos.splice(i, 1);
      }
    }
  }

  // ---------- Dibujar ----------
  // Círculo relleno hecho fila a fila (pixel art)
  function circulo(ctx, cx, cy, r, color) {
    for (let dy = -r; dy <= r; dy++) {
      let medio = Math.floor(Math.sqrt(r * r - dy * dy));
      rect(ctx, cx - medio, cy + dy, medio * 2 + 1, 1, color);
    }
  }

  function dibujar_diana(ctx, d) {
    let x = Math.round(d.x);
    let y = Math.round(d.y);
    let r = d.r;
    if (d.tipo == "sorpresa") {
      // sube al aparecer: se recorta mostrando solo la parte que ha salido
      let salida = Math.min(1, (1.6 - d.vida) * 6);
      y = y + Math.round((1 - salida) * (r * 2));
    }
    rect(ctx, x - 1, y, 3, 14, PALETA.marron); // palito
    circulo(ctx, x, y, r, PALETA.rojo);
    circulo(ctx, x, y, r - 2, PALETA.blanco);
    if (r - 4 > 0) {
      circulo(ctx, x, y, r - 4, PALETA.rojo);
    }
    if (r - 6 > 0) {
      circulo(ctx, x, y, r - 6, PALETA.blanco);
    }
    rect(ctx, x - 1, y - 1, 2, 2, PALETA.rojo);
  }

  function dibujar(ctx) {
    rect(ctx, 0, 0, 320, 180, PALETA.azul_oscuro);
    // Toldo de feria a rayas
    for (let x = 0; x < 320; x = x + 16) {
      rect(ctx, x, 14, 16, 12, (x / 16) % 2 == 0 ? PALETA.rojo : PALETA.blanco);
      rect(ctx, x + 2, 26, 12, 2, (x / 16) % 2 == 0 ? PALETA.rojo : PALETA.blanco);
      rect(ctx, x + 5, 28, 6, 1, (x / 16) % 2 == 0 ? PALETA.rojo : PALETA.blanco);
    }
    // Bombillas que parpadean
    for (let x = 8; x < 320; x = x + 32) {
      let encendida = (Math.floor(reloj * 3) + x / 32) % 2 == 0;
      rect(ctx, x, 31, 2, 2, encendida ? PALETA.amarillo : PALETA.gris_oscuro);
    }
    // Raíles de madera
    for (let i = 0; i < RAILES.length; i++) {
      rect(ctx, 0, RAILES[i] + 13, 320, 3, PALETA.marron);
      rect(ctx, 0, RAILES[i] + 16, 320, 1, PALETA.negro);
    }
    for (let i = 0; i < dianas.length; i++) {
      dibujar_diana(ctx, dianas[i]);
    }
    // Mostrador de abajo
    rect(ctx, 0, 162, 320, 18, PALETA.marron);
    rect(ctx, 0, 162, 320, 2, PALETA.naranja);
    // Balas que quedan
    for (let i = 0; i < BALAS_MAX; i++) {
      let color = i < balas ? PALETA.amarillo : PALETA.gris_oscuro;
      rect(ctx, 8 + i * 7, 167, 4, 8, color);
      rect(ctx, 8 + i * 7, 167, 4, 2, i < balas ? PALETA.naranja : PALETA.gris_oscuro);
    }
    if (recargando > 0) {
      dibujar_texto(ctx, "RECARGANDO", 60, 168, 1, PALETA.blanco, "izquierda");
      rect(ctx, 104, 169, 40, 3, PALETA.gris_oscuro);
      rect(ctx, 104, 169, 40 * (1 - recargando), 3, PALETA.verde);
    } else if (balas == 0) {
      dibujar_texto(ctx, "PULSA R", 60, 168, 1, PALETA.rojo, "izquierda");
    }

    for (let i = 0; i < particulas.length; i++) {
      rect(ctx, particulas[i].x, particulas[i].y, 2, 2, particulas[i].color);
    }
    for (let i = 0; i < textos.length; i++) {
      dibujar_texto_sombra(ctx, textos[i].texto, textos[i].x, textos[i].y, 2, PALETA.amarillo, PALETA.negro, "centro");
    }

    // Mira: cruz con hueco en el centro y contorno negro
    let mx = Math.round(mira.x);
    let my = Math.round(mira.y);
    let color = fogonazo > 0 ? PALETA.amarillo : PALETA.blanco;
    rect(ctx, mx - 8, my - 1, 6, 3, PALETA.negro);
    rect(ctx, mx + 3, my - 1, 6, 3, PALETA.negro);
    rect(ctx, mx - 1, my - 8, 3, 6, PALETA.negro);
    rect(ctx, mx - 1, my + 3, 3, 6, PALETA.negro);
    rect(ctx, mx - 7, my, 4, 1, color);
    rect(ctx, mx + 4, my, 4, 1, color);
    rect(ctx, mx, my - 7, 1, 4, color);
    rect(ctx, mx, my + 4, 1, 4, color);
    rect(ctx, mx, my, 1, 1, PALETA.rojo);
  }

  return {
    titulo: "GALERIA DE TIRO",
    color: PALETA.morado,
    cursor: "none", // escondemos la flecha: la mira se dibuja en el canvas
    ayuda: ["RATON: APUNTAR. CLIC: DISPARAR", "(O FLECHAS Y ESPACIO)", "6 BALAS. R: RECARGAR", "FALLAR BAJA TU PRECISION"],
    actualizar: actualizar,
    dibujar: dibujar,
    tecla: function (codigo) {
      if (codigo == "Space") disparar();
      if (codigo == "KeyR") recargar();
    },
    raton: function (tipo, x, y) {
      mira.x = x;
      mira.y = y;
      if (tipo == "pulsar") {
        disparar();
      }
    },
    hud: function () {
      return {
        izquierda: "ACIERTOS " + aciertos + "  PRECISION " + Math.round(precision() * 100) + "%",
        derecha: "TIEMPO " + Math.ceil(tiempo),
      };
    },
    terminado: function () {
      return fin;
    },
    puntuacion: function () {
      let bruto = aciertos * 4 + centros;
      return limitar(Math.round(bruto * (0.5 + 0.5 * precision())), 0, 100);
    },
    resumen: function () {
      return "ACIERTOS " + aciertos + " PREC " + Math.round(precision() * 100) + "%";
    },
  };
}

MINIJUEGOS.fortnite = {
  titulo: "Galería de tiro · Puntería",
  instrucciones: "Apunta con el ratón y dispara con clic (o flechas y Espacio). Tienes 6 balas: R para recargar. Fallar baja la precisión. 30 segundos.",
  iniciar: crear_iniciar(nuevo_galeria),
};
