// =============================================================
// MINIJUEGO "SALTOS" (para mario)
// Plataformas con scroll lateral. Personaje propio: un cubito con ojos.
// Recoge monedas, pisa enemigos, esquiva pinchos y llega a la bandera.
// Puntuación: meta 50 + monedas x3 + enemigos x2 + bonus de tiempo.
// =============================================================

function nuevo_saltos(motor) {
  const T = 12; // tamaño de cada casilla del mapa, en píxeles
  const COLUMNAS = 80; // largo del nivel (unas 3 pantallas)
  const FILAS = 15;
  const GRAVEDAD = 900;
  const FUERZA_SALTO = 330;
  const VELOCIDAD = 95;
  const COLUMNA_BANDERA = 77;

  // ---------- Construcción del nivel ----------
  // El mapa es una cuadrícula de caracteres:
  //   "." aire   "#" suelo   "B" ladrillo   "^" pinchos
  let mapa = [];
  for (let fila = 0; fila < FILAS; fila++) {
    mapa.push(new Array(COLUMNAS).fill("."));
  }
  let monedas = [];
  let enemigos = [];

  function suelo(desde, hasta) {
    for (let c = desde; c <= hasta; c++) {
      for (let f = 12; f < FILAS; f++) {
        mapa[f][c] = "#";
      }
    }
  }
  function ladrillos(col, fila, largo) {
    for (let i = 0; i < largo; i++) {
      mapa[fila][col + i] = "B";
    }
  }
  function pinchos(col, largo) {
    for (let i = 0; i < largo; i++) {
      mapa[11][col + i] = "^";
    }
  }
  function moneda(col, fila) {
    monedas.push({ x: col * T + 3, y: fila * T + 2, cogida: false });
  }
  function enemigo(tipo, col) {
    enemigos.push({
      tipo: tipo, // "caminante" (va y viene) o "saltarin" (bota en su sitio)
      x: col * T,
      y: 11 * T - 10,
      w: 10,
      h: tipo == "caminante" ? 8 : 10,
      vx: tipo == "caminante" ? -25 : 0,
      vy: 0,
      en_suelo: false,
      espera: 1, // para el saltarín: tiempo hasta el próximo bote
      vivo: true,
      aplastado: 0, // tiempo que se ve aplastado antes de desaparecer
    });
  }

  // Tramo 1
  suelo(0, 14);
  moneda(6, 10);
  moneda(7, 10);
  enemigo("caminante", 11);
  moneda(16, 8); // encima del hueco 15-17
  // Tramo 2
  suelo(18, 32);
  ladrillos(21, 8, 4);
  moneda(22, 7);
  moneda(23, 7);
  enemigo("caminante", 24);
  pinchos(27, 2);
  // hueco 33-35
  // Tramo 3
  suelo(36, 50);
  enemigo("saltarin", 40);
  ladrillos(43, 9, 3);
  ladrillos(46, 6, 3);
  moneda(46, 5);
  moneda(47, 5);
  moneda(48, 5);
  enemigo("caminante", 49);
  moneda(52, 8); // encima del hueco 51-53
  // Tramo 4 (final)
  suelo(54, COLUMNAS - 1);
  pinchos(58, 2);
  enemigo("caminante", 62);
  ladrillos(66, 11, 1); // escalera de ladrillos
  ladrillos(67, 10, 1);
  ladrillos(67, 11, 1);
  ladrillos(68, 9, 1);
  ladrillos(68, 10, 1);
  ladrillos(68, 11, 1);
  moneda(68, 7);
  enemigo("saltarin", 72);

  // ---------- Jugador y estado de la partida ----------
  let jugador = {
    x: 2 * T, y: 12 * T - 10, w: 10, h: 10, vx: 0, vy: 0,
    en_suelo: false, mira: 1, // 1 = derecha, -1 = izquierda
  };
  let vidas = 3;
  let tiempo = 40;
  let monedas_cogidas = 0;
  let pisados = 0;
  let invulnerable = 0;
  let coyote = 0; // un instante extra para saltar justo al salir de un borde
  let salto_pedido = 0; // si pulsas saltar un poco antes de tocar el suelo, cuenta
  let camara = 0;
  let max_x = jugador.x; // lo más lejos que has llegado
  let meta = false;
  let fin = false;
  let reloj = 0; // para animaciones

  // ---------- Colisiones con el mapa ----------
  function solido(col, fila) {
    if (col < 0 || col >= COLUMNAS) {
      return true; // paredes invisibles a los lados
    }
    if (fila < 0 || fila >= FILAS) {
      return false;
    }
    return mapa[fila][col] == "#" || mapa[fila][col] == "B";
  }

  // ¿El rectángulo toca alguna casilla sólida?
  function choca(x, y, w, h) {
    for (let c = Math.floor(x / T); c <= Math.floor((x + w - 0.01) / T); c++) {
      for (let f = Math.floor(y / T); f <= Math.floor((y + h - 0.01) / T); f++) {
        if (solido(c, f)) {
          return true;
        }
      }
    }
    return false;
  }

  // Mueve un objeto: primero en horizontal y luego en vertical.
  // Si choca, lo pega al borde de la casilla. Devuelve true si chocó de lado.
  function mover(obj, dt) {
    let choco_lado = false;
    obj.x = obj.x + obj.vx * dt;
    if (choca(obj.x, obj.y, obj.w, obj.h)) {
      if (obj.vx > 0) {
        obj.x = Math.floor((obj.x + obj.w) / T) * T - obj.w - 0.01;
      } else if (obj.vx < 0) {
        obj.x = (Math.floor(obj.x / T) + 1) * T;
      }
      choco_lado = true;
    }
    obj.en_suelo = false;
    obj.vy = Math.min(obj.vy + GRAVEDAD * dt, 400);
    obj.y = obj.y + obj.vy * dt;
    if (choca(obj.x, obj.y, obj.w, obj.h)) {
      if (obj.vy > 0) {
        obj.y = Math.floor((obj.y + obj.h) / T) * T - obj.h - 0.01;
        obj.en_suelo = true;
      } else {
        obj.y = (Math.floor(obj.y / T) + 1) * T; // cabezazo contra el techo
      }
      obj.vy = 0;
    }
    return choco_lado;
  }

  function toca_pinchos() {
    for (let c = Math.floor(jugador.x / T); c <= Math.floor((jugador.x + jugador.w - 0.01) / T); c++) {
      // los pinchos solo hacen daño en la parte de abajo de la casilla
      if (c >= 0 && c < COLUMNAS && mapa[11][c] == "^" && jugador.y + jugador.h > 11 * T + 5) {
        return true;
      }
    }
    return false;
  }

  function se_tocan(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function perder_vida() {
    vidas = vidas - 1;
    sonar("dano");
    if (vidas <= 0) {
      fin = true;
      return;
    }
    // Volvemos al último punto de control
    let columna = 2;
    if (max_x > 55 * T) {
      columna = 55;
    } else if (max_x > 37 * T) {
      columna = 37;
    } else if (max_x > 19 * T) {
      columna = 19;
    }
    jugador.x = columna * T;
    jugador.y = 12 * T - 10;
    jugador.vx = 0;
    jugador.vy = 0;
    invulnerable = 1.5;
  }

  function saltar() {
    jugador.vy = -FUERZA_SALTO;
    jugador.en_suelo = false;
    coyote = 0;
    salto_pedido = 0;
    sonar("salto");
  }

  // Al soltar el salto antes de tiempo, se corta: salto variable
  function cortar_salto() {
    if (jugador.vy < -120) {
      jugador.vy = -120;
    }
  }

  function es_tecla_salto(codigo) {
    return codigo == "Space" || codigo == "ArrowUp" || codigo == "KeyW";
  }

  // ---------- Actualizar (un paso del juego) ----------
  function actualizar_fisica(dt) {
    let izquierda = motor.teclas["ArrowLeft"] || motor.teclas["KeyA"];
    let derecha = motor.teclas["ArrowRight"] || motor.teclas["KeyD"];
    jugador.vx = 0;
    if (izquierda) {
      jugador.vx = -VELOCIDAD;
      jugador.mira = -1;
    }
    if (derecha) {
      jugador.vx = VELOCIDAD;
      jugador.mira = 1;
    }

    mover(jugador, dt);

    if (jugador.en_suelo) {
      coyote = 0.1;
    } else {
      coyote = coyote - dt;
    }
    salto_pedido = salto_pedido - dt;
    if (salto_pedido > 0 && coyote > 0) {
      saltar();
    }

    // Enemigos
    for (let i = 0; i < enemigos.length; i++) {
      let e = enemigos[i];
      if (!e.vivo) {
        e.aplastado = e.aplastado - dt;
        continue;
      }
      if (e.tipo == "saltarin") {
        e.espera = e.espera - dt;
        if (e.en_suelo && e.espera <= 0) {
          e.vy = -260;
          e.espera = 1.3;
        }
      }
      let choco_lado = mover(e, dt);
      if (e.tipo == "caminante") {
        // Se da la vuelta al chocar o si delante hay un hueco
        let col_delante = e.vx > 0 ? Math.floor((e.x + e.w + 1) / T) : Math.floor((e.x - 1) / T);
        let fila_debajo = Math.floor((e.y + e.h + 1) / T);
        if (choco_lado || (e.en_suelo && !solido(col_delante, fila_debajo))) {
          e.vx = -e.vx;
        }
      }
      // ¿Choca con el jugador?
      if (se_tocan(jugador, e)) {
        let pisando = jugador.vy > 0 && jugador.y + jugador.h - e.y < 7;
        if (pisando) {
          e.vivo = false;
          e.aplastado = 0.4;
          jugador.vy = -220; // rebote
          pisados = pisados + 1;
          sonar("golpe");
        } else if (invulnerable <= 0) {
          perder_vida();
          return;
        }
      }
    }

    // Monedas
    for (let i = 0; i < monedas.length; i++) {
      let m = monedas[i];
      if (!m.cogida && se_tocan(jugador, { x: m.x, y: m.y, w: 6, h: 8 })) {
        m.cogida = true;
        monedas_cogidas = monedas_cogidas + 1;
        sonar("moneda");
      }
    }

    // Pinchos o caída por un hueco
    if (invulnerable <= 0 && toca_pinchos()) {
      perder_vida();
      return;
    }
    if (jugador.y > FILAS * T) {
      perder_vida();
      return;
    }

    if (jugador.x > max_x) {
      max_x = jugador.x;
    }
    // ¡Bandera!
    if (jugador.x + jugador.w >= COLUMNA_BANDERA * T + 4) {
      meta = true;
      fin = true;
    }
  }

  function actualizar(dt) {
    reloj = reloj + dt;
    tiempo = tiempo - dt;
    invulnerable = invulnerable - dt;
    if (tiempo <= 0) {
      tiempo = 0;
      fin = true;
      return;
    }
    // Dividimos el paso en trocitos para no atravesar plataformas finas
    let pasos = Math.ceil(dt / 0.01);
    for (let i = 0; i < pasos && !fin; i++) {
      actualizar_fisica(dt / pasos);
    }
    // La cámara sigue al jugador
    camara = limitar(jugador.x - 120, 0, COLUMNAS * T - 320);
  }

  // ---------- Dibujar ----------
  function dibujar_casilla(ctx, tipo, x, y, fila) {
    if (tipo == "#") {
      rect(ctx, x, y, T, T, PALETA.marron);
      if (fila == 12) {
        rect(ctx, x, y, T, 3, PALETA.verde); // hierba encima
        rect(ctx, x + 2, y + 3, 2, 1, PALETA.verde);
      }
      rect(ctx, x + 3, y + 6, 1, 1, PALETA.morado);
      rect(ctx, x + 8, y + 9, 1, 1, PALETA.morado);
    } else if (tipo == "B") {
      rect(ctx, x, y, T, T, PALETA.naranja);
      rect(ctx, x, y + 5, T, 1, PALETA.marron);
      rect(ctx, x, y + 11, T, 1, PALETA.marron);
      rect(ctx, x + 5, y, 1, 5, PALETA.marron);
      rect(ctx, x + 2, y + 6, 1, 5, PALETA.marron);
      rect(ctx, x + 9, y + 6, 1, 5, PALETA.marron);
    } else if (tipo == "^") {
      // dos pinchos triangulares hechos con escalones
      for (let p = 0; p < 2; p++) {
        let px = x + p * 6;
        rect(ctx, px, y + 9, 6, 3, PALETA.gris);
        rect(ctx, px + 1, y + 6, 4, 3, PALETA.gris);
        rect(ctx, px + 2, y + 3, 2, 3, PALETA.blanco);
      }
    }
  }

  function dibujar(ctx) {
    let cam = Math.round(camara);
    // Cielo, nubes y colinas (se mueven más lento: parallax)
    rect(ctx, 0, 0, 320, 180, PALETA.azul);
    for (let i = 0; i < 6; i++) {
      let nx = ((i * 140 - cam * 0.3) % 840 + 840) % 840 - 60;
      rect(ctx, nx, 30 + (i % 3) * 14, 28, 6, PALETA.blanco);
      rect(ctx, nx + 6, 26 + (i % 3) * 14, 14, 4, PALETA.blanco);
    }
    for (let i = 0; i < 8; i++) {
      let cx = ((i * 110 - cam * 0.5) % 880 + 880) % 880 - 80;
      rect(ctx, cx, 120, 60, 24, PALETA.verde_oscuro);
      rect(ctx, cx + 10, 110, 40, 10, PALETA.verde_oscuro);
      rect(ctx, cx + 20, 104, 20, 6, PALETA.verde_oscuro);
    }

    // Casillas visibles
    let primera = Math.floor(cam / T);
    for (let c = primera; c <= primera + 27 && c < COLUMNAS; c++) {
      for (let f = 0; f < FILAS; f++) {
        if (mapa[f][c] != ".") {
          dibujar_casilla(ctx, mapa[f][c], c * T - cam, f * T, f);
        }
      }
    }

    // Bandera
    let bx = COLUMNA_BANDERA * T - cam;
    rect(ctx, bx + 5, 3 * T, 2, 9 * T, PALETA.gris);
    rect(ctx, bx + 4, 3 * T - 3, 4, 4, PALETA.amarillo);
    let ondea = Math.floor(reloj * 4) % 2;
    rect(ctx, bx + 7, 3 * T + 2, 12, 4, PALETA.rojo);
    rect(ctx, bx + 7, 3 * T + 6, 8 + ondea * 2, 3, PALETA.rojo);
    rect(ctx, bx + 7, 3 * T + 9, 4, 2, PALETA.rojo);

    // Monedas (giran cambiando de ancho)
    let anchos = [6, 4, 2, 4];
    let ancho = anchos[Math.floor(reloj * 8) % 4];
    for (let i = 0; i < monedas.length; i++) {
      if (!monedas[i].cogida) {
        let mx = monedas[i].x - cam + (6 - ancho) / 2;
        rect(ctx, mx, monedas[i].y, ancho, 8, PALETA.naranja);
        rect(ctx, mx, monedas[i].y + 1, ancho, 6, PALETA.amarillo);
      }
    }

    // Enemigos
    for (let i = 0; i < enemigos.length; i++) {
      let e = enemigos[i];
      let ex = e.x - cam;
      if (!e.vivo) {
        if (e.aplastado > 0) {
          rect(ctx, ex, e.y + e.h - 3, e.w, 3, e.tipo == "caminante" ? PALETA.morado : PALETA.verde_oscuro);
        }
        continue;
      }
      if (e.tipo == "caminante") {
        rect(ctx, ex, e.y, e.w, e.h - 2, PALETA.morado);
        rect(ctx, ex + 2, e.y + 2, 2, 2, PALETA.blanco);
        rect(ctx, ex + 6, e.y + 2, 2, 2, PALETA.blanco);
        let paso = Math.floor(reloj * 6) % 2;
        rect(ctx, ex + paso, e.y + e.h - 2, 3, 2, PALETA.negro);
        rect(ctx, ex + 6 + paso, e.y + e.h - 2, 3, 2, PALETA.negro);
      } else {
        rect(ctx, ex, e.y, e.w, e.h, PALETA.verde_oscuro);
        rect(ctx, ex + 1, e.y + 1, e.w - 2, 3, PALETA.verde);
        rect(ctx, ex + 2, e.y + 4, 2, 2, PALETA.blanco);
        rect(ctx, ex + 6, e.y + 4, 2, 2, PALETA.blanco);
      }
    }

    // Jugador (parpadea si es invulnerable)
    if (invulnerable <= 0 || Math.floor(reloj * 10) % 2 == 0) {
      let jx = jugador.x - cam;
      let jy = jugador.y;
      rect(ctx, jx, jy, 10, 10, PALETA.negro);
      rect(ctx, jx + 1, jy + 1, 8, 8, PALETA.rojo);
      rect(ctx, jx + 1, jy + 1, 8, 2, PALETA.rosa);
      // los ojos miran hacia donde va
      let ojo = jugador.mira > 0 ? 4 : 1;
      rect(ctx, jx + ojo, jy + 3, 2, 3, PALETA.blanco);
      rect(ctx, jx + ojo + 3, jy + 3, 2, 3, PALETA.blanco);
      rect(ctx, jx + ojo + (jugador.mira > 0 ? 1 : 0), jy + 4, 1, 2, PALETA.negro);
      rect(ctx, jx + ojo + 3 + (jugador.mira > 0 ? 1 : 0), jy + 4, 1, 2, PALETA.negro);
    }
  }

  // ---------- Lo que pide el motor ----------
  return {
    titulo: "SALTOS",
    color: PALETA.azul_oscuro,
    ayuda: ["FLECHAS O A/D: MOVERSE", "ESPACIO, W O CLIC: SALTAR", "PISA ENEMIGOS, COGE MONEDAS", "Y LLEGA A LA BANDERA"],
    actualizar: actualizar,
    dibujar: dibujar,
    tecla: function (codigo) {
      if (es_tecla_salto(codigo)) {
        salto_pedido = 0.12;
      }
    },
    soltar: function (codigo) {
      if (es_tecla_salto(codigo)) {
        cortar_salto();
      }
    },
    raton: function (tipo) {
      if (tipo == "pulsar") {
        salto_pedido = 0.12;
      } else if (tipo == "soltar") {
        cortar_salto();
      }
    },
    hud: function () {
      return {
        izquierda: "VIDAS " + vidas + "  MONEDAS " + monedas_cogidas,
        derecha: "TIEMPO " + Math.ceil(tiempo),
      };
    },
    terminado: function () {
      return fin;
    },
    puntuacion: function () {
      let puntos = monedas_cogidas * 3 + pisados * 2;
      if (meta) {
        puntos = puntos + 50 + Math.min(20, Math.round(tiempo));
      } else {
        puntos = puntos + Math.round((max_x / (COLUMNA_BANDERA * T)) * 40);
      }
      return limitar(puntos, 0, 100);
    },
    resumen: function () {
      if (meta) {
        return "META! MONEDAS " + monedas_cogidas;
      }
      if (vidas <= 0) {
        return "SIN VIDAS";
      }
      return "SE ACABO EL TIEMPO";
    },
  };
}

MINIJUEGOS.mario = {
  titulo: "Saltos · Plataformas",
  instrucciones: "Flechas o A/D para moverte, Espacio/W/clic para saltar (mantén para saltar más). Llega a la bandera.",
  iniciar: crear_iniciar(nuevo_saltos),
};
