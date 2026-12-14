// ============================================================
// KIT DE LÁMINAS: lo que comparten los 7 sistemas nuevos
//   - cuentas con fechas (día juliano, sumar días, buscar por tramos)
//   - fichaDatos, tablaAmuletos, tarjetasSaberMas: HTML repetido
//   - seccionRanking y seccionAfinidad: secciones completas (pintar + montar)
//   - formulario de la hora de nacimiento
// Idea: una sección se "fabrica" pasando sus datos a una función,
// igual que una función normal evita repetir unas líneas.
// ============================================================

// ---------- Cuentas con fechas ----------
function partesFecha(texto) {
  const p = texto.split("-").map(Number);
  return { anio: p[0], mes: p[1], dia: p[2] };
}

// El resto de JavaScript puede ser negativo (-1 % 20 da -1). Este siempre da de 0 a n-1.
function restoPositivo(a, n) { return ((a % n) + n) % n; }

// Día juliano: un contador único de días, sin meses ni años. Va bien para los calendarios
// que cuentan días seguidos, como el maya. El 1 de enero de 1970 es el día 2440588.
function diaJuliano(texto) {
  const p = partesFecha(texto);
  return Math.floor(Date.UTC(p.anio, p.mes - 1, p.dia) / 86400000) + 2440588;
}

function sumarDias(texto, dias) {
  const p = partesFecha(texto);
  return new Date(Date.UTC(p.anio, p.mes - 1, p.dia + dias)).toISOString().slice(0, 10);
}

const DIAS_SEMANA = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
function diaSemana(texto) {
  const p = partesFecha(texto);
  return DIAS_SEMANA[new Date(Date.UTC(p.anio, p.mes - 1, p.dia)).getUTCDay()];
}

// "2026-11-09" -> "lun 9"
function diaCorto(texto) { return diaSemana(texto) + " " + partesFecha(texto).dia; }

// Los próximos 7 días, empezando por hoy
function proximosDias() {
  const hoy = fechaHoy();
  return [0, 1, 2, 3, 4, 5, 6].map(function (n) { return sumarDias(hoy, n); });
}

// Busca en una lista de objetos con inicio:[mes, día] y fin:[mes, día].
// Devuelve el índice del tramo donde cae la fecha (o -1).
function buscarPorFechas(lista, texto) {
  const p = partesFecha(texto);
  const codigo = codigoFecha(p.mes, p.dia);
  return lista.findIndex(function (x) {
    const a = codigoFecha(x.inicio[0], x.inicio[1]);
    const b = codigoFecha(x.fin[0], x.fin[1]);
    return a <= b ? codigo >= a && codigo <= b : codigo >= a || codigo <= b;   // el tramo que cruza el cambio de año
  });
}

// Días que dura un tramo con inicio y fin
function duracionTramo(x) { return diasEntre(x.inicio[0], x.inicio[1], x.fin[0], x.fin[1]) + 1; }

// ---------- HTML repetido ----------
function fichaDatos(pares) {
  return `<dl class="datos datos--dos">${pares.map(function (p) { return `<div><dt>${p[0]}</dt><dd>${p[1]}</dd></div>`; }).join("")}</dl>`;
}

function tablaAmuletos(pares, nota) {
  return `<dl class="amuletos">${pares.map(function (p) { return `<div><dt>${p[0]}</dt><dd>${p[1]}</dd></div>`; }).join("")}</dl>
    <p class="nota-ejemplo">${nota}</p>`;
}

// Las tarjetas de "Saber más": [{ titulo, texto }, ...]
function tarjetasSaberMas(tarjetas) {
  const html = tarjetas.map(function (t) { return `<article><h3>${t.titulo}</h3><p>${t.texto}</p></article>`; }).join("");
  return `<div class="saber-mas"><div class="saber-mas-rejilla">${html}</div></div>`;
}

function medidorEstrellas(estrellas) {
  const piezas = [1, 2, 3, 4, 5].map(function (n) { return `<span class="${n <= estrellas ? "lleno" : ""}"></span>`; }).join("");
  return `<div class="medidor" role="img" aria-label="${estrellas} de 5">${piezas}</div>`;
}

