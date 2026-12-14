// ============================================================
// SISTEMA CHINO: 12 animales × 5 elementos = ciclo de 60 años
// El año empieza con la segunda luna nueva tras el solsticio de
// invierno, así que cambia de fecha: mira chino-anio-nuevo.js.
// Las reglas entre animales salen de su posición en la lista.
// ============================================================

// El orden importa: la posición de cada animal es la que usan las reglas.
const ANIMALES = [
  { nombre: "Rata", hanzi: "鼠", rumbo: "Norte", horas: "23 a 1 h", numeros: "2 y 3", colores: "Azul, dorado y verde", flores: "Lirio y violeta africana", rasgo: "Lista, ahorradora y rápida para ver una oportunidad." },
  { nombre: "Buey", hanzi: "牛", rumbo: "Norte-noreste", horas: "1 a 3 h", numeros: "1 y 4", colores: "Blanco, amarillo y verde", flores: "Tulipán y flor de melocotonero", rasgo: "Paciente, trabajador y de pocas palabras." },
  { nombre: "Tigre", hanzi: "虎", rumbo: "Este-noreste", horas: "3 a 5 h", numeros: "1, 3 y 4", colores: "Azul, gris y naranja", flores: "Cineraria", rasgo: "Valiente, competitivo y a veces imprevisible." },
  { nombre: "Conejo", hanzi: "兔", rumbo: "Este", horas: "5 a 7 h", numeros: "3, 4 y 6", colores: "Rojo, rosa y púrpura", flores: "Hosta y boca de dragón", rasgo: "Amable, prudente y con buen gusto." },
  { nombre: "Dragón", hanzi: "龍", rumbo: "Este-sureste", horas: "7 a 9 h", numeros: "1, 6 y 7", colores: "Dorado, plateado y gris", flores: "Espuela de caballero", rasgo: "Seguro, enérgico y con ganas de destacar. El único animal fabuloso de los doce." },
  { nombre: "Serpiente", hanzi: "蛇", rumbo: "Sur-sureste", horas: "9 a 11 h", numeros: "2, 8 y 9", colores: "Rojo, amarillo claro y negro", flores: "Orquídea y cactus", rasgo: "Reflexiva, discreta y muy intuitiva." },
  { nombre: "Caballo", hanzi: "馬", rumbo: "Sur", horas: "11 a 13 h", numeros: "2, 3 y 7", colores: "Amarillo y verde", flores: "Cala y jazmín", rasgo: "Activo, independiente y amigo de la libertad." },
  { nombre: "Cabra", hanzi: "羊", rumbo: "Sur-suroeste", horas: "13 a 15 h", numeros: "2 y 7", colores: "Verde, rojo y púrpura", flores: "Clavel y prímula", rasgo: "Tranquila, creativa y sensible." },
  { nombre: "Mono", hanzi: "猴", rumbo: "Oeste-suroeste", horas: "15 a 17 h", numeros: "4 y 9", colores: "Blanco, azul y dorado", flores: "Crisantemo y crespón", rasgo: "Ingenioso, curioso y bromista." },
  { nombre: "Gallo", hanzi: "雞", rumbo: "Oeste", horas: "17 a 19 h", numeros: "5, 7 y 8", colores: "Dorado, marrón y amarillo", flores: "Gladiolo y cresta de gallo", rasgo: "Observador, ordenado y muy directo." },
  { nombre: "Perro", hanzi: "狗", rumbo: "Oeste-noroeste", horas: "19 a 21 h", numeros: "3, 4 y 9", colores: "Verde, rojo y púrpura", flores: "Rosa y orquídea cymbidium", rasgo: "Leal, honesto y protector." },
  { nombre: "Cerdo", hanzi: "豬", rumbo: "Norte-noroeste", horas: "21 a 23 h", numeros: "2, 5 y 8", colores: "Amarillo, gris y marrón", flores: "Lirio", rasgo: "Generoso, tranquilo y disfrutón." },
];

const TRONCOS = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
const RAMAS = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
const ELEMENTOS_CHINOS = ["Madera", "Fuego", "Tierra", "Metal", "Agua"];

const chino = { pareja: null, vista: 0 };

// Si naciste antes del año nuevo, sigues en el año chino anterior
function anioChinoDe(fecha) {
  const p = partesFecha(fecha);
  const nuevo = ANIO_NUEVO_CHINO[p.anio - 1900];
  return codigoFecha(p.mes, p.dia) >= nuevo ? p.anio : p.anio - 1;
}

// El tronco (10) y la rama (12) se combinan formando un ciclo de 60
function datosAnio(anio) {
  const tronco = restoPositivo(anio - 4, 10);
  const animal = restoPositivo(anio - 4, 12);
  return {
    anio: anio,
    indice: animal,
    animal: ANIMALES[animal],
    elemento: ELEMENTOS_CHINOS[Math.floor(tronco / 2)],
    yang: tronco % 2 === 0,
    caracteres: TRONCOS[tronco] + RAMAS[animal],
    posicion: restoPositivo(anio - 4, 60) + 1,
  };
}

