// ============================================================
// SISTEMA EGIPCIO DE LOS DIOSES: INVENTO MODERNO
// La tabla de 12 dioses es una creación reciente. Lo real son los
// 36 decanos: grupos de estrellas que marcaban las horas de la noche.
// ============================================================

// rangos: [mes inicio, día inicio, mes fin, día fin]. Cada dios tiene varios trozos del año.
// parejas: índices de los dioses con los que la lista moderna lo empareja.
const DIOSES = [
  { nombre: "El Nilo", animal: "Loto y río", amuleto: "Flor de loto", centro: "Elefantina", rangos: [[1, 1, 1, 7], [6, 19, 6, 28], [9, 1, 9, 7], [11, 18, 11, 26]], parejas: [1, 9], rasgo: "El comienzo de todo. Tranquilo, apasionado cuando se desborda." },
  { nombre: "Amón-Ra", animal: "Carnero", amuleto: "Disco solar", centro: "Tebas (Karnak)", rangos: [[1, 8, 1, 21], [2, 1, 2, 11]], parejas: [0, 7], rasgo: "El rey de los dioses. Optimista, con dotes de mando." },
  { nombre: "Mut", animal: "Buitre", amuleto: "Doble corona", centro: "Tebas", rangos: [[1, 22, 1, 31], [9, 8, 9, 22]], parejas: [1, 6], rasgo: "La madre. Generosa, centrada en cuidar." },
  { nombre: "Geb", animal: "Ganso", amuleto: "Ganso de arcilla", centro: "Heliópolis", rangos: [[2, 12, 2, 29], [8, 20, 8, 31]], parejas: [7, 9], rasgo: "La Tierra. Sensible y de fiar." },
  { nombre: "Osiris", animal: "Cetro y mayal", amuleto: "Pilar djed", centro: "Abidos", rangos: [[3, 1, 3, 10], [11, 27, 12, 18]], parejas: [5, 6], rasgo: "El que renace. Fuerte, con dos caras." },
  { nombre: "Isis", animal: "Milano", amuleto: "Nudo tyet", centro: "Filé", rangos: [[3, 11, 3, 31], [10, 18, 10, 29], [12, 19, 12, 31]], parejas: [4, 6], rasgo: "La maga protectora. Directa y muy leal." },
  { nombre: "Thot", animal: "Ibis", amuleto: "Paleta de escriba", centro: "Hermópolis", rangos: [[4, 1, 4, 19], [11, 8, 11, 17]], parejas: [10, 5], rasgo: "El sabio de la escritura. Memoria y buen juicio." },
  { nombre: "Horus", animal: "Halcón", amuleto: "Ojo wedjat", centro: "Edfu", rangos: [[4, 20, 5, 7], [8, 12, 8, 19]], parejas: [10, 3], rasgo: "El cielo. Valiente, con ganas de lograr cosas." },
  { nombre: "Anubis", animal: "Chacal", amuleto: "Imiut", centro: "Cinópolis", rangos: [[5, 8, 5, 27], [6, 29, 7, 13]], parejas: [10, 5], rasgo: "El guía de los muertos. Introvertido y atento." },
  { nombre: "Seth", animal: "Animal de Seth", amuleto: "Cetro uas", centro: "Ombos", rangos: [[5, 28, 6, 18], [9, 28, 10, 2]], parejas: [3, 0], rasgo: "El caos y la tormenta. Perfeccionista y rebelde." },
  { nombre: "Bastet", animal: "Gata", amuleto: "Sistro", centro: "Bubastis", rangos: [[7, 14, 7, 28], [9, 23, 9, 27], [10, 3, 10, 17]], parejas: [11, 7], rasgo: "La gata del hogar. Intuitiva y encantadora." },
  { nombre: "Sejmet", animal: "Leona", amuleto: "Disco con ureo", centro: "Menfis", rangos: [[7, 29, 8, 11], [10, 30, 11, 7]], parejas: [10, 3], rasgo: "La leona guerrera y sanadora. Justa y de carácter." },
];