// Una tira de días: [{ fecha, arriba, abajo, clase }]
function tiraDias(dias) {
  const hoy = fechaHoy();
  return `<ol class="tira-dias">${dias.map(function (d) {
    return `<li class="${d.fecha === hoy ? "es-hoy" : ""} ${d.clase || ""}"><span class="tira-fecha">${diaCorto(d.fecha)}</span><strong>${d.arriba}</strong><span class="tira-abajo">${d.abajo}</span></li>`;
  }).join("")}</ol>`;
}

function falloConReintento(texto) {
  return `<div class="fallo"><p>${texto}</p><button class="boton boton--secundario boton--chico" type="button" data-accion="reintentar">Reintentar</button></div>`;
}

// ---------- Sección RANKING ----------
// config = {
//   estado: objeto donde se recuerda la categoría,
//   categorias: ["Decanos", "Dioses"]            (opcional),
//   filas(ctx, categoria) -> [{ id, nombre, valor (0-10), texto }]   (o una promesa),
//   tuyo(ctx, categoria) -> el id de la fila que es tuya,
//   nota(ctx, categoria) -> HTML de la explicación,
//   ficha(id, ctx, categoria) -> { titulo, html, pareja } para la hoja lateral,
//   nombre: ancho de la columna del nombre ("9rem"),
//   anchoNota: ancho de la columna de la cifra, si sus textos son largos ("4rem"),
//   mantenerOrden: true si no hay que ordenar por valor,
// }
function seccionRanking(config) {
  return {
    pintar: function () {
      const selector = config.categorias ? segmentado("categoria", config.categorias, config.estado.categoria || 0) : "";
      return `${selector}
        <ol class="ranking ranking--app" style="--nombre:${config.nombre || "6.2rem"}; --ancho-nota:${config.anchoNota || "3rem"}"></ol>
        <p class="nota-ejemplo nota-ranking"><span class="cargando">Calculando…</span></p>`;
    },
    montar: function (zona, ctx) {
      const lista = zona.querySelector(".ranking--app");
      const nota = zona.querySelector(".nota-ranking");
      let turno = 0;

      function pintarFilas(filas, categoria, primeraVez) {
        const yo = String(config.tuyo(ctx, categoria));
        const ordenadas = config.mantenerOrden ? filas : filas.slice().sort(function (a, b) { return b.valor - a.valor; });
        const ids = new Set(ordenadas.map(function (f) { return String(f.id); }));
        const antes = new Map();
        // First: dónde estaba cada fila. Las que ya no están en esta categoría se quitan.
        lista.querySelectorAll("li").forEach(function (li) {
          if (ids.has(li.dataset.id)) antes.set(li.dataset.id, li.getBoundingClientRect());
          else li.remove();
        });
        lista.style.setProperty("--filas", Math.ceil(ordenadas.length / 2));

        ordenadas.forEach(function (fila) {
          let li = lista.querySelector(`li[data-id="${fila.id}"]`);
          if (!li) {
            li = document.createElement("li");
            li.dataset.id = fila.id;
            li.innerHTML = `<button type="button" class="fila" data-fila="${fila.id}">
              <span class="fila-nombre"></span><span class="carril"><span class="barra" style="--valor:0"></span></span><span class="nota"></span></button>`;
            li.querySelector(".fila-nombre").textContent = fila.nombre;
          }
          li.classList.toggle("tuyo", String(fila.id) === yo);
          li.querySelector(".nota").textContent = fila.texto !== undefined ? fila.texto : fila.valor.toFixed(1).replace(".", ",");
          li.dataset.valor = Math.max(0, Math.min(10, fila.valor)) / 10;
          lista.appendChild(li);                      // Last: appendChild deja las filas en orden
        });

        // Invert y Play: cada fila viaja desde su sitio antiguo
        lista.querySelectorAll("li").forEach(function (li) {
          const barra = li.querySelector(".barra");
          setTimeout(function () { barra.style.setProperty("--valor", li.dataset.valor); }, 30);
          const viejo = antes.get(li.dataset.id);
          if (primeraVez || !viejo || sinMovimiento.matches) return;
          const nuevo = li.getBoundingClientRect();
          const dx = viejo.left - nuevo.left, dy = viejo.top - nuevo.top;
          if (dx || dy) li.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 380, easing: CURVA_SALIDA });
        });
      }

      async function cargar(primeraVez) {
        const mio = ++turno;
        const categoria = config.estado.categoria || 0;
        try {
          const filas = await config.filas(ctx, categoria);
          if (mio !== turno || !document.contains(lista)) return;
          pintarFilas(filas, categoria, primeraVez);
          nota.innerHTML = config.nota(ctx, categoria);
          prepararTerminos(nota);
        } catch (error) {
          if (mio !== turno || !document.contains(lista)) return;
          nota.innerHTML = `<span class="fallo-linea">No se ha podido calcular: ${escaparHTML(error.message)}.</span>
            <button class="boton-texto" type="button" data-accion="reintentar">Reintentar</button>`;
        }
      }
      cargar(true);

      zona.addEventListener("click", function (evento) {
        const b = evento.target.closest("button");
        if (!b) return;
        if (b.dataset.categoria !== undefined) {
          config.estado.categoria = Number(b.dataset.categoria);
          moverSegmentado(b.parentElement, config.estado.categoria);
          cargar(false);
        } else if (b.dataset.fila !== undefined) {
          abrirFichaKit(config, b.dataset.fila, b, ctx);
        } else if (b.dataset.accion === "reintentar") {
          nota.innerHTML = `<span class="cargando">Consultando…</span>`;
          cargar(true);
        }
      });
    },
  };
}

