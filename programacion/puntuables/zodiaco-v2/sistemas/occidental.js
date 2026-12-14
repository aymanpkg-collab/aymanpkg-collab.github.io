// ============================================================
// SISTEMA OCCIDENTAL (tropical): LA LÁMINA
// Las 7 secciones. Cada una tiene pintar(ctx) -> HTML y, si hace falta,
// montar(zona, ctx) para enchufar sus botones y pedir datos a internet.
//   ctx = { fecha, abrirHoja, cerrarHoja, irA }
// Usa: occidental-datos.js, occidental-pronostico.js, comun/internet.js y comun/cielo.js.
// Regla de seguridad: todo texto que llega de internet pasa por escaparHTML().
// ============================================================

const CATEGORIAS = ["Amor", "Dinero", "Salud", "Trabajo"];
const TEMAS_RANKING = ["amor", "dinero", "salud", "trabajo"];

// Lo que recuerda la lámina mientras usas la app
const occidental = { periodo: 0, original: false, categoria: 0, pareja: null, ranking: null };

// Un mensaje de "cargando" que solo aparece si la espera dura más de 150 ms
// (si el dato ya estaba guardado, no se ve ningún parpadeo)
function cargandoSiTarda(caja, texto) {
  const reloj = setTimeout(function () { caja.innerHTML = `<p class="cargando">${texto}</p>`; }, 150);
  return function () { clearTimeout(reloj); };
}