// Los 36 decanos, en la transcripción de Budge. Cada lista antigua los escribe distinto.
const DECANOS = ["Khent-kheru", "Qet", "Sasaqet", "Art", "Khau", "Remen-heru-an-Sah", "Mestcher-Sah", "Remen-kher-Sah", "A-Sah",
  "Sah", "Tepa-Kenmut", "Kenmut", "Kher-khept-Kenmut", "Ha-tchat", "Pehui-tchat", "Themat-hert", "Themat-khert", "Ustha",
  "Bekatha", "Tepa-khentet", "Khentet-hert", "Khentet-khert", "Themes-en-khentet", "Sapt-khennu", "Her-ab-uaa", "Shesmu", "Kenmu",
  "Semtet", "Tepa-semt", "Sert", "Sasa-sert", "Kher-khept-sert", "Khukhu", "Baba", "Khent-heru", "Her-ab-khentu"];

// Los cinco días que sobraban: 36 × 10 = 360. Según el mito, nacieron en ellos cinco dioses.
const DIAS_EPAGOMENOS = ["Osiris", "Horus", "Seth", "Isis", "Neftis"];
const INICIO_DECANOS = [7, 19];       // el orto de Sirio, que anunciaba la crecida del Nilo

// Alfabeto de turista: una aproximación con signos de un solo sonido
const JEROGLIFICOS = {
  A: "𓄿", B: "𓃀", C: "𓎡", D: "𓂧", E: "𓇋", F: "𓆑", G: "𓎼", H: "𓉔", I: "𓇋", J: "𓆓", K: "𓎡", L: "𓃭", M: "𓅓",
  N: "𓈖", O: "𓅱", P: "𓊪", Q: "𓈎", R: "𓂋", S: "𓋴", T: "𓏏", U: "𓅱", V: "𓆑", W: "𓅱", X: "𓎡𓋴", Y: "𓇋", Z: "𓊃",
};

const egipcio = { pareja: null, categoria: 0, nombre: "" };

function diosDe(fecha) {
  const p = partesFecha(fecha), codigo = codigoFecha(p.mes, p.dia);
  return DIOSES.findIndex(function (d) {
    return d.rangos.some(function (r) { return codigo >= codigoFecha(r[0], r[1]) && codigo <= codigoFecha(r[2], r[3]); });
  });
}

function textoRangos(d) {
  return d.rangos.map(function (r) { return r[1] + " " + NOMBRES_MES[r[0] - 1].slice(0, 3) + " – " + r[3] + " " + NOMBRES_MES[r[2] - 1].slice(0, 3); }).join(" · ");
}

function diasDeDios(d) {
  return d.rangos.reduce(function (total, r) { return total + codigoADias(r); }, 0);
}
function codigoADias(r) { return diasEntre(r[0], r[1], r[2], r[3]) + 1; }

// Decano de una fecha: tramos de 10 días desde el orto de Sirio y 5 días sobrantes
function decanoDe(fecha) {
  const p = partesFecha(fecha);
  const desde = diasEntre(INICIO_DECANOS[0], INICIO_DECANOS[1], p.mes, p.dia);
  if (desde >= 360) return { epagomeno: true, indice: desde - 360, nombre: "Día de " + DIAS_EPAGOMENOS[desde - 360] };
  const i = Math.floor(desde / 10);
  return { epagomeno: false, indice: i, nombre: DECANOS[i] };
}

function relacionDioses(a, b) {
  if (a === b) return { estrellas: 3, titulo: "El mismo dios", texto: "Comparten templo y también manías." };
  if (DIOSES[a].parejas.includes(b) || DIOSES[b].parejas.includes(a)) return { estrellas: 5, titulo: "Pareja de la lista", texto: "Las listas modernas los ponen juntos." };
  const opuestos = (a + 6) % 12 === b;
  return opuestos
    ? { estrellas: 2, titulo: "Lejos en la tabla", texto: "Ninguna lista los une. Los mitos tampoco ayudan." }
    : { estrellas: 3, titulo: "Sin relación", texto: "La lista no dice nada sobre estos dos." };
}

