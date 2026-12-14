// =============================================================
// MINIJUEGO "DUELO CONTRA EL JEFE" (para dark souls)
// El jefe repite un ciclo: espera → AVISO (el arma brilla) → GOLPE.
// Si estás rodando (ESPACIO) cuando golpea, lo esquivas y se queda
// "abierto" un momento: ahí tus ataques (clic o J) hacen mucho daño.
// 3 golpes recibidos y mueres. 40 segundos.
// Puntuación: daño hecho al jefe (vida 100). Si mueres, x0,7.
// =============================================================

function nuevo_darksouls(motor) {
  const SUELO = 150;
  const VIDA_JEFE = 100;

  let fase = "espera"; // espera → aviso → golpe → abierto → espera...
  let reloj_fase = 0;
  let duracion_fase = 1.5;
  let vida_jefe = VIDA_JEFE;
  let vidas = 3;
  let estus = 2; // frascos de Estus: cada uno cura una vida
  let bebiendo = 0; // mientras bebes no puedes rodar ni atacar
  let rodando = 0; // tiempo que queda de voltereta
  let espera_rodar = 0;
  let espera_ataque = 0;
  let destello = 0; // el jefe parpadea al recibir daño
  let temblor = 0;
  let textos = [];
  let tiempo = 40;
  let reloj = 0;
  let muerto = false;
  let fin = false;

  function cambiar_fase(nueva, duracion) {
    fase = nueva;
    reloj_fase = 0;
    duracion_fase = duracion;
  }

  // Beber Estus: cura una vida, pero tardas un poco (¡cuidado con el golpe!)
  function beber_estus() {
    if (estus <= 0 || vidas >= 3 || bebiendo > 0 || rodando > 0) {
      return;
    }
    estus = estus - 1;
    bebiendo = 0.6;
    vidas = vidas + 1;
    sonar("moneda");
    textos.push({ texto: "+1 VIDA", x: 100, y: 100, vida: 0.8 });
  }

  function rodar() {
    if (espera_rodar > 0 || bebiendo > 0) {
      return;
    }
    rodando = 0.4;
    espera_rodar = 0.7;
    sonar("salto");
  }

  function atacar() {
    if (espera_ataque > 0 || rodando > 0 || bebiendo > 0) {
      return;
    }
    espera_ataque = 0.3;
    // Si el jefe está abierto, daño fuerte; si no, apenas le haces nada
    let dano = 2;
    if (fase == "abierto") {
      dano = 10;
    }
    vida_jefe = Math.max(0, vida_jefe - dano);
    destello = 0.12;
    sonar("golpe");
    textos.push({ texto: "-" + dano, x: 215 + azar_entero(-10, 10), y: 60, vida: 0.7 });
    if (vida_jefe <= 0) {
      fin = true;
    }
  }

  function actualizar(dt) {
    reloj = reloj + dt;
    tiempo = tiempo - dt;
    reloj_fase = reloj_fase + dt;
    rodando = rodando - dt;
    bebiendo = bebiendo - dt;
    espera_rodar = espera_rodar - dt;
    espera_ataque = espera_ataque - dt;
    destello = destello - dt;
    temblor = temblor - dt;
    if (tiempo <= 0) {
      tiempo = 0;
      fin = true;
      return;
    }

    if (reloj_fase >= duracion_fase) {
      if (fase == "espera") {
        // El aviso es cada vez más corto: hay que estar atento
        cambiar_fase("aviso", Math.max(0.45, 0.9 - reloj * 0.01));
      } else if (fase == "aviso") {
        cambiar_fase("golpe", 0.2);
        // ¿Le pilla rodando? Si no, recibe el golpe
        if (rodando > 0) {
          textos.push({ texto: "ESQUIVADO!", x: 100, y: 90, vida: 0.8 });
          sonar("perfecto");
        } else {
          vidas = vidas - 1;
          temblor = 0.35;
          sonar("dano");
          if (vidas <= 0) {
            muerto = true;
            fin = true;
            return;
          }
        }
      } else if (fase == "golpe") {
        cambiar_fase("abierto", 0.9);
      } else {
        cambiar_fase("espera", 0.8 + Math.random() * 1.2);
      }
    }

    for (let i = textos.length - 1; i >= 0; i--) {
      textos[i].y = textos[i].y - 18 * dt;
      textos[i].vida = textos[i].vida - dt;
      if (textos[i].vida <= 0) {
        textos.splice(i, 1);
      }
    }
  }

  // ---------- Dibujar ----------
  // El Demonio del Refugio: gordo, con cuernos, alas pequeñas y una maza enorme
  function dibujar_jefe(ctx) {
    let x = 190;
    let piel = PALETA.lavanda;
    let barriga = PALETA.gris;
    if (destello > 0) {
      piel = PALETA.blanco;
      barriga = PALETA.blanco;
    }
    // Alas pequeñas a la espalda
    rect(ctx, x + 44, SUELO - 96, 20, 6, PALETA.morado);
    rect(ctx, x + 52, SUELO - 104, 14, 8, PALETA.morado);
    // Cuerpo gordo y barriga
    rect(ctx, x, SUELO - 80, 54, 64, piel);
    rect(ctx, x + 8, SUELO - 62, 38, 40, barriga);
    rect(ctx, x + 4, SUELO - 16, 16, 16, piel); // piernas cortas
    rect(ctx, x + 34, SUELO - 16, 16, 16, piel);
    // Cabeza con cuernos
    rect(ctx, x + 14, SUELO - 96, 26, 18, piel);
    rect(ctx, x + 10, SUELO - 104, 4, 10, PALETA.blanco);
    rect(ctx, x + 40, SUELO - 104, 4, 10, PALETA.blanco);
    rect(ctx, x + 19, SUELO - 90, 4, 3, PALETA.amarillo); // ojos
    rect(ctx, x + 31, SUELO - 90, 4, 3, PALETA.amarillo);
    rect(ctx, x + 18, SUELO - 83, 18, 3, PALETA.negro); // boca
    rect(ctx, x + 20, SUELO - 83, 2, 2, PALETA.blanco); // colmillos
    rect(ctx, x + 32, SUELO - 83, 2, 2, PALETA.blanco);

    // La maza según la fase
    if (fase == "aviso") {
      // Levantada por encima de la cabeza y brillando: ¡prepárate para rodar!
      let brillo = Math.floor(reloj * 12) % 2 == 0 ? PALETA.amarillo : PALETA.naranja;
      rect(ctx, x - 4, SUELO - 130, 5, 56, PALETA.marron);
      rect(ctx, x - 16, SUELO - 140, 28, 18, brillo);
    } else if (fase == "golpe") {
      // Maza contra el suelo
      rect(ctx, x - 60, SUELO - 14, 60, 5, PALETA.marron);
      rect(ctx, x - 82, SUELO - 24, 26, 24, PALETA.gris_oscuro);
    } else if (fase == "abierto") {
      // Maza hundida en el suelo: el demonio no se puede defender
      rect(ctx, x - 50, SUELO - 14, 50, 5, PALETA.marron);
      rect(ctx, x - 70, SUELO - 18, 24, 18, PALETA.gris_oscuro);
      dibujar_texto_sombra(ctx, "AHORA!", x + 27, SUELO - 122, 2, PALETA.acento, PALETA.negro, "centro");
    } else {
      rect(ctx, x - 6, SUELO - 70, 5, 56, PALETA.marron);
      rect(ctx, x - 18, SUELO - 30, 28, 18, PALETA.gris_oscuro);
    }
  }

  function dibujar_caballero(ctx) {
    let x = 100;
    if (rodando > 0) {
      // Hecho una bola rodando
      rect(ctx, x - 6, SUELO - 12, 14, 12, PALETA.gris);
      rect(ctx, x - 2, SUELO - 8, 6, 4, PALETA.azul_oscuro);
      return;
    }
    rect(ctx, x - 5, SUELO - 24, 10, 16, PALETA.gris); // armadura
    rect(ctx, x - 4, SUELO - 32, 8, 8, PALETA.gris); // casco
    rect(ctx, x - 2, SUELO - 29, 4, 1, PALETA.negro);
    rect(ctx, x - 5, SUELO - 8, 4, 8, PALETA.gris_oscuro); // piernas
    rect(ctx, x + 1, SUELO - 8, 4, 8, PALETA.gris_oscuro);
    rect(ctx, x - 10, SUELO - 24, 5, 10, PALETA.marron); // escudo
    if (bebiendo > 0) {
      rect(ctx, x + 4, SUELO - 32, 4, 6, PALETA.naranja); // frasco de Estus en la boca
      return;
    }
    // Espada: estirada si está atacando
    if (espera_ataque > 0.15) {
      rect(ctx, x + 5, SUELO - 20, 26, 2, PALETA.blanco);
    } else {
      rect(ctx, x + 5, SUELO - 30, 2, 14, PALETA.blanco);
    }
  }

  function dibujar(ctx) {
    if (temblor > 0) {
      ctx.setTransform(1, 0, 0, 1, azar_entero(-3, 3), azar_entero(-3, 3));
    }
    // Patio del Refugio de los No Muertos: muros de piedra y puerta con rejas
    rect(ctx, -4, -4, 328, 188, PALETA.negro);
    for (let y = 18; y < SUELO; y = y + 12) {
      for (let x = (y % 24 == 0 ? 0 : 12); x < 320; x = x + 24) {
        rect(ctx, x, y, 22, 10, PALETA.azul_oscuro);
      }
    }
    rect(ctx, 130, 70, 60, 80, PALETA.negro); // puerta
    for (let x = 136; x < 190; x = x + 10) {
      rect(ctx, x, 70, 2, 80, PALETA.gris_oscuro); // rejas
    }
    rect(ctx, -4, SUELO, 328, 34, PALETA.gris_oscuro);
    for (let x = 0; x < 320; x = x + 20) {
      rect(ctx, x, SUELO, 1, 34, PALETA.negro);
    }
    // Hoguera a la izquierda
    let llama = Math.floor(reloj * 8) % 2;
    rect(ctx, 46, SUELO - 4, 14, 4, PALETA.gris);
    rect(ctx, 49, SUELO - 12 - llama, 8, 8 + llama, PALETA.naranja);
    rect(ctx, 51, SUELO - 9, 4, 5, PALETA.amarillo);

    dibujar_jefe(ctx);
    dibujar_caballero(ctx);

    // Barra de vida del jefe
    rect(ctx, 60, 164, 200, 6, PALETA.morado);
    rect(ctx, 60, 164, Math.round((vida_jefe / VIDA_JEFE) * 200), 6, PALETA.rojo);
    dibujar_texto(ctx, "DEMONIO DEL REFUGIO", 160, 172, 1, PALETA.blanco, "centro");

    for (let i = 0; i < textos.length; i++) {
      let t = textos[i];
      dibujar_texto_sombra(ctx, t.texto, t.x, t.y, 2, PALETA.amarillo, PALETA.negro, "centro");
    }
  }

  return {
    titulo: "DUELO",
    color: PALETA.morado,
    ayuda: ["ESPACIO: RODAR   CLIC O J: ATACAR", "E: BEBER ESTUS (CURA 1 VIDA, 2 USOS)", "CUANDO LA MAZA BRILLA, RUEDA!", "TRAS ESQUIVAR, ATACA: MAS DANO"],
    actualizar: actualizar,
    dibujar: dibujar,
    tecla: function (codigo) {
      if (codigo == "Space") rodar();
      if (codigo == "KeyJ" || codigo == "Enter") atacar();
      if (codigo == "KeyE") beber_estus();
    },
    raton: function (tipo) {
      if (tipo == "pulsar") atacar();
    },
    hud: function () {
      return {
        izquierda: "VIDAS " + vidas + "  ESTUS " + estus + "  DANO " + (VIDA_JEFE - vida_jefe),
        derecha: "TIEMPO " + Math.ceil(tiempo),
      };
    },
    terminado: function () {
      return fin;
    },
    puntuacion: function () {
      let puntos = VIDA_JEFE - vida_jefe;
      if (muerto) {
        puntos = puntos * 0.7;
      }
      return limitar(puntos, 0, 100);
    },
    resumen: function () {
      if (muerto) {
        return "HAS MUERTO";
      }
      if (vida_jefe <= 0) {
        return "VICTORIA CONSEGUIDA";
      }
      return "SE ACABO EL TIEMPO";
    },
  };
}

MINIJUEGOS["dark souls"] = {
  titulo: "Duelo contra el Demonio del Refugio",
  instrucciones: "Cuando la maza del demonio brille, pulsa Espacio para rodar y esquivarla. Justo después, ataca con clic o J: hace mucho más daño. E = beber Estus (cura 1 vida, 2 usos). 3 golpes y mueres. 40 segundos.",
  iniciar: crear_iniciar(nuevo_darksouls),
};