LAMINAS.occidental = {
  resultado: function (fecha) {
    const r = calcularSigno(fecha);
    return { titulo: r.signo.nombre, linea: r.signo.simbolo + " · " + r.signo.elemento + " · " + r.signo.planeta };
  },

  secciones: {
    // ---------------------------------------------------------- 1. TU SIGNO
    signo: {
      pintar: function (ctx) {
        const r = calcularSigno(ctx.fecha);
        return `
          <p>${r.signo.rasgo}</p>
          <dl class="datos datos--dos">
            <div><dt>Símbolo</dt><dd>${r.signo.simbolo}</dd></div>
            <div><dt>Fechas</dt><dd>${rangoTexto(r.signo)}</dd></div>
            <div><dt>Elemento</dt><dd>${r.signo.elemento}</dd></div>
            <div><dt>${termino("modalidad", "Modalidad")}</dt><dd>${r.signo.modalidad}</dd></div>
            <div><dt>Planeta</dt><dd>${r.signo.planeta}</dd></div>
            <div><dt>${termino("polaridad", "Polaridad")}</dt><dd>${r.polaridad}</dd></div>
            <div><dt>Opuesto</dt><dd>${r.opuesto.nombre}</dd></div>
            <div><dt>${termino("cuspide", "Cúspide")}</dt><dd>${r.cuspide ? "Sí: mira «Extra» para saber dónde estaba el Sol" : "No"}</dd></div>
          </dl>`;
      },
    },

    // ---------------------------------------------------------- 2. PRONÓSTICO
    pronostico: {
      pintar: function () {
        const luna = faseLunar(Date.now());
        return `
          <div class="fila-botones">
            ${segmentado("periodo", ["Hoy", "Semana", "Mes"], occidental.periodo)}
            <button class="boton-texto" type="button" data-accion="original" hidden>${occidental.original ? "Ver en español" : "Ver el original en inglés"}</button>
          </div>
          <div class="cuerpo-pronostico" aria-live="polite"></div>
          <div class="chips">
            <span class="chip">${luna.nombre} · ${luna.luz} % iluminada</span>
            <span class="chips-retro"><span class="chip cargando">Consultando los planetas…</span></span>
          </div>`;
      },
      montar: function (zona, ctx) {
        const yo = calcularSigno(ctx.fecha).indice;
        const cuerpo = zona.querySelector(".cuerpo-pronostico");
        const botonOriginal = zona.querySelector('[data-accion="original"]');
        let turno = 0;               // si cambias de pestaña mientras carga, solo vale la última

        async function cargar(forzar) {
          const mio = ++turno;
          const periodo = PERIODOS[occidental.periodo];
          const quitarCarga = cargandoSiTarda(cuerpo, "Consultando el pronóstico " + NOMBRE_PERIODO[periodo] + "…");
          let p = null, error = null, es = null, sinTraduccion = "";
          try { p = await pedirPronostico(yo, periodo, forzar); } catch (e) { error = e; }
          if (p) {
            try { es = await traducir(p.texto); } catch (e) { sinTraduccion = e.message; }
          }
          quitarCarga();
          if (mio !== turno || !document.contains(cuerpo)) return;
          fundir(cuerpo, function () { if (p) pintarTexto(p, es, sinTraduccion); else pintarFallo(periodo, error); });
        }

        function pintarTexto(p, es, sinTraduccion) {
          const datos = ["Pronóstico " + etiquetaBonita(p.etiqueta)];
          if (es) datos.push("traducción guardada en este equipo");
          else datos.push("en inglés, porque " + sinTraduccion);
          const aviso = p.fresco ? "" :
            `<p class="aviso-viejo">No se ha podido actualizar (${escaparHTML(p.error)}). Es el último que se guardó.
             <button class="boton-texto" type="button" data-accion="reintentar">Reintentar</button></p>`;
          // Las dos versiones van en la misma celda (.pila): cambiar de idioma no mueve nada
          cuerpo.innerHTML = `
            <div class="pila">
              ${es ? `<p class="texto-pronostico" lang="es" aria-hidden="${occidental.original}">${escaparHTML(es)}</p>` : ""}
              <p class="texto-pronostico" lang="en" aria-hidden="${es ? !occidental.original : false}">${escaparHTML(p.texto)}</p>
            </div>
            <p class="meta-pronostico">${datos.join(" · ")}</p>${aviso}`;
          botonOriginal.hidden = !es;
        }

        function pintarFallo(periodo, error) {
          cuerpo.innerHTML = `
            <div class="fallo">
              <p><strong>No ha llegado el pronóstico ${NOMBRE_PERIODO[periodo]}:</strong> ${escaparHTML(error.message)}.</p>
              ${periodo === "semana" ? "<p>El semanal de este servicio suele fallar; el de hoy y el del mes sí funcionan.</p>" : ""}
              <button class="boton boton--secundario boton--chico" type="button" data-accion="reintentar">Reintentar</button>
            </div>`;
          botonOriginal.hidden = true;
        }

        // Planetas retrógrados de hoy (cielo real)
        const retro = zona.querySelector(".chips-retro");
        retrogradosDeHoy().then(function (lista) {
          if (!document.contains(retro)) return;
          // ["Mercurio", "Venus", "Saturno"] -> "Mercurio, Venus y Saturno"
          const enFrase = lista.length > 1 ? lista.slice(0, -1).join(", ") + " y " + lista[lista.length - 1] : lista[0];
          retro.innerHTML = lista.length
            ? `<span class="chip chip--alerta">${termino("retrogrado", lista.length > 1 ? "Retrógrados" : "Retrógrado")} hoy: ${enFrase}</span>`
            : `<span class="chip">Ningún planeta retrógrado hoy</span>`;
          prepararTerminos(retro);
        }).catch(function () {
          if (document.contains(retro)) retro.innerHTML = `<span class="chip">Planetas: sin conexión</span>`;
        });

        cargar(false);

        zona.addEventListener("click", function (evento) {
          const b = evento.target.closest("button");
          if (!b) return;
          if (b.dataset.periodo !== undefined) {
            occidental.periodo = Number(b.dataset.periodo);
            moverSegmentado(b.parentElement, occidental.periodo);
            cargar(false);
          } else if (b.dataset.accion === "original") {
            occidental.original = !occidental.original;
            b.textContent = occidental.original ? "Ver en español" : "Ver el original en inglés";
            cuerpo.querySelectorAll(".pila > p").forEach(function (p) {
              p.setAttribute("aria-hidden", (p.lang === "es") === occidental.original);
            });
          } else if (b.dataset.accion === "reintentar") {
            cargar(true);
          }
        });
      },
    },

    // ---------------------------------------------------------- 3. RANKING
    ranking: {
      pintar: function () {
        return `
          ${segmentado("categoria", CATEGORIAS, occidental.categoria)}
          <ol class="ranking ranking--app"></ol>
          <p class="nota-ejemplo nota-ranking"><span class="cargando">Consultando los pronósticos de hoy de los 12 signos…</span></p>`;
      },
      montar: function (zona, ctx) {
        const lista = zona.querySelector(".ranking--app");
        const nota = zona.querySelector(".nota-ranking");
        const yo = calcularSigno(ctx.fecha).indice;

        // FLIP: medir dónde estaba cada fila (First), reordenar (Last),
        // calcular cuánto se movió (Invert) y animarla hasta su sitio (Play)
        function pintarFilas(primeraVez) {
          const tema = TEMAS_RANKING[occidental.categoria];
          const valor = function (f) { return f.notas ? f.notas[tema] : -1; };   // sin datos, al final
          const filas = occidental.ranking.filas.slice().sort(function (a, b) { return valor(b) - valor(a); });
          const antes = new Map();
          lista.querySelectorAll("li").forEach(function (li) { antes.set(li.dataset.indice, li.getBoundingClientRect()); });

          filas.forEach(function (fila) {
            let li = lista.querySelector(`li[data-indice="${fila.indice}"]`);
            if (!li) {
              li = document.createElement("li");
              li.dataset.indice = fila.indice;
              if (fila.indice === yo) li.className = "tuyo";
              li.innerHTML = `<button type="button" class="fila" data-signo="${fila.indice}">
                <span class="fila-nombre">${fila.nombre}</span><span class="carril"><span class="barra" style="--valor:0"></span></span><span class="nota"></span></button>`;
            }
            const n = valor(fila);
            li.querySelector(".nota").textContent = n < 0 ? "—" : n.toFixed(1).replace(".", ",");
            li.dataset.valor = Math.max(0, n) / 10;
            lista.appendChild(li);                    // appendChild mueve la fila al final: así quedan en orden
          });

          lista.querySelectorAll("li").forEach(function (li) {
            const barra = li.querySelector(".barra");
            // un instante después, para que la barra crezca con la transición CSS
            setTimeout(function () { barra.style.setProperty("--valor", li.dataset.valor); }, 30);
            if (primeraVez || sinMovimiento.matches) return;
            const viejo = antes.get(li.dataset.indice);
            const nuevo = li.getBoundingClientRect();
            const dx = viejo.left - nuevo.left, dy = viejo.top - nuevo.top;   // puede cambiar de columna
            if (dx || dy) li.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 380, easing: CURVA_SALIDA });
          });
        }

        function explicar(datos) {
          const dias = datos.dias === 1 ? "el pronóstico de hoy" : `los pronósticos de ${datos.dias} días de esta semana`;
          const faltan = datos.fallidos ? ` Hoy faltan ${datos.fallidos} signos: el servicio no respondió.` : "";
          nota.innerHTML = `Calculado por la app con ${dias}. ${termino("calculo", "¿Cómo?")} Pulsa un signo para ver su ficha.${faltan}`;
          prepararTerminos(nota);
        }

        async function cargar() {
          try {
            const datos = await calcularRanking();
            if (!document.contains(lista)) return;
            occidental.ranking = datos;
            explicar(datos);
            pintarFilas(true);
          } catch (error) {
            if (!document.contains(lista)) return;
            nota.innerHTML = `<span class="fallo-linea">No se ha podido calcular: ${escaparHTML(error.message)}.</span>
              <button class="boton-texto" type="button" data-accion="reintentar">Reintentar</button>`;
          }
        }
        cargar();

        zona.addEventListener("click", function (evento) {
          const b = evento.target.closest("button");
          if (!b) return;
          if (b.dataset.categoria !== undefined) {
            occidental.categoria = Number(b.dataset.categoria);
            moverSegmentado(b.parentElement, occidental.categoria);
            if (occidental.ranking && lista.children.length) pintarFilas(false);
          } else if (b.dataset.signo !== undefined) {
            abrirFichaSigno(Number(b.dataset.signo), b, ctx);
          } else if (b.dataset.accion === "reintentar") {
            nota.innerHTML = `<span class="cargando">Consultando…</span>`;
            cargar();
          }
        });
      },
    },

    // ---------------------------------------------------------- 4. AFINIDAD
    compatibilidad: {
      pintar: function (ctx) {
        const yo = calcularSigno(ctx.fecha).indice;
        const botones = SIGNOS.map(function (s, i) {
          const c = compatibilidad(yo, i);
          return `<li><button type="button" data-pareja="${i}" aria-pressed="${occidental.pareja === i}">${s.nombre}<span class="estrellas">${c.estrellas}/5</span></button></li>`;
        }).join("");
        return `
          <div class="compat-elegir">
            <div class="hueco-fecha"></div>
            <span class="nota-ejemplo">o elige un signo:</span>
          </div>
          <ul class="mini-signos">${botones}</ul>
          <div class="resultado-compat" aria-live="polite"></div>`;
      },
      montar: function (zona, ctx) {
        const caja = zona.querySelector(".resultado-compat");
        const yo = calcularSigno(ctx.fecha);

        function pintarResultado() {
          if (occidental.pareja === null) {
            caja.innerHTML = `<p>Escribe otra fecha o elige un signo para ver cómo os lleváis. La regla clásica mira la distancia entre los dos signos en la rueda.</p>`;
            return;
          }
          const c = compatibilidad(yo.indice, occidental.pareja);
          const medidor = [1, 2, 3, 4, 5].map(function (n) { return `<span class="${n <= c.estrellas ? "lleno" : ""}"></span>`; }).join("");
          caja.innerHTML = `
            <h3>${yo.signo.nombre} y ${SIGNOS[occidental.pareja].nombre}: ${c.titulo}</h3>
            <div class="medidor" role="img" aria-label="${c.estrellas} de 5">${medidor}</div>
            <p>${c.texto}</p>`;
        }
        function elegirPareja(indice) {
          occidental.pareja = indice;
          zona.querySelectorAll("[data-pareja]").forEach(function (x) { x.setAttribute("aria-pressed", Number(x.dataset.pareja) === indice); });
          fundir(caja, pintarResultado);
        }
        pintarResultado();

        // La otra fecha también va en formato español
        const otra = crearCampoFecha(zona.querySelector(".hueco-fecha"), {
          id: "fecha-pareja", etiqueta: "Otra fecha", compacto: true,
          alCambiar: function () { const texto = otra.leer(); if (texto) elegirPareja(calcularSigno(texto).indice); },
        });

        zona.addEventListener("click", function (evento) {
          const b = evento.target.closest("[data-pareja]");
          if (b) elegirPareja(Number(b.dataset.pareja));
        });
      },
    },

    // ---------------------------------------------------------- 5. AMULETOS
    amuletos: {
      pintar: function (ctx) {
        const i = calcularSigno(ctx.fecha).indice;
        return `
          <dl class="amuletos">
            <div><dt>Piedra</dt><dd>${AMULETOS.piedra[i]}</dd></div>
            <div><dt>Color</dt><dd>${AMULETOS.color[i]}</dd></div>
            <div><dt>Número</dt><dd>${AMULETOS.numero[i]}</dd></div>
            <div><dt>Día</dt><dd>${AMULETOS.dia[i]}</dd></div>
            <div><dt>Metal</dt><dd>${AMULETOS.metal[i]}</dd></div>
            <div><dt>Flor</dt><dd>${AMULETOS.flor[i]}</dd></div>
            <div><dt>Parte del cuerpo</dt><dd>${AMULETOS.cuerpo[i]}</dd></div>
            <div><dt>Carta del tarot</dt><dd>${AMULETOS.tarot[i]}</dd></div>
          </dl>
          <p class="nota-ejemplo">Correspondencias populares: cambian según el libro que se consulte.</p>`;
      },
    },

    // ---------------------------------------------------------- 6. SABER MÁS
    curiosidades: {
      pintar: function (ctx) {
        const r = calcularSigno(ctx.fecha);
        const famosos = `<article><h3>Famosos de ${r.signo.nombre}</h3><ul class="famosos">${FAMOSOS[r.indice].map(function (f) { return `<li>${f}</li>`; }).join("")}</ul></article>`;
        const tarjetas = CURIOSIDADES.map(function (c) { return `<article><h3>${c.titulo}</h3><p>${c.texto}</p></article>`; }).join("");
        // Dos cajas: la de fuera da la medida y la de dentro se adapta a ella (mira app.css)
        return `<div class="saber-mas"><div class="saber-mas-rejilla">${famosos}${tarjetas}</div></div>`;
      },
    },

    // ---------------------------------------------------------- 7. EXTRA: TU CIELO AL NACER
    extra: {
      pintar: function () {
        const zonas = ZONAS.map(function (z) { return `<option value="${z.id}">${z.nombre}</option>`; }).join("");
        return `
          <div class="extra-cabeza">
            <h2 class="titulo-seccion">Tu cielo al nacer</h2>
            <p class="nota-ejemplo">Tu ${termino("lunar", "signo lunar")} y dónde estaban los planetas. El ${termino("ascendente", "ascendente")} no lo calcula este servicio.</p>
          </div>
          <form class="form-cielo" novalidate>
            <fieldset class="campo-fecha campo-hora">
              <legend>Hora de nacimiento</legend>
              <div class="campo-hora-partes">
                <label class="parte"><span>Hora</span><input id="hora-nac" inputmode="numeric" maxlength="2" placeholder="hh" autocomplete="off"></label>
                <label class="parte"><span>Minutos</span><input id="minutos-nac" inputmode="numeric" maxlength="2" placeholder="mm" autocomplete="off"></label>
              </div>
            </fieldset>
            <label class="parte parte-zona"><span>Lugar (zona horaria)</span><select id="zona-nac">${zonas}</select></label>
            <label class="casilla"><input type="checkbox" id="sin-hora"> No sé la hora</label>
            <button class="boton" type="submit">Calcular</button>
            <p class="error-fecha" aria-live="polite"></p>
          </form>
          <div class="resultado-cielo" aria-live="polite"></div>`;
      },
      montar: function (zona, ctx) {
        const hora = zona.querySelector("#hora-nac");
        const minutos = zona.querySelector("#minutos-nac");
        const lugar = zona.querySelector("#zona-nac");
        const sinHora = zona.querySelector("#sin-hora");
        const error = zona.querySelector(".error-fecha");
        const caja = zona.querySelector(".resultado-cielo");

        // Lo último que pusiste (se guarda solo en tu navegador)
        const guardado = leerGuardado("nacimiento-hora") || { hora: "", minutos: "", zona: "Europe/Madrid", sinHora: false };
        hora.value = guardado.hora; minutos.value = guardado.minutos; lugar.value = guardado.zona; sinHora.checked = guardado.sinHora;
        function bloquearHora() { hora.disabled = minutos.disabled = sinHora.checked; }
        bloquearHora();
        sinHora.addEventListener("change", bloquearHora);
        [hora, minutos].forEach(function (c) { c.addEventListener("input", function () { c.value = c.value.replace(/\D/g, ""); }); });

        const anio = Number(ctx.fecha.slice(0, 4));
        if (anio > 2052) caja.innerHTML = `<p>El servicio de planetas solo llega hasta 2052.</p>`;
        else caja.innerHTML = `<p class="nota-ejemplo">Escribe la hora (en formato de 24 horas, por ejemplo 18:45) o marca «No sé la hora».</p>`;

        zona.querySelector(".form-cielo").addEventListener("submit", async function (evento) {
          evento.preventDefault();
          const h = Number(hora.value), m = Number(minutos.value || 0);
          if (!sinHora.checked && (hora.value === "" || h > 23 || m > 59)) {
            error.textContent = "La hora va de 0 a 23 y los minutos de 0 a 59.";
            return;
          }
          if (anio > 2052) { error.textContent = "El servicio solo llega hasta 2052."; return; }
          error.textContent = "";
          guardarDato("nacimiento-hora", { hora: hora.value, minutos: minutos.value, zona: lugar.value, sinHora: sinHora.checked });
          const quitarCarga = cargandoSiTarda(caja, "Consultando el cielo del " + fechaCorta(ctx.fecha) + "…");
          try {
            let cielo, otraLuna = null, instante;
            if (sinHora.checked) {
              // Sin hora: se mira al principio y al final del día. Si la Luna no cambió, no hace falta la hora.
              const inicio = instanteEnZona(ctx.fecha, 0, 0, lugar.value);
              const fin = instanteEnZona(ctx.fecha, 23, 59, lugar.value);
              const dos = await Promise.all([pedirCielo(inicio, "tropical"), pedirCielo(fin, "tropical")]);
              cielo = dos[0];
              instante = inicio;
              if (dos[1].moon.sign !== dos[0].moon.sign) otraLuna = dos[1].moon.sign;
            } else {
              instante = instanteEnZona(ctx.fecha, h, m, lugar.value);
              cielo = await pedirCielo(instante, "tropical");
            }
            quitarCarga();
            if (document.contains(caja)) fundir(caja, function () { pintarCielo(cielo, otraLuna, instante, h, m); });
          } catch (e) {
            quitarCarga();
            if (document.contains(caja)) caja.innerHTML = `<p class="fallo-linea">No ha llegado la posición de los planetas: ${escaparHTML(e.message)}.</p>`;
          }
        });

        function pintarCielo(cielo, otraLuna, instante, h, m) {
          const luna = signoEnEspanol(cielo.moon.sign);
          const titular = otraLuna
            ? `Tu Luna estaba en <strong>${luna}</strong> o en <strong>${signoEnEspanol(otraLuna)}</strong>: cambió de signo ese día. Con la hora se sabe cuál.`
            : `Tu signo lunar: <strong>${luna}</strong>${sinHora.checked ? " (la Luna no cambió de signo en todo el día)" : ""}`;
          const filas = ["sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn"].map(function (clave) {
            const c = cielo[clave];
            return `<div><dt>${CUERPOS[clave]}</dt><dd>${signoEnEspanol(c.sign)} ${Math.floor(c.degrees_in_sign)}°${c.retrograde ? " · retrógrado" : ""}</dd></div>`;
          }).join("");
          // Si naciste en una cúspide, la API dice dónde estaba el Sol de verdad
          const solReal = signoEnEspanol(cielo.sun.sign);
          const cuspide = solReal !== calcularSigno(ctx.fecha).signo.nombre
            ? `<p class="aviso-viejo">Naciste en una cúspide: en ese momento el Sol estaba ya en <strong>${solReal}</strong>.</p>` : "";
          const momento = sinHora.checked ? "el " + fechaCorta(ctx.fecha) + " (sin hora)"
            : "el " + fechaCorta(ctx.fecha) + " a las " + dosCifras(h) + ":" + dosCifras(m);
          const zonaNombre = ZONAS.find(function (z) { return z.id === lugar.value; }).nombre;
          caja.innerHTML = `
            <p class="luna-destacada">${titular}</p>
            ${cuspide}
            <dl class="datos datos--dos cuerpos-nacimiento">${filas}</dl>
            <p class="nota-ejemplo">Calculado para ${momento}, hora de ${zonaNombre} (${textoDesfase(desfaseMinutos(lugar.value, instante))}). Datos: FreeHoroscopeAPI.</p>`;
        }
      },
    },
  },
};

