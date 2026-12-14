// =============================================================
// MINIJUEGO "MINA RÁPIDA" (para minecraft)
// Una pared de bloques: tierra (1 golpe) y piedra (2 golpes).
// Dentro de algunas piedras hay diamantes (¡a veces brillan!) y en
// algunos bloques hay TNT (suelta chispas rojas) que explota y rompe los de alrededor.
// 30 segundos. Puntuación: diamantes x6 - TNT x10.
// =============================================================

function nuevo_mina(motor) {
  const COLUMNAS = 14;
  const FILAS = 7;
  const CASILLA = 20;
  const X0 = 20; // esquina de la pared en el canvas
  const Y0 = 30;
  const DIAMANTES_POR_VETA = 9;
  const TNT_POR_VETA = 6;

  let bloques = []; // bloques[fila][columna]
  let particulas = [];
  let textos = []; // textos flotantes "+1", "BOOM"...
  let sel_col = 0; // casilla seleccionada (ratón o flechas)
  let sel_fila = 0;
  let diamantes = 0;
  let explosiones = 0;
  let tiempo = 30;
  let temblor = 0;
  let nueva_veta_en = 0; // cuenta atrás para generar una pared nueva
  let reloj = 0;
  let fin = false;

  // Elige "cuantos" bloques al azar que cumplan una condición
  function elegir_al_azar(cuantos, condicion) {
    let candidatos = [];
    for (let f = 0; f < FILAS; f++) {
      for (let c = 0; c < COLUMNAS; c++) {
        if (condicion(bloques[f][c])) {
          candidatos.push(bloques[f][c]);
        }
      }
    }
    let elegidos = [];
    for (let i = 0; i < cuantos && candidatos.length > 0; i++) {
      let n = azar_entero(0, candidatos.length - 1);
      elegidos.push(candidatos[n]);
      candidatos.splice(n, 1); // para no elegir el mismo dos veces
    }
    return elegidos;
  }

  // Crea una pared nueva ("veta")
  function generar_veta() {
    bloques = [];
    for (let f = 0; f < FILAS; f++) {
      let fila = [];
      for (let c = 0; c < COLUMNAS; c++) {
        // cuanto más abajo, más piedra
        let es_piedra = f > 0 && Math.random() < 0.25 + f * 0.1;
        fila.push({
          tipo: es_piedra ? "piedra" : "tierra",
          golpes: es_piedra ? 2 : 1,
          contenido: null,
          roto: false,
          brillo: Math.random() * 4, // cuenta atrás hasta el próximo destello
        });
      }
      bloques.push(fila);
    }
    let con_diamante = elegir_al_azar(DIAMANTES_POR_VETA, function (b) {
      return b.tipo == "piedra";
    });
    for (let i = 0; i < con_diamante.length; i++) {
      con_diamante[i].contenido = "diamante";
    }
    let con_tnt = elegir_al_azar(TNT_POR_VETA, function (b) {
      return b.contenido == null;
    });
    for (let i = 0; i < con_tnt.length; i++) {
      con_tnt[i].contenido = "tnt";
    }
  }

  function quedan_diamantes() {
    for (let f = 0; f < FILAS; f++) {
      for (let c = 0; c < COLUMNAS; c++) {
        if (!bloques[f][c].roto && bloques[f][c].contenido == "diamante") {
          return true;
        }
      }
    }
    return false;
  }

  function soltar_particulas(x, y, cantidad, colores, fuerza) {
    for (let i = 0; i < cantidad; i++) {
      particulas.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * fuerza,
        vy: (Math.random() - 0.8) * fuerza,
        vida: 0.4 + Math.random() * 0.5,
        color: colores[azar_entero(0, colores.length - 1)],
        tam: azar_entero(1, 3),
      });
    }
  }

  function centro(c, f) {
    return { x: X0 + c * CASILLA + CASILLA / 2, y: Y0 + f * CASILLA + CASILLA / 2 };
  }

  function picar(c, f) {
    if (c < 0 || c >= COLUMNAS || f < 0 || f >= FILAS || nueva_veta_en > 0) {
      return;
    }
    let b = bloques[f][c];
    if (b.roto) {
      return;
    }
    let p = centro(c, f);
    b.golpes = b.golpes - 1;
    sonar("picar");
    let colores_bloque = b.tipo == "piedra" ? [PALETA.gris, PALETA.gris_oscuro] : [PALETA.marron, PALETA.naranja];
    soltar_particulas(p.x, p.y, 4, colores_bloque, 80);
    if (b.golpes > 0) {
      return; // la piedra solo se agrieta
    }

    b.roto = true;
    soltar_particulas(p.x, p.y, 8, colores_bloque, 120);

    if (b.contenido == "diamante") {
      diamantes = diamantes + 1;
      sonar("diamante");
      soltar_particulas(p.x, p.y, 12, [PALETA.azul, PALETA.blanco], 140);
      textos.push({ texto: "+1", x: p.x, y: p.y, vida: 0.8, color: PALETA.azul });
    } else if (b.contenido == "tnt") {
      explosiones = explosiones + 1;
      sonar("explosion");
      temblor = 0.4;
      soltar_particulas(p.x, p.y, 40, [PALETA.rojo, PALETA.naranja, PALETA.amarillo, PALETA.gris_oscuro], 260);
      textos.push({ texto: "BOOM", x: p.x, y: p.y, vida: 0.9, color: PALETA.rojo });
      // La explosión rompe los 8 bloques de alrededor (¡y se pierde lo que tengan!)
      for (let df = -1; df <= 1; df++) {
        for (let dc = -1; dc <= 1; dc++) {
          let ff = f + df;
          let cc = c + dc;
          if (ff >= 0 && ff < FILAS && cc >= 0 && cc < COLUMNAS && !bloques[ff][cc].roto) {
            bloques[ff][cc].roto = true;
            bloques[ff][cc].contenido = null;
          }
        }
      }
    }

    // Si ya no quedan diamantes, sale una pared nueva
    if (!quedan_diamantes()) {
      nueva_veta_en = 0.8;
      textos.push({ texto: "NUEVA VETA!", x: 160, y: 100, vida: 0.9, color: PALETA.amarillo });
    }
  }

  function actualizar(dt) {
    reloj = reloj + dt;
    tiempo = tiempo - dt;
    temblor = temblor - dt;
    if (tiempo <= 0) {
      tiempo = 0;
      fin = true;
      return;
    }
    if (nueva_veta_en > 0) {
      nueva_veta_en = nueva_veta_en - dt;
      if (nueva_veta_en <= 0) {
        generar_veta();
      }
    }
    // Destellos de los diamantes escondidos
    for (let f = 0; f < FILAS; f++) {
      for (let c = 0; c < COLUMNAS; c++) {
        let b = bloques[f][c];
        b.brillo = b.brillo - dt;
        if (b.brillo < -0.35) {
          b.brillo = 1.5 + Math.random() * 3; // próximo destello
        }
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
      textos[i].y = textos[i].y - 20 * dt;
      textos[i].vida = textos[i].vida - dt;
      if (textos[i].vida <= 0) {
        textos.splice(i, 1);
      }
    }
  }

  // ---------- Dibujar ----------
  function dibujar_bloque(ctx, b, x, y, fila) {
    if (b.roto) {
      rect(ctx, x, y, CASILLA, CASILLA, PALETA.negro);
      rect(ctx, x + 4, y + 13, 2, 1, PALETA.gris_oscuro);
      rect(ctx, x + 13, y + 5, 1, 1, PALETA.gris_oscuro);
      return;
    }
    if (b.tipo == "tierra") {
      rect(ctx, x, y, CASILLA, CASILLA, PALETA.marron);
      rect(ctx, x + 3, y + 6, 2, 2, PALETA.morado);
      rect(ctx, x + 12, y + 11, 2, 2, PALETA.morado);
      rect(ctx, x + 7, y + 15, 2, 1, PALETA.naranja);
      if (fila == 0) {
        rect(ctx, x, y, CASILLA, 4, PALETA.verde);
        rect(ctx, x + 3, y + 4, 3, 2, PALETA.verde);
        rect(ctx, x + 12, y + 4, 2, 3, PALETA.verde);
      }
    } else {
      rect(ctx, x, y, CASILLA, CASILLA, PALETA.gris_oscuro);
      rect(ctx, x + 2, y + 2, 6, 4, PALETA.gris);
      rect(ctx, x + 11, y + 9, 6, 4, PALETA.gris);
      rect(ctx, x + 4, y + 14, 4, 3, PALETA.lavanda);
      if (b.golpes == 1) {
        // grieta tras el primer golpe
        rect(ctx, x + 9, y + 3, 1, 5, PALETA.negro);
        rect(ctx, x + 10, y + 8, 1, 4, PALETA.negro);
        rect(ctx, x + 8, y + 12, 2, 1, PALETA.negro);
        rect(ctx, x + 11, y + 6, 3, 1, PALETA.negro);
      }
    }
    // borde oscuro para separar bloques
    rect(ctx, x, y + CASILLA - 1, CASILLA, 1, PALETA.negro);
    rect(ctx, x + CASILLA - 1, y, 1, CASILLA, PALETA.negro);
    // destello: la pista de que hay un diamante dentro
    if (b.contenido == "diamante" && b.brillo < 0) {
      rect(ctx, x + 9, y + 6, 1, 7, PALETA.blanco);
      rect(ctx, x + 6, y + 9, 7, 1, PALETA.blanco);
      rect(ctx, x + 9, y + 9, 1, 1, PALETA.azul);
    }
    // chispa roja: la pista de que hay TNT (en la esquina, distinta del destello)
    if (b.contenido == "tnt" && b.brillo < 0) {
      rect(ctx, x + 14, y + 2, 3, 3, PALETA.rojo);
      rect(ctx, x + 15, y + 1, 1, 1, PALETA.naranja);
      rect(ctx, x + 17, y + 3, 1, 1, PALETA.naranja);
      rect(ctx, x + 15, y + 3, 1, 1, PALETA.amarillo);
    }
  }

  function dibujar(ctx) {
    // Temblor de la explosión: movemos todo el dibujo un poco
    if (temblor > 0) {
      ctx.setTransform(1, 0, 0, 1, azar_entero(-3, 3), azar_entero(-3, 3));
    }
    rect(ctx, -4, -4, 328, 188, PALETA.azul_oscuro);
    // marco de roca alrededor de la pared
    rect(ctx, X0 - 4, Y0 - 4, COLUMNAS * CASILLA + 8, FILAS * CASILLA + 8, PALETA.gris_oscuro);

    for (let f = 0; f < FILAS; f++) {
      for (let c = 0; c < COLUMNAS; c++) {
        dibujar_bloque(ctx, bloques[f][c], X0 + c * CASILLA, Y0 + f * CASILLA, f);
      }
    }

    // Casilla seleccionada: marco que alterna amarillo y blanco
    let sx = X0 + sel_col * CASILLA;
    let sy = Y0 + sel_fila * CASILLA;
    let color = Math.floor(reloj * 4) % 2 == 0 ? PALETA.amarillo : PALETA.blanco;
    rect(ctx, sx, sy, CASILLA, 2, color);
    rect(ctx, sx, sy + CASILLA - 2, CASILLA, 2, color);
    rect(ctx, sx, sy, 2, CASILLA, color);
    rect(ctx, sx + CASILLA - 2, sy, 2, CASILLA, color);

    for (let i = 0; i < particulas.length; i++) {
      let p = particulas[i];
      rect(ctx, p.x, p.y, p.tam, p.tam, p.color);
    }
    for (let i = 0; i < textos.length; i++) {
      let t = textos[i];
      dibujar_texto_sombra(ctx, t.texto, t.x, t.y, 2, t.color, PALETA.negro, "centro");
    }
  }

  generar_veta();

  return {
    titulo: "MINA RAPIDA",
    color: PALETA.marron,
    ayuda: ["CLIC (O FLECHAS + ESPACIO): PICAR", "PIEDRA: 2 GOLPES. TIERRA: 1", "DESTELLO BLANCO = DIAMANTE", "CHISPA ROJA = TNT. NO LA PIQUES!"],
    actualizar: actualizar,
    dibujar: dibujar,
    tecla: function (codigo) {
      if (codigo == "ArrowLeft" || codigo == "KeyA") sel_col = Math.max(0, sel_col - 1);
      if (codigo == "ArrowRight" || codigo == "KeyD") sel_col = Math.min(COLUMNAS - 1, sel_col + 1);
      if (codigo == "ArrowUp" || codigo == "KeyW") sel_fila = Math.max(0, sel_fila - 1);
      if (codigo == "ArrowDown" || codigo == "KeyS") sel_fila = Math.min(FILAS - 1, sel_fila + 1);
      if (codigo == "Space" || codigo == "Enter") picar(sel_col, sel_fila);
    },
    raton: function (tipo, x, y) {
      let c = Math.floor((x - X0) / CASILLA);
      let f = Math.floor((y - Y0) / CASILLA);
      if (c >= 0 && c < COLUMNAS && f >= 0 && f < FILAS) {
        sel_col = c;
        sel_fila = f;
        if (tipo == "pulsar") {
          picar(c, f);
        }
      }
    },
    hud: function () {
      return {
        izquierda: "DIAMANTES " + diamantes + "  TNT " + explosiones,
        derecha: "TIEMPO " + Math.ceil(tiempo),
      };
    },
    terminado: function () {
      return fin;
    },
    puntuacion: function () {
      return limitar(diamantes * 6 - explosiones * 10, 0, 100);
    },
    resumen: function () {
      return "DIAMANTES " + diamantes + " TNT " + explosiones;
    },
  };
}

MINIJUEGOS.minecraft = {
  titulo: "Mina rápida · Busca diamantes",
  instrucciones: "Haz clic en los bloques para picarlos (o flechas + Espacio). Un destello blanco en una piedra = diamante; una chispa roja en la esquina = TNT (resta). 30 segundos.",
  iniciar: crear_iniciar(nuevo_mina),
};
