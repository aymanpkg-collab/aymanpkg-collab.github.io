// ============================================================
// SISTEMA OCCIDENTAL (tropical): LOS DATOS
// Los 12 signos, sus cálculos (ya probados con los 366 días del año),
// amuletos, famosos y curiosidades. La lámina está en occidental.js
// y los pronósticos de internet en occidental-pronostico.js.
// ============================================================

// Cada signo es un OBJETO: un "paquete" de datos con nombre.
// inicio y fin son [mes, día]. Las fechas son aproximadas:
// según el año, el cambio de signo puede moverse un día.
const SIGNOS = [
  { clave: "aries",       nombre: "Aries",       glifo: "♈", simbolo: "el Carnero",   inicio: [3, 21],  fin: [4, 19],  elemento: "Fuego",  modalidad: "Cardinal", planeta: "Marte",
    rasgo: "Valiente, impulsivo y lleno de energía. Le gusta liderar y empezar cosas nuevas, aunque le cuesta tener paciencia." },
  { clave: "tauro",       nombre: "Tauro",       glifo: "♉", simbolo: "el Toro",      inicio: [4, 20],  fin: [5, 20],  elemento: "Tierra", modalidad: "Fija",     planeta: "Venus",
    rasgo: "Tranquilo, constante y leal. Disfruta de la comodidad y los pequeños placeres, y puede ser muy terco." },
  { clave: "geminis",     nombre: "Géminis",     glifo: "♊", simbolo: "los Gemelos",  inicio: [5, 21],  fin: [6, 20],  elemento: "Aire",   modalidad: "Mutable",  planeta: "Mercurio",
    rasgo: "Curioso, sociable e ingenioso. Le encanta aprender y conversar, aunque a veces parece indeciso." },
  { clave: "cancer",      nombre: "Cáncer",      glifo: "♋", simbolo: "el Cangrejo",  inicio: [6, 21],  fin: [7, 22],  elemento: "Agua",   modalidad: "Cardinal", planeta: "la Luna",
    rasgo: "Sensible, protector y familiar. Tiene una gran memoria emocional y se refugia en su caparazón cuando algo le duele." },
  { clave: "leo",         nombre: "Leo",         glifo: "♌", simbolo: "el León",      inicio: [7, 23],  fin: [8, 22],  elemento: "Fuego",  modalidad: "Fija",     planeta: "el Sol",
    rasgo: "Seguro, generoso y carismático. Le gusta brillar y es muy leal con los suyos, aunque puede pecar de orgulloso." },
  { clave: "virgo",       nombre: "Virgo",       glifo: "♍", simbolo: "la Virgen",    inicio: [8, 23],  fin: [9, 22],  elemento: "Tierra", modalidad: "Mutable",  planeta: "Mercurio",
    rasgo: "Analítico, trabajador y práctico. Siempre dispuesto a ayudar, aunque su perfeccionismo lo hace muy exigente." },
  { clave: "libra",       nombre: "Libra",       glifo: "♎", simbolo: "la Balanza",   inicio: [9, 23],  fin: [10, 22], elemento: "Aire",   modalidad: "Cardinal", planeta: "Venus",
    rasgo: "Diplomático, amable y con buen gusto. Busca el equilibrio y evita los conflictos, pero le cuesta decidir rápido." },
  { clave: "escorpio",    nombre: "Escorpio",    glifo: "♏", simbolo: "el Escorpión", inicio: [10, 23], fin: [11, 21], elemento: "Agua",   modalidad: "Fija",     planeta: "Plutón",
    rasgo: "Intenso, apasionado e intuitivo. Reservado con su vida personal y muy difícil de engañar." },
  { clave: "sagitario",   nombre: "Sagitario",   glifo: "♐", simbolo: "el Arquero",   inicio: [11, 22], fin: [12, 21], elemento: "Fuego",  modalidad: "Mutable",  planeta: "Júpiter",
    rasgo: "Optimista, sincero y aventurero. Le encanta viajar y conocer culturas, aunque su franqueza a veces es demasiado directa." },
  { clave: "capricornio", nombre: "Capricornio", glifo: "♑", simbolo: "la Cabra",     inicio: [12, 22], fin: [1, 19],  elemento: "Tierra", modalidad: "Cardinal", planeta: "Saturno",
    rasgo: "Responsable, paciente y ambicioso. Piensa a largo plazo y tiene un sentido del humor muy particular." },
  { clave: "acuario",     nombre: "Acuario",     glifo: "♒", simbolo: "el Aguador",   inicio: [1, 20],  fin: [2, 18],  elemento: "Aire",   modalidad: "Fija",     planeta: "Urano",
    rasgo: "Original, independiente y creativo. Tiene ideas adelantadas a su tiempo, aunque a veces parece distante." },
  { clave: "piscis",      nombre: "Piscis",      glifo: "♓", simbolo: "los Peces",    inicio: [2, 19],  fin: [3, 20],  elemento: "Agua",   modalidad: "Mutable",  planeta: "Neptuno",
    rasgo: "Soñador, compasivo y artístico. Tiene una gran sensibilidad y se despista con facilidad." },
];