// ------------------------------------------------------------
// La ficha de otro signo, en la hoja lateral (desde el ranking)
// ------------------------------------------------------------
async function abrirFichaSigno(indice, desde, ctx) {
  const s = SIGNOS[indice];
  const c = compatibilidad(calcularSigno(ctx.fecha).indice, indice);
  const fila = occidental.ranking && occidental.ranking.filas[indice];
  const notas = fila && fila.notas ? TEMAS_RANKING.map(function (t, i) {
    return `${CATEGORIAS[i]} ${fila.notas[t].toFixed(1).replace(".", ",")}`;
  }).join(" · ") : "sin datos";

  const cuerpo = ctx.abrirHoja(s.nombre, `
    <p class="nota-ejemplo">${rangoTexto(s)} · ${s.elemento} · ${s.planeta}</p>
    <p>${s.rasgo}</p>
    <dl class="datos">
      <div><dt>Notas</dt><dd>${notas}</dd></div>
      <div><dt>Contigo</dt><dd>${c.titulo} (${c.estrellas}/5)</dd></div>
    </dl>
    <button class="boton" type="button" data-accion="comparar">Ver la afinidad</button>
    <section class="hoja-hoy">
      <h3>Su pronóstico de hoy</h3>
      <p class="hoja-pronostico"><span class="cargando">Consultando…</span></p>
    </section>`, desde);

  cuerpo.querySelector('[data-accion="comparar"]').addEventListener("click", function () {
    occidental.pareja = indice;
    ctx.cerrarHoja();
    ctx.irA("compatibilidad");
  });

  const hueco = cuerpo.querySelector(".hoja-pronostico");
  try {
    const p = await pedirPronostico(indice, "hoy");
    let texto = p.texto;
    try { texto = await traducir(p.texto); } catch (e) { /* si no hay traducción, se queda en inglés */ }
    if (document.contains(hueco)) hueco.textContent = texto;          // textContent: nunca interpreta HTML
  } catch (e) {
    if (document.contains(hueco)) hueco.textContent = "No ha llegado: " + e.message + ".";
  }
}