// Los días también tienen su animal, en un ciclo de 60 que no se ha interrumpido
function animalDelDia(fecha) {
  const n = restoPositivo(diaJuliano(fecha) + 49, 60);
  return { indice: n % 12, animal: ANIMALES[n % 12], caracteres: TRONCOS[n % 10] + RAMAS[n % 12] };
}

// Las reglas salen de la posición de cada animal en el círculo de 12
function relacionAnimales(a, b) {
  const distancia = restoPositivo(b - a, 12);
  const suma = (a + b) % 12;
  if (a === b) return { estrellas: 3, puntos: 0, titulo: "El mismo animal", texto: "Os entendéis, y compartís los mismos puntos débiles." };
  if (distancia === 6) return { estrellas: 1, puntos: -3, titulo: "Choque", texto: "Son animales enfrentados en el círculo: la pareja más difícil según la tradición." };
  if (distancia === 4 || distancia === 8) return { estrellas: 5, puntos: 2, titulo: "Trino", texto: "Forman un triángulo en el círculo: los tres aliados naturales." };
  if (suma === 1) return { estrellas: 5, puntos: 2, titulo: "Seis armonías", texto: "Una de las seis parejas que la tradición considera complementarias." };
  if (suma === 7) return { estrellas: 2, puntos: -1, titulo: "Daño", texto: "Una de las seis parejas que se hacen daño sin querer. Pide cuidado." };
  return { estrellas: 3, puntos: 0, titulo: "Neutra", texto: "La tradición no marca nada especial entre estos dos." };
}

function indiceChino(fecha) { return datosAnio(anioChinoDe(fecha)).indice; }

Object.assign(GLOSARIO, {
  yinyang: "Las dos fuerzas opuestas y complementarias. En el ciclo, los años pares son yang y los impares, yin.",
  ganzhi: "Los «troncos y ramas»: dos listas, de 10 y de 12 caracteres, que se combinan para nombrar años y días.",
  trino: "Tres animales separados por cuatro posiciones. Forman un triángulo en el círculo de 12.",
});