// La ficha de otra fila, en la hoja lateral
function abrirFichaKit(config, id, desde, ctx) {
  const f = config.ficha(id, ctx, config.estado.categoria || 0);
  const boton = f.pareja !== undefined ? `<button class="boton" type="button" data-accion="comparar">Ver la afinidad</button>` : "";
  const cuerpo = ctx.abrirHoja(f.titulo, f.html + boton, desde);
  prepararTerminos(cuerpo);
  const comparar = cuerpo.querySelector('[data-accion="comparar"]');
  if (comparar) comparar.addEventListener("click", function () {
    config.estado.pareja = f.pareja;
    ctx.cerrarHoja();
    ctx.irA("compatibilidad");
  });
}

// ---------- Sección AFINIDAD ----------
// config = {
//   estado, items: [{ nombre }], columnas: 6,
//   yo(fecha) -> índice, deFecha(texto) -> índice,
//   calcular(a, b) -> { estrellas, titulo, texto },
//   intro: texto antes de elegir, nota: aviso final (opcional),
// }
function seccionAfinidad(config) {
  return {
    pintar: function (ctx) {
      const yo = config.yo(ctx.fecha);
      const botones = config.items.map(function (x, i) {
        const c = config.calcular(yo, i);
        return `<li><button type="button" data-pareja="${i}" aria-pressed="${config.estado.pareja === i}"><span class="mini-nombre">${x.nombre}</span><span class="estrellas">${c.estrellas}/5</span></button></li>`;
      }).join("");
      return `
        <div class="compat-elegir">
          <div class="hueco-fecha"></div>
          <span class="nota-ejemplo">o elige:</span>
        </div>
        <ul class="mini-signos" style="--columnas:${config.columnas || 6}">${botones}</ul>
        <div class="resultado-compat" aria-live="polite"></div>
        ${config.nota ? `<p class="nota-ejemplo">${config.nota}</p>` : ""}`;
    },
    montar: function (zona, ctx) {
      const caja = zona.querySelector(".resultado-compat");
      const yo = config.yo(ctx.fecha);

      function pintarResultado() {
        const otro = config.estado.pareja;
        if (otro === null || otro === undefined) { caja.innerHTML = `<p>${config.intro}</p>`; return; }
        const c = config.calcular(yo, otro);
        caja.innerHTML = `
          <h3>${config.items[yo].nombre} y ${config.items[otro].nombre}: ${c.titulo}</h3>
          ${medidorEstrellas(c.estrellas)}
          <p>${c.texto}</p>`;
      }
      function elegir(indice) {
        config.estado.pareja = indice;
        zona.querySelectorAll("[data-pareja]").forEach(function (x) { x.setAttribute("aria-pressed", Number(x.dataset.pareja) === indice); });
        fundir(caja, pintarResultado);
      }
      pintarResultado();

      const otra = crearCampoFecha(zona.querySelector(".hueco-fecha"), {
        id: "fecha-pareja", etiqueta: "Otra fecha", compacto: true,
        alCambiar: function () { const texto = otra.leer(); if (texto) elegir(config.deFecha(texto)); },
      });
      zona.addEventListener("click", function (evento) {
        const b = evento.target.closest("[data-pareja]");
        if (b) elegir(Number(b.dataset.pareja));
      });
    },
  };
}