// "21 mar – 19 abr"
function rangoTexto(signo) {
  const corto = (par) => par[1] + " " + NOMBRES_MES[par[0] - 1].slice(0, 3);
  return corto(signo.inicio) + " – " + corto(signo.fin);
}

// Convierte [mes, día] en un número: 21 de marzo -> 321.
// Así comparar fechas es comparar números.
function codigoFecha(mes, dia) {
  return mes * 100 + dia;
}

// Días entre dos fechas de un año sin bisiesto (2001). Si la segunda
// fecha es anterior, se cuenta como del año siguiente (caso Capricornio).
function diasEntre(mesA, diaA, mesB, diaB) {
  const a = Date.UTC(2001, mesA - 1, diaA);
  let b = Date.UTC(2001, mesB - 1, diaB);
  if (b < a) b = Date.UTC(2002, mesB - 1, diaB);
  return Math.round((b - a) / 86400000);
}

// ------------------------------------------------------------
// FUNCIÓN PRINCIPAL: recibe la fecha como texto "1990-03-25"
// (la que devuelve el campo de fecha) y devuelve toda la información.
// Si la fecha está vacía o no es válida, devuelve null.
// ------------------------------------------------------------
function calcularSigno(textoFecha) {
  if (!textoFecha) return null;

  const partes = textoFecha.split("-");      // ["1990", "03", "25"]
  const anio = Number(partes[0]);
  const mes = Number(partes[1]);
  const dia = Number(partes[2]);
  if (!anio || !mes || !dia) return null;

  const codigo = codigoFecha(mes, dia);

  for (let i = 0; i < SIGNOS.length; i++) {
    const signo = SIGNOS[i];
    const inicio = codigoFecha(signo.inicio[0], signo.inicio[1]);
    const fin = codigoFecha(signo.fin[0], signo.fin[1]);

    let dentro;
    if (inicio <= fin) {
      dentro = codigo >= inicio && codigo <= fin;
    } else {
      // Capricornio empieza en diciembre y acaba en enero:
      // vale si es "después del inicio" O "antes del fin".
      dentro = codigo >= inicio || codigo <= fin;
    }

    if (dentro) {
      // Posición aproximada del Sol en la eclíptica (0° = inicio de Aries).
      // Cada signo ocupa 30°.
      const duracion = diasEntre(signo.inicio[0], signo.inicio[1], signo.fin[0], signo.fin[1]) + 1;
      const pasados = diasEntre(signo.inicio[0], signo.inicio[1], mes, dia);
      const grado = i * 30 + (pasados / duracion) * 30;

      const activo = signo.elemento === "Fuego" || signo.elemento === "Aire";

      return {
        signo: signo,
        indice: i,
        anio: anio, mes: mes, dia: dia,
        fechaTexto: dia + " de " + NOMBRES_MES[mes - 1] + " de " + anio,
        cuspide: codigo === inicio || codigo === fin,
        opuesto: SIGNOS[(i + 6) % 12],
        polaridad: activo ? "Activa (yang)" : "Receptiva (yin)",
        grado: grado,
        gradoEnSigno: grado - i * 30,
      };
    }
  }
  return null;
}