function fichaDios(i) {
  const d = DIOSES[i];
  return { titulo: d.nombre, pareja: i, html: `
    <p class="nota-ejemplo">${textoRangos(d)}</p>
    <p>${d.rasgo}</p>
    <dl class="datos">
      <div><dt>Forma</dt><dd>${d.animal}</dd></div>
      <div><dt>Centro de culto</dt><dd>${d.centro}</dd></div>
    </dl>` };
}

Object.assign(GLOSARIO, {
  decano: "Grupo de estrellas que salía por el horizonte durante unos diez días. Servía de reloj nocturno.",
  epagomenos: "Los cinco días añadidos a los doce meses de 30 días para llegar a 365.",
  cartucho: "El óvalo que rodeaba el nombre del faraón. Representa una cuerda anudada que protege lo que encierra.",
});

const AVISO_EGIPCIO = `<p class="aviso-viejo"><strong>Invento moderno.</strong> Ningún texto egipcio reparte a la gente en doce dioses. Sí eran reales los ${termino("decano", "decanos")}.</p>`;

LAMINAS.egipcio = {
  resultado: function (fecha) {
    const d = DIOSES[diosDe(fecha)];
    return { titulo: d.nombre, linea: d.animal + " · decano " + decanoDe(fecha).nombre };
  },

  secciones: {
    signo: {
      pintar: function (ctx) {
        const d = DIOSES[diosDe(ctx.fecha)], x = decanoDe(ctx.fecha);
        return `
          ${AVISO_EGIPCIO}
          <p>${d.rasgo}</p>
          ${fichaDatos([
            ["Dios", d.nombre],
            ["Forma", d.animal],
            ["Tus fechas", textoRangos(d)],
            ["Tu decano", x.nombre],
          ])}`;
      },
    },

    pronostico: {
      pintar: function (ctx) {
        const hoy = decanoDe(fechaHoy()), mio = decanoDe(ctx.fecha);
        const semana = proximosDias().map(function (f) { return { fecha: f, arriba: decanoDe(f).nombre, abajo: DIOSES[diosDe(f)].nombre }; });
        return `
          <h2 class="titulo-seccion">Los decanos de esta semana</h2>
          <p class="luna-destacada">Hoy manda <strong>${hoy.nombre}</strong>. El tuyo es <strong>${mio.nombre}</strong>.</p>
          ${tiraDias(semana)}
          <p class="nota-ejemplo">Reparto aproximado: 10 días por decano desde el orto de Sirio. Las listas antiguas cambian según la época y no se conoce a qué estrella corresponde cada nombre.</p>`;
      },
    },

    ranking: seccionRanking({
      estado: egipcio,
      categorias: ["Decanos de ahora", "Dioses por días"],
      nombre: "8.2rem",
      anchoNota: "4rem",
      mantenerOrden: false,
      filas: function (ctx, categoria) {
        if (categoria === 1) {
          return DIOSES.map(function (d, i) { const n = diasDeDios(d); return { id: "d" + i, nombre: d.nombre, valor: n / 45 * 10, texto: n + " d" }; });
        }
        // Los 12 decanos que vienen, empezando por el actual
        const hoy = decanoDe(fechaHoy());
        const base = hoy.epagomeno ? 0 : hoy.indice;
        return [...Array(12).keys()].map(function (n) {
          return { id: "n" + (base + n) % 36, nombre: DECANOS[(base + n) % 36], valor: 10 - n * 0.75, texto: n === 0 ? "ahora" : "+" + n * 10 + " d" };
        });
      },
      tuyo: function (ctx, categoria) {
        return categoria === 1 ? "d" + diosDe(ctx.fecha) : "n" + decanoDe(ctx.fecha).indice;
      },
      nota: function (ctx, categoria) {
        return categoria === 1 ? "Días del año que la tabla moderna da a cada dios (contando el 29 de febrero)." : "Los decanos que vienen, cada uno unos diez días después del anterior.";
      },
      ficha: function (id) {
        if (id[0] === "d") return fichaDios(Number(id.slice(1)));
        const i = Number(id.slice(1));
        return { titulo: DECANOS[i], html: `<p>Es el decano número ${i + 1} de 36, en la lista que recoge Budge.</p><p class="nota-ejemplo">Sah es Orión. De la mayoría de los otros no se sabe qué estrellas eran.</p>` };
      },
    }),

    compatibilidad: seccionAfinidad({
      estado: egipcio,
      items: DIOSES,
      yo: diosDe,
      deFecha: diosDe,
      calcular: relacionDioses,
      intro: "Escribe otra fecha o elige un dios. Las parejas vienen de webs modernas.",
      nota: "Las webs modernas no se ponen de acuerdo en quién combina con quién. Esta es una lista entre varias.",
    }),

    amuletos: {
      pintar: function (ctx) {
        const d = DIOSES[diosDe(ctx.fecha)];
        return tablaAmuletos([
          ["Amuleto", d.amuleto],
          ["Forma", d.animal],
          ["Centro de culto", d.centro],
          ["Días del año", diasDeDios(d)],
          ["Tramos", d.rangos.length],
          [termino("decano", "Tu decano"), decanoDe(ctx.fecha).nombre],
        ], "Los amuletos y los centros de culto son reales. Lo moderno es asignarlos según tu fecha.");
      },
    },

    curiosidades: {
      pintar: function () {
        return tarjetasSaberMas([
          { titulo: "Relojes de estrellas", texto: "Hace unos 4000 años se pintaban tablas de decanos en las tapas de los ataúdes. Marcaban las horas de la noche." },
          { titulo: "Calendario de El Cairo", texto: "Un papiro real marca cada día del año como bueno o malo, y es de hace más de 3000 años. No habla de tu cumpleaños." },
          { titulo: "Sirio y el Nilo", texto: "Cuando la estrella Sirio volvía a verse al amanecer, se acercaba la crecida. Era el año nuevo." },
          { titulo: "Los cinco días", texto: "A los 360 días se añadían 5. El mito dice que en ellos nacieron Osiris, Horus, Seth, Isis y Neftis." },
          { titulo: "Dendera", texto: "Su famoso zodiaco tallado es de la época griega y romana. Los 12 signos llegaron a Egipto desde Babilonia." },
          { titulo: "No era un alfabeto", texto: "Los jeroglíficos mezclan sonidos e ideas. Escribir un nombre letra a letra es un juego moderno." },
        ]);
      },
    },

    extra: {
      pintar: function () {
        return `
          <h2 class="titulo-seccion">Tu nombre en un ${termino("cartucho", "cartucho")}</h2>
          <label class="parte parte-nombre"><span>Tu nombre</span><input id="nombre-cartucho" maxlength="16" autocomplete="off" placeholder="Escribe un nombre"></label>
          <div class="cartucho-sitio" aria-live="polite"></div>
          <p class="nota-ejemplo">El nombre no se guarda. Es una aproximación: los egipcios apenas escribían las vocales.</p>`;
      },
      montar: function (zona) {
        const entrada = zona.querySelector("#nombre-cartucho");
        const sitio = zona.querySelector(".cartucho-sitio");
        function pintar() {
          egipcio.nombre = entrada.value;
          const limpio = entrada.value.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase();
          const signos = limpio.split("").map(function (c) { return JEROGLIFICOS[c] || ""; }).join("");
          sitio.innerHTML = signos
            ? `<div class="cartucho" role="img" aria-label="${escaparHTML(entrada.value)} en jeroglíficos">${signos}</div>`
            : `<p class="nota-ejemplo">Aquí aparecerá tu cartucho.</p>`;
        }
        entrada.value = egipcio.nombre;
        pintar();
        entrada.addEventListener("input", pintar);
      },
    },
  },
};