// ---------- Formulario de la hora de nacimiento ----------
// Es el mismo dato que usa «Tu cielo al nacer» del occidental: se guarda solo en tu navegador.
function datosHoraGuardados() {
  return leerGuardado("nacimiento-hora") || { hora: "", minutos: "", zona: "Europe/Madrid", sinHora: false };
}

function formHoraHtml(textoBoton) {
  const zonas = ZONAS.map(function (z) { return `<option value="${z.id}">${z.nombre}</option>`; }).join("");
  return `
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
      <button class="boton" type="submit">${textoBoton}</button>
      <p class="error-fecha" aria-live="polite"></p>
    </form>`;
}

// alEnviar recibe { instante, exacto, nombreZona }.
function montarFormHora(zona, ctx, alEnviar) {
  const hora = zona.querySelector("#hora-nac"), minutos = zona.querySelector("#minutos-nac");
  const lugar = zona.querySelector("#zona-nac"), sinHora = zona.querySelector("#sin-hora");
  const error = zona.querySelector(".form-cielo .error-fecha");
  const g = datosHoraGuardados();
  hora.value = g.hora; minutos.value = g.minutos; lugar.value = g.zona; sinHora.checked = g.sinHora;
  function bloquear() { hora.disabled = minutos.disabled = sinHora.checked; }
  bloquear();
  sinHora.addEventListener("change", bloquear);
  [hora, minutos].forEach(function (c) { c.addEventListener("input", function () { c.value = c.value.replace(/\D/g, ""); }); });

  zona.querySelector(".form-cielo").addEventListener("submit", function (evento) {
    evento.preventDefault();
    const h = Number(hora.value), m = Number(minutos.value || 0);
    if (!sinHora.checked && (hora.value === "" || h > 23 || m > 59)) {
      error.textContent = "La hora va de 0 a 23 y los minutos de 0 a 59.";
      return;
    }
    error.textContent = "";
    guardarDato("nacimiento-hora", { hora: hora.value, minutos: minutos.value, zona: lugar.value, sinHora: sinHora.checked });
    alEnviar(instanteNacimiento(ctx.fecha));
  });
}

// El instante de nacimiento con lo que se sepa. Sin hora, se usa el mediodía.
function instanteNacimiento(fecha) {
  const g = datosHoraGuardados();
  const exacto = !g.sinHora && g.hora !== "";
  const zona = ZONAS.find(function (z) { return z.id === g.zona; }) || ZONAS[0];
  return {
    instante: instanteEnZona(fecha, exacto ? Number(g.hora) : 12, exacto ? Number(g.minutos || 0) : 0, zona.id),
    exacto: exacto,
    nombreZona: zona.nombre,
  };
}

// La posición de los planetas solo existe entre 1900 y 2052
const ULTIMO_ANIO_CIELO = 2052;
function fueraDelCielo(fecha) { return partesFecha(fecha).anio > ULTIMO_ANIO_CIELO; }

// El cielo de hoy (se guarda por día: la clave es el mediodía UTC)
function cieloDeHoy(zodiaco) { return pedirCielo(new Date(fechaHoy() + "T12:00:00Z"), zodiaco); }
