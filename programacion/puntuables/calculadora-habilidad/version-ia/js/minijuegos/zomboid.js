// =============================================================
// MINIJUEGO "SOBREVIVE A LA HORDA" (para project zomboid)
// Vista desde arriba. Te mueves con flechas o WASD y golpeas con
// el bate (ESPACIO o clic) a los zombis que se acercan.
// Cada mordisco quita una vida; con 3 mordiscos, mueres.
// 30 segundos. Puntuación: zombis x4 (+10 si sobrevives).
// =============================================================

function nuevo_zomboid(motor) {
  const ARRIBA = 16; // por debajo del marcador
  const ALCANCE = 24; // distancia a la que llega el bate
  const VELOCIDAD = 75; // píxeles por segundo del jugador

  let jugador = { x: 160, y: 98 };
  let zombis = [];
  let particulas = [];
  let textos = [];
  let vidas = 3;
  let muertes = 0; // zombis eliminados
  let golpe = 0; // tiempo que se ve el golpe del bate
  let espera_golpe = 0; // enfriamiento entre golpes
  let invulnerable = 0; // tras un mordisco, un momento sin daño
  let proximo_zombi = 0.5;
  let tiempo = 30;
  let reloj = 0;
  let temblor = 0;
  let muerto = false;
  let fin = false;

  // Casitas del fondo (solo decoración)
  const CASAS = [
    { x: 20, y: 30, ancho: 40, alto: 28 },
    { x: 250, y: 34, ancho: 48, alto: 30 },
    { x: 26, y: 132, ancho: 44, alto: 30 },
    { x: 246, y: 128, ancho: 50, alto: 32 },
  ];

  // Saca un zombi por un borde al azar
  function crear_zombi() {
    let lado = azar_entero(0, 3);
    let x;
    let y;
    if (lado == 0) {
      x = azar_entero(0, 320);
      y = ARRIBA - 6;
    } else if (lado == 1) {
      x = azar_entero(0, 320);
      y = 186;
    } else if (lado == 2) {
      x = -6;
      y = azar_entero(ARRIBA, 180);
    } else {
      x = 326;
      y = azar_entero(ARRIBA, 180);
    }
    // Cuanto más avanza la partida, más rápidos
    let velocidad = 16 + Math.random() * 10 + reloj * 0.6;
    zombis.push({ x: x, y: y, velocidad: velocidad, paso: Math.random() * 6 });
  }

  function soltar_sangre(x, y, cantidad) {
    for (let i = 0; i < cantidad; i++) {
      particulas.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * 120,
        vy: (Math.random() - 0.5) * 120,
        vida: 0.3 + Math.random() * 0.4,
        color: Math.random() < 0.7 ? PALETA.rojo : PALETA.morado,
      });
    }
  }

  function golpear() {
    if (espera_golpe > 0) {
      return;
    }
    golpe = 0.15;
    espera_golpe = 0.35;
    sonar("golpe");
    // Elimina todos los zombis que estén al alcance del bate
    for (let i = zombis.length - 1; i >= 0; i--) {
      let z = zombis[i];
      let dx = z.x - jugador.x;
      let dy = z.y - jugador.y;
      if (Math.sqrt(dx * dx + dy * dy) < ALCANCE) {
        muertes = muertes + 1;
        soltar_sangre(z.x, z.y, 10);
        textos.push({ texto: "+4", x: z.x, y: z.y - 6, vida: 0.7 });
        zombis.splice(i, 1);
      }
    }
  }

  function actualizar(dt) {
    reloj = reloj + dt;
    tiempo = tiempo - dt;
    golpe = golpe - dt;
    espera_golpe = espera_golpe - dt;
    invulnerable = invulnerable - dt;
    temblor = temblor - dt;
    if (tiempo <= 0) {
      tiempo = 0;
      fin = true;
      return;
    }

    // Movimiento del jugador
    let t = motor.teclas;
    if (t["ArrowLeft"] || t["KeyA"]) jugador.x = jugador.x - VELOCIDAD * dt;
    if (t["ArrowRight"] || t["KeyD"]) jugador.x = jugador.x + VELOCIDAD * dt;
    if (t["ArrowUp"] || t["KeyW"]) jugador.y = jugador.y - VELOCIDAD * dt;
    if (t["ArrowDown"] || t["KeyS"]) jugador.y = jugador.y + VELOCIDAD * dt;
    jugador.x = limitar(jugador.x, 6, 314);
    jugador.y = limitar(jugador.y, ARRIBA + 6, 174);

    // Aparecen zombis cada vez más a menudo
    proximo_zombi = proximo_zombi - dt;
    if (proximo_zombi <= 0) {
      crear_zombi();
      proximo_zombi = Math.max(0.35, 1.2 - reloj * 0.03);
    }

    // Los zombis caminan hacia el jugador
    for (let i = zombis.length - 1; i >= 0; i--) {
      let z = zombis[i];
      let dx = jugador.x - z.x;
      let dy = jugador.y - z.y;
      let distancia = Math.sqrt(dx * dx + dy * dy);
      z.paso = z.paso + dt * 6;
      if (distancia > 0) {
        z.x = z.x + (dx / distancia) * z.velocidad * dt;
        z.y = z.y + (dy / distancia) * z.velocidad * dt;
      }
      // ¡Mordisco!
      if (distancia < 8 && invulnerable <= 0) {
        vidas = vidas - 1;
        invulnerable = 1.2;
        temblor = 0.3;
        sonar("dano");
        soltar_sangre(jugador.x, jugador.y, 14);
        zombis.splice(i, 1);
        if (vidas <= 0) {
          muerto = true;
          fin = true;
          return;
        }
      }
    }

    for (let i = particulas.length - 1; i >= 0; i--) {
      let p = particulas[i];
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
  function dibujar_zombi(ctx, z) {
    let x = Math.round(z.x);
    let y = Math.round(z.y);
    let balanceo = Math.floor(z.paso) % 2; // tambaleo al andar
    rect(ctx, x - 3, y - 1, 6, 6, PALETA.gris_oscuro); // ropa rota
    rect(ctx, x - 1 + balanceo, y + 1, 2, 2, PALETA.verde_oscuro);
    rect(ctx, x - 3 + balanceo, y - 6, 6, 5, PALETA.verde_oscuro); // cabeza
    rect(ctx, x - 2 + balanceo, y - 5, 1, 1, PALETA.rojo); // ojos
    rect(ctx, x + 1 + balanceo, y - 5, 1, 1, PALETA.rojo);
    rect(ctx, x - 5, y - 1 + balanceo, 2, 1, PALETA.verde_oscuro); // brazos estirados
    rect(ctx, x + 3, y - balanceo, 2, 1, PALETA.verde_oscuro);
  }

  function dibujar_jugador(ctx) {
    // Parpadea mientras es invulnerable
    if (invulnerable > 0 && Math.floor(reloj * 10) % 2 == 0) {
      return;
    }
    let x = Math.round(jugador.x);
    let y = Math.round(jugador.y);
    rect(ctx, x - 3, y - 1, 6, 6, PALETA.azul); // camisa
    rect(ctx, x - 3, y - 6, 6, 5, PALETA.piel); // cabeza
    rect(ctx, x - 3, y - 7, 6, 2, PALETA.marron); // pelo
    // Golpe del bate: un arco blanco alrededor
    if (golpe > 0) {
      ctx.globalAlpha = 0.6;
      rect(ctx, x - ALCANCE, y - 1, ALCANCE * 2, 2, PALETA.blanco);
      rect(ctx, x - 1, y - ALCANCE, 2, ALCANCE * 2, PALETA.blanco);
      rect(ctx, x - 16, y - 16, 4, 4, PALETA.blanco);
      rect(ctx, x + 12, y - 16, 4, 4, PALETA.blanco);
      rect(ctx, x - 16, y + 12, 4, 4, PALETA.blanco);
      rect(ctx, x + 12, y + 12, 4, 4, PALETA.blanco);
      ctx.globalAlpha = 1;
    } else {
      rect(ctx, x + 3, y - 4, 2, 7, PALETA.naranja); // bate en la mano
    }
  }

  function dibujar(ctx) {
    if (temblor > 0) {
      ctx.setTransform(1, 0, 0, 1, azar_entero(-2, 2), azar_entero(-2, 2));
    }
    // Hierba y carretera
    rect(ctx, -4, -4, 328, 188, PALETA.verde_oscuro);
    rect(ctx, -4, 86, 328, 24, PALETA.gris_oscuro);
    for (let x = 0; x < 320; x = x + 24) {
      rect(ctx, x, 97, 12, 2, PALETA.amarillo);
    }
    // Casas
    for (let i = 0; i < CASAS.length; i++) {
      let c = CASAS[i];
      rect(ctx, c.x, c.y, c.ancho, c.alto, PALETA.marron);
      rect(ctx, c.x, c.y, c.ancho, 4, PALETA.morado);
      rect(ctx, c.x + 6, c.y + 10, 8, 8, PALETA.amarillo);
      rect(ctx, c.x + c.ancho - 14, c.y + 10, 8, 8, PALETA.negro);
    }
    for (let i = 0; i < particulas.length; i++) {
      let p = particulas[i];
      rect(ctx, p.x, p.y, 2, 2, p.color);
    }
    for (let i = 0; i < zombis.length; i++) {
      dibujar_zombi(ctx, zombis[i]);
    }
    dibujar_jugador(ctx);
    for (let i = 0; i < textos.length; i++) {
      let t = textos[i];
      dibujar_texto_sombra(ctx, t.texto, t.x, t.y, 2, PALETA.amarillo, PALETA.negro, "centro");
    }
    // Noche: un velo oscuro por encima de todo
    ctx.globalAlpha = 0.25;
    rect(ctx, -4, -4, 328, 188, PALETA.azul_oscuro);
    ctx.globalAlpha = 1;
  }

  return {
    titulo: "LA HORDA",
    color: PALETA.verde_oscuro,
    ayuda: ["FLECHAS O WASD: MOVERTE", "ESPACIO O CLIC: GOLPEAR CON EL BATE", "3 MORDISCOS Y MUERES", "AGUANTA 30 SEGUNDOS"],
    actualizar: actualizar,
    dibujar: dibujar,
    tecla: function (codigo) {
      if (codigo == "Space" || codigo == "Enter") golpear();
    },
    raton: function (tipo) {
      if (tipo == "pulsar") golpear();
    },
    hud: function () {
      return {
        izquierda: "ZOMBIS " + muertes + "  VIDAS " + vidas,
        derecha: "TIEMPO " + Math.ceil(tiempo),
      };
    },
    terminado: function () {
      return fin;
    },
    puntuacion: function () {
      let puntos = muertes * 4;
      if (!muerto) {
        puntos = puntos + 10;
      }
      return limitar(puntos, 0, 100);
    },
    resumen: function () {
      if (muerto) {
        return "HAS MUERTO. ZOMBIS " + muertes;
      }
      return "SOBREVIVISTE! ZOMBIS " + muertes;
    },
  };
}

MINIJUEGOS["project zomboid"] = {
  titulo: "Sobrevive a la horda",
  instrucciones: "Muévete con las flechas o WASD y golpea con el bate (Espacio o clic) a los zombis que se acercan. 3 mordiscos y mueres. 30 segundos.",
  iniciar: crear_iniciar(nuevo_zomboid),
};