// ------------------------------------------------------------
// COMPATIBILIDAD: depende de la distancia entre los dos signos
// en la rueda (de 0 a 6 posiciones).
// ------------------------------------------------------------
function compatibilidad(indiceA, indiceB) {
  let distancia = Math.abs(indiceA - indiceB);
  if (distancia > 6) distancia = 12 - distancia;

  const tabla = {
    0: { estrellas: 4, titulo: "Mismo signo", texto: "Os entendéis a la primera, pero también compartís los mismos defectos." },
    1: { estrellas: 3, titulo: "Vecinos", texto: "Signos seguidos en la rueda: muy distintos, aunque aprenden mucho el uno del otro." },
    2: { estrellas: 4, titulo: "Elementos afines", texto: "Fuego con aire o tierra con agua: se animan y se apoyan con facilidad." },
    3: { estrellas: 2, titulo: "Tensión", texto: "Formas de actuar que chocan. Puede funcionar, pero pide paciencia y tacto." },
    4: { estrellas: 5, titulo: "Mismo elemento", texto: "La combinación más fluida: misma energía y forma parecida de ver la vida." },
    5: { estrellas: 3, titulo: "Ajuste", texto: "No tienen nada en común a primera vista; hace falta ajustar expectativas." },
    6: { estrellas: 4, titulo: "Opuestos", texto: "Signos opuestos: se atraen y se complementan, como dos caras de la misma moneda." },
  };
  return tabla[distancia];
}



// Correspondencias populares, en el orden de SIGNOS (cambian según el libro)
const AMULETOS = {
  piedra: ["Rubí", "Esmeralda", "Ágata", "Piedra luna", "Peridoto", "Zafiro", "Ópalo", "Topacio", "Turquesa", "Granate", "Amatista", "Aguamarina"],
  color: ["Rojo", "Verde", "Amarillo", "Plata", "Oro", "Ocre", "Rosa", "Granate", "Púrpura", "Gris", "Azul eléctrico", "Verde mar"],
  numero: [9, 6, 5, 2, 1, 5, 6, 9, 3, 8, 4, 7],
  dia: ["Martes", "Viernes", "Miércoles", "Lunes", "Domingo", "Miércoles", "Viernes", "Martes", "Jueves", "Sábado", "Sábado", "Jueves"],
  metal: ["Hierro", "Cobre", "Mercurio", "Plata", "Oro", "Mercurio", "Cobre", "Hierro", "Estaño", "Plomo", "Plomo", "Estaño"],
  flor: ["Madreselva", "Amapola", "Lavanda", "Rosa blanca", "Girasol", "Margarita", "Rosa", "Crisantemo", "Clavel", "Pensamiento", "Orquídea", "Nenúfar"],
  cuerpo: ["Cabeza", "Cuello", "Brazos", "Pecho", "Corazón", "Vientre", "Riñones", "Pelvis", "Muslos", "Rodillas", "Tobillos", "Pies"],
  tarot: ["El Emperador", "El Hierofante", "Los Enamorados", "El Carro", "La Fuerza", "El Ermitaño", "La Justicia", "La Muerte", "La Templanza", "El Diablo", "La Estrella", "La Luna"],
};