LAMINAS.chino = {
  resultado: function (fecha) {
    const d = datosAnio(anioChinoDe(fecha));
    return { titulo: d.animal.nombre + " de " + d.elemento, linea: d.caracteres + " · " + (d.yang ? "Yang" : "Yin") + " · año chino " + d.anio };
  },

  secciones: {
    signo: {
      pintar: function (ctx) {
        const d = datosAnio(anioChinoDe(ctx.fecha));
        const distinto = d.anio !== partesFecha(ctx.fecha).anio;
        return `
          <p>${d.animal.rasgo}</p>
          ${fichaDatos([
            ["Animal", d.animal.nombre + " " + d.animal.hanzi],
            ["Elemento", d.elemento],
            [termino("yinyang", "Polaridad"), d.yang ? "Yang" : "Yin"],
            [termino("ganzhi", "Caracteres"), d.caracteres],
            ["Año del ciclo", d.posicion + " de 60"],
            ["Horas del animal", d.animal.horas],
          ])}
          ${distinto ? `<p class="aviso-viejo">Naciste antes del año nuevo chino: tu año chino es todavía ${d.anio}.</p>` : ""}`;
      },
    },

    pronostico: {
      pintar: function () {
        return `
          ${segmentado("vista", ["Hoy", "Semana", "Año"], chino.vista)}
          <div class="almanaque" aria-live="polite"></div>
          <p class="nota-ejemplo">Almanaque calculado por la app con las reglas tradicionales. No necesita internet.</p>`;
      },
      montar: function (zona, ctx) {
        const caja = zona.querySelector(".almanaque");
        const yo = indiceChino(ctx.fecha);

        function pintar() {
          if (chino.vista === 0) {
            const h = animalDelDia(fechaHoy());
            const r = relacionAnimales(yo, h.indice);
            caja.innerHTML = `
              <p class="luna-destacada">Hoy es día de <strong>${h.animal.nombre}</strong> (${h.caracteres}).</p>
              ${fichaDatos([
                ["Choca con", ANIMALES[(h.indice + 6) % 12].nombre],
                ["Contigo", r.titulo],
              ])}
              <p>${r.texto}</p>`;
          } else if (chino.vista === 1) {
            caja.innerHTML = tiraDias(proximosDias().map(function (f) {
              const d = animalDelDia(f), r = relacionAnimales(yo, d.indice);
              return { fecha: f, arriba: d.animal.nombre, abajo: r.titulo, clase: r.puntos > 0 ? "dia-bueno" : r.puntos < 0 ? "dia-malo" : "" };
            }));
          } else {
            const a = datosAnio(anioChinoDe(fechaHoy()));
            const r = relacionAnimales(yo, a.indice);
            caja.innerHTML = `
              <p class="luna-destacada">Estamos en el año del <strong>${a.animal.nombre} de ${a.elemento}</strong> (${a.caracteres}).</p>
              <p>Para un ${ANIMALES[yo].nombre}: <strong>${r.titulo}</strong>. ${r.texto}</p>`;
          }
        }
        pintar();
        zona.addEventListener("click", function (e) {
          const b = e.target.closest("[data-vista]");
          if (!b) return;
          chino.vista = Number(b.dataset.vista);
          moverSegmentado(b.parentElement, chino.vista);
          fundir(caja, pintar);
        });
      },
    },

    ranking: seccionRanking({
      estado: chino,
      filas: function () {
        const dias = proximosDias().map(function (f) { return animalDelDia(f).indice; });
        return ANIMALES.map(function (a, i) {
          const suma = dias.reduce(function (total, d) { return total + relacionAnimales(i, d).puntos; }, 0);
          return { id: i, nombre: a.nombre, valor: Math.max(0, Math.min(10, 5 + suma * 0.6)) };
        });
      },
      tuyo: function (ctx) { return indiceChino(ctx.fecha); },
      nota: function () { return `Calculado por la app: cada animal suma con sus ${termino("trino", "trinos")} y armonías y resta con sus choques en los próximos 7 días.`; },
      ficha: function (id, ctx) {
        const i = Number(id), a = ANIMALES[i], r = relacionAnimales(indiceChino(ctx.fecha), i);
        return { titulo: a.nombre + " " + a.hanzi, pareja: i, html: `
          <p>${a.rasgo}</p>
          <dl class="datos">
            <div><dt>Contigo</dt><dd>${r.titulo} (${r.estrellas}/5)</dd></div>
            <div><dt>Horas</dt><dd>${a.horas}</dd></div>
          </dl>` };
      },
    }),

    compatibilidad: seccionAfinidad({
      estado: chino,
      items: ANIMALES,
      yo: indiceChino,
      deFecha: indiceChino,
      calcular: relacionAnimales,
      intro: "Escribe otra fecha o elige un animal. Las reglas tradicionales miran su posición en el círculo de 12.",
    }),

    amuletos: {
      pintar: function (ctx) {
        const a = ANIMALES[indiceChino(ctx.fecha)];
        return tablaAmuletos([
          ["Números", a.numeros],
          ["Colores", a.colores],
          ["Flores", a.flores],
          ["Rumbo", a.rumbo],
          ["Horas", a.horas],
          ["Carácter", a.hanzi],
        ], "Números, colores y flores varían mucho según la fuente. El rumbo y las horas sí son fijos: salen de la rama de cada animal.");
      },
    },

    curiosidades: {
      pintar: function () {
        return tarjetasSaberMas([
          { titulo: "La gran carrera", texto: "El Emperador de Jade ordenó a los animales según su llegada a una carrera. La Rata ganó subida al Buey y saltando en el último momento." },
          { titulo: "Por qué cambia", texto: "El año chino sigue a la Luna y al Sol. Empieza con una luna nueva, siempre entre el 21 de enero y el 20 de febrero." },
          { titulo: "Ciclo de 60", texto: "Los 10 troncos y las 12 ramas tardan 60 pasos en repetir pareja. Por eso, cumplir 60 años es especial en China." },
          { titulo: "El Caballo de Fuego", texto: "En Japón, una superstición sobre este año hizo caer casi un 25 % los nacimientos de 1966. 2026 vuelve a serlo." },
          { titulo: "El Gato de Vietnam", texto: "En Vietnam, el Conejo se cambia por el Gato y el Buey por el Búfalo. Cada país adaptó el círculo." },
          { titulo: "Cuatro pilares", texto: "La astrología china completa no mira solo el año: usa cuatro columnas, de año, mes, día y hora." },
        ]);
      },
    },

    extra: {
      pintar: function (ctx) {
        const d = datosAnio(anioChinoDe(ctx.fecha));
        const nuevo = ANIO_NUEVO_CHINO[d.anio - 1900];
        const fecha = nuevo ? Math.floor(nuevo % 100) + " de " + NOMBRES_MES[Math.floor(nuevo / 100) - 1] + " de " + d.anio : null;
        const fin = ANIO_NUEVO_CHINO[d.anio + 1 - 1900];
        const vuelta = d.anio + 60;
        return `
          <div class="carta-fila">
            <div class="sello-chino" role="img" aria-label="Sello rojo con el carácter de ${d.animal.nombre}">${d.animal.hanzi}</div>
            <div class="carta-texto">
              <h2 class="titulo-seccion">Tu año nuevo chino</h2>
              <p class="luna-destacada">${fecha ? "Empezó el <strong>" + fecha + "</strong>." : "Empezó antes de 1900, el primer año de la tabla."}</p>
              <p>Tu año ${d.caracteres} duró hasta el ${fin ? Math.floor(fin % 100) + " de " + NOMBRES_MES[Math.floor(fin / 100) - 1] + " de " + (d.anio + 1) : "año siguiente"}. La misma combinación volverá en ${vuelta}: es el puesto ${d.posicion} de un ciclo de 60.</p>
              <p class="nota-ejemplo">Tabla de 1900 a 2100 calculada con las lunas nuevas en la hora de Pekín.</p>
            </div>
          </div>`;
      },
    },
  },
};