// Tres famosos por signo, con su día de nacimiento (comprobado con el rango de cada signo)
const FAMOSOS = [
  ["Lady Gaga (28 mar)", "Vincent van Gogh (30 mar)", "Charles Chaplin (16 abr)"],
  ["Penélope Cruz (28 abr)", "Adele (5 may)", "Sigmund Freud (6 may)"],
  ["Marilyn Monroe (1 jun)", "Rafael Nadal (3 jun)", "Federico García Lorca (5 jun)"],
  ["Lionel Messi (24 jun)", "Frida Kahlo (6 jul)", "Nelson Mandela (18 jul)"],
  ["Barack Obama (4 ago)", "Antonio Banderas (10 ago)", "Madonna (16 ago)"],
  ["Michael Jackson (29 ago)", "Beyoncé (4 sep)", "Freddie Mercury (5 sep)"],
  ["Pedro Almodóvar (25 sep)", "Serena Williams (26 sep)", "Mahatma Gandhi (2 oct)"],
  ["Pablo Picasso (25 oct)", "Bill Gates (28 oct)", "Marie Curie (7 nov)"],
  ["Jimi Hendrix (27 nov)", "Walt Disney (5 dic)", "Taylor Swift (13 dic)"],
  ["Elvis Presley (8 ene)", "Martin Luther King (15 ene)", "Michelle Obama (17 ene)"],
  ["Mozart (27 ene)", "Shakira (2 feb)", "Cristiano Ronaldo (5 feb)"],
  ["Rihanna (20 feb)", "Gabriel García Márquez (6 mar)", "Albert Einstein (14 mar)"],
];

const CURIOSIDADES = [
  { titulo: "Nació en Babilonia", texto: "Hace unos 2500 años, los astrónomos babilonios dividieron el camino del Sol en 12 partes iguales. Los griegos les pusieron los nombres que usamos." },
  { titulo: "Signo no es constelación", texto: "Por la precesión (un lento bamboleo del eje de la Tierra), el Sol ya no está en Aries el 21 de marzo: está en Piscis." },
  { titulo: "Ofiuco, el decimotercero", texto: "El Sol también cruza Ofiuco, el Serpentario, del 29 de noviembre al 17 de diciembre. La astrología occidental no lo usa." },
  { titulo: "La NASA no cambió nada", texto: "En 2016 se dijo que la NASA había añadido un signo. Solo explicó la astronomía: la astrología no es una ciencia." },
  { titulo: "Por qué empieza en Aries", texto: "Porque el año astronómico empieza en el equinoccio de primavera, cuando el Sol cruza el ecuador celeste." },
];

Object.assign(GLOSARIO, {
  cuspide: "Los días frontera entre dos signos. La fecha exacta del cambio se mueve un día según el año.",
  retrogrado: "Visto desde la Tierra, el planeta parece ir hacia atrás unas semanas. Es un efecto óptico: en realidad no cambia de sentido.",
  polaridad: "Los signos de fuego y aire se llaman activos; los de tierra y agua, receptivos.",
  modalidad: "Cardinal (empieza una estación), fija (la mitad) o mutable (el final).",
  calculo: "La app cuenta palabras positivas (good, luck, success...) y negativas (tension, careful...) en las frases que hablan de cada tema. Es un juego con el texto, no una predicción.",
  lunar: "El signo en el que estaba la Luna al nacer. La Luna cambia de signo cada dos días y medio, por eso a veces hace falta la hora.",
  ascendente: "El signo que salía por el horizonte al nacer. Cambia cada dos horas y necesita un cálculo de casas que este servicio no hace.",
});

// Fase de la Luna (cálculo real y sencillo): un ciclo dura 29,53 días
// y se cuenta desde una luna nueva conocida (6 de enero de 2000).
function faseLunar(momento) {
  const CICLO = 29.530588;
  const edad = (((momento - Date.UTC(2000, 0, 6, 18, 14)) / 86400000) % CICLO + CICLO) % CICLO;
  const luz = Math.round((1 - Math.cos(2 * Math.PI * edad / CICLO)) / 2 * 100);
  const nombres = ["Luna nueva", "Creciente", "Cuarto creciente", "Gibosa creciente", "Luna llena", "Gibosa menguante", "Cuarto menguante", "Menguante"];
  return { nombre: nombres[Math.round(edad / CICLO * 8) % 8], luz: luz };
}
