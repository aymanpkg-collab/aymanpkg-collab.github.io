// =====================================================================
//  Atlas del Sistema Solar · versión IA del mapa sensible
// =====================================================================

// ---------- Datos de cada astro (en el orden en que aparecen en la imagen) ----------
const ASTROS = [
  {
    clave: "sol", nombre: "Sol", tipo: "Estrella", lema: "La estrella que lo mueve todo", color: "#ffb347",
    rapidos: [["Diámetro", "1.392.700 km"], ["Superficie", "5.500 °C"], ["Edad", "4.600 millones de años"], ["Luz hasta la Tierra", "8 min 20 s"]],
    descripcion: `
      <p>El Sol es la estrella situada en el centro del sistema solar y la fuente de casi toda la energía que llega
      a la Tierra. Es una gigantesca bola de plasma, un gas tan caliente que sus átomos han perdido electrones,
      formada sobre todo por hidrógeno y helio.</p>
      <p>En su núcleo, la presión y la temperatura son tan altas que los átomos de hidrógeno se fusionan para formar
      helio, y ese proceso libera la energía que lo hace brillar. Su gravedad mantiene en órbita a los ocho planetas,
      a los planetas enanos y a millones de asteroides y cometas.</p>`,
    datos: `
      <p>Concentra el 99,8 % de toda la masa del sistema solar y su diámetro es 109 veces el de la Tierra. La
      temperatura pasa de unos 5.500 °C en la superficie a unos 15 millones de grados en el núcleo. Esta tabla
      muestra a qué distancia media de él gira cada planeta:</p>
      <table>
        <tr><th>Planeta</th><th>Distancia media al Sol</th></tr>
        <tr><td>Mercurio</td><td>58 millones de km</td></tr>
        <tr><td>Venus</td><td>108 millones de km</td></tr>
        <tr><td>Tierra</td><td>150 millones de km</td></tr>
        <tr><td>Marte</td><td>228 millones de km</td></tr>
        <tr><td>Júpiter</td><td>778 millones de km</td></tr>
        <tr><td>Saturno</td><td>1.434 millones de km</td></tr>
        <tr><td>Urano</td><td>2.871 millones de km</td></tr>
        <tr><td>Neptuno</td><td>4.495 millones de km</td></tr>
      </table>`,
    curiosidades: `
      <p>La luz que ves hoy salió de su superficie hace poco más de 8 minutos, pero la energía que la produjo pudo
      tardar decenas de miles de años en abrirse paso desde el núcleo hasta la superficie.</p>
      <p>El Sol no tiene una superficie sólida, así que no gira como un bloque: su ecuador da una vuelta en unos
      25 días y sus polos en unos 35.</p>`
  },
  {
    clave: "mercurio", nombre: "Mercurio", tipo: "Planeta rocoso", lema: "El más pequeño y el más rápido", color: "#c9c1b8",
    rapidos: [["Diámetro", "4.879 km"], ["Distancia al Sol", "58 millones de km"], ["Año", "88 días"], ["Lunas", "0"]],
    descripcion: `
      <p>Mercurio es el planeta más cercano al Sol y el más pequeño del sistema solar, apenas algo mayor que la Luna.
      Su superficie gris está llena de cráteres porque casi no tiene atmósfera que frene los meteoritos ni que borre
      sus huellas con el paso del tiempo.</p>`,
    datos: `
      <p>Recorre su órbita en solo 88 días, pero gira tan despacio sobre sí mismo que un día completo, de un amanecer
      al siguiente, dura unos 176 días terrestres. Sin atmósfera que retenga el calor, pasa de unos 430 °C durante el
      día a unos -180 °C por la noche.</p>`,
    curiosidades: `
      <p>A pesar de estar tan cerca del Sol, en el fondo de algunos cráteres de sus polos, donde nunca llega la luz,
      hay hielo de agua. Además, su núcleo de hierro es enorme: ocupa alrededor del 85 % de su radio.</p>`
  },
  {
    clave: "venus", nombre: "Venus", tipo: "Planeta rocoso", lema: "El gemelo infernal de la Tierra", color: "#f2c66d",
    rapidos: [["Diámetro", "12.104 km"], ["Distancia al Sol", "108 millones de km"], ["Temperatura", "465 °C"], ["Lunas", "0"]],
    descripcion: `
      <p>Venus tiene casi el mismo tamaño que la Tierra, pero es un mundo hostil. Está envuelto en una atmósfera muy
      densa de dióxido de carbono, con nubes de ácido sulfúrico que reflejan tanta luz que es el objeto más brillante
      del cielo nocturno después de la Luna.</p>`,
    datos: `
      <p>Su atmósfera provoca un efecto invernadero desbocado: la superficie está a unos 465 °C, más caliente que
      Mercurio, y la presión es unas 90 veces la de la Tierra. Tarda 225 días en dar la vuelta al Sol y 243 en girar
      sobre sí mismo, así que su día es más largo que su año.</p>`,
    curiosidades: `
      <p>Gira en sentido contrario a casi todos los planetas, de modo que allí el Sol sale por el oeste. Las sondas
      soviéticas Venera consiguieron aterrizar en su superficie, pero ninguna resistió más de unas dos horas el calor
      y la presión.</p>`
  },
  {
    clave: "tierra", nombre: "Tierra", tipo: "Planeta rocoso", lema: "Nuestro hogar", color: "#58b4ff",
    rapidos: [["Diámetro", "12.742 km"], ["Distancia al Sol", "150 millones de km"], ["Año", "365,25 días"], ["Lunas", "1"]],
    descripcion: `
      <p>La Tierra es el tercer planeta desde el Sol y el único lugar donde sabemos que existe vida. Su distancia al
      Sol permite que haya agua líquida, que cubre alrededor del 71 % de su superficie, y su atmósfera de nitrógeno y
      oxígeno nos protege de la radiación y de muchos meteoritos.</p>`,
    datos: `
      <p>Gira sobre sí misma en unas 24 horas y tarda 365,25 días en dar una vuelta al Sol. Por dentro está formada
      por capas, que de fuera hacia dentro son:</p>
      <ol>
        <li>Corteza: la capa sólida en la que vivimos, de entre 5 y 70 km de grosor.</li>
        <li>Manto: roca muy caliente que se mueve muy despacio, hasta unos 2.900 km de profundidad.</li>
        <li>Núcleo externo: hierro y níquel líquidos; su movimiento crea el campo magnético.</li>
        <li>Núcleo interno: una esfera sólida de hierro y níquel a más de 5.000 °C.</li>
      </ol>`,
    curiosidades: `
      <p>La Tierra es el planeta más denso del sistema solar y no es una esfera perfecta: está un poco achatada por
      los polos. Su campo magnético desvía el viento solar, y cuando parte de esas partículas llega cerca de los polos
      se forman las auroras.</p>`
  },
  {
    clave: "marte", nombre: "Marte", tipo: "Planeta rocoso", lema: "El planeta rojo", color: "#f07a45",
    rapidos: [["Diámetro", "6.779 km"], ["Distancia al Sol", "228 millones de km"], ["Día", "24 h 37 min"], ["Lunas", "2"]],
    descripcion: `
      <p>Marte es el cuarto planeta desde el Sol. Su color rojizo se debe al óxido de hierro que cubre su suelo. Es un
      desierto frío con una atmósfera muy fina de dióxido de carbono, casquetes polares de hielo y señales de que hace
      miles de millones de años tuvo ríos y lagos.</p>`,
    datos: `
      <p>Su día dura casi lo mismo que el nuestro, pero su año dura 687 días terrestres. La temperatura media ronda los
      -60 °C y su gravedad es algo más de un tercio de la terrestre. Lo acompañan dos lunas pequeñas e irregulares,
      Fobos y Deimos.</p>`,
    curiosidades: `
      <p>Allí está el Monte Olimpo, el volcán más alto del sistema solar, con unos 22 km de altura. Y sus atardeceres
      son azules: el polvo fino de su atmósfera hace que el cielo se vuelva azulado alrededor del Sol, al revés que
      en la Tierra.</p>
      <figure>
        <img src="img/atardecer-marte.png" width="640" height="360" alt="Atardecer azul en Marte, con Fobos en el cielo" />
        <figcaption>Recreación de un atardecer en Marte, con Fobos en el cielo.</figcaption>
      </figure>`
  },
  {
    clave: "jupiter", nombre: "Júpiter", tipo: "Gigante gaseoso", lema: "El rey de los planetas", color: "#e0a96d",
    rapidos: [["Diámetro", "139.820 km"], ["Distancia al Sol", "778 millones de km"], ["Día", "9 h 56 min"], ["Lunas", "más de 90"]],
    descripcion: `
      <p>Júpiter es el planeta más grande del sistema solar: tiene más del doble de masa que todos los demás planetas
      juntos. Es un gigante gaseoso de hidrógeno y helio sin superficie sólida, y sus franjas de colores son bandas de
      nubes arrastradas por vientos muy intensos.</p>`,
    datos: `
      <p>Es el planeta que gira más deprisa, con un día de menos de 10 horas, y tarda casi 12 años en rodear el Sol.
      De sus más de 90 lunas, las cuatro mayores las descubrió Galileo en 1610:</p>
      <ul>
        <li>Ío, el mundo con más volcanes activos del sistema solar.</li>
        <li>Europa, que esconde un océano de agua líquida bajo su corteza de hielo.</li>
        <li>Ganímedes, la luna más grande del sistema solar, mayor que Mercurio.</li>
        <li>Calisto, una de las superficies con más cráteres que se conocen.</li>
      </ul>`,
    curiosidades: `
      <p>La Gran Mancha Roja es una tormenta más grande que la Tierra que se observa desde hace siglos, aunque en las
      últimas décadas se ha ido encogiendo. Con su enorme gravedad, Júpiter atrae o desvía muchos cometas y asteroides
      que podrían acercarse a los planetas interiores.</p>`
  },
  {
    clave: "saturno", nombre: "Saturno", tipo: "Gigante gaseoso", lema: "El señor de los anillos", color: "#f3d9a0",
    rapidos: [["Diámetro", "116.460 km"], ["Distancia al Sol", "1.434 millones de km"], ["Año", "29,5 años"], ["Lunas", "más de 270"]],
    descripcion: `
      <p>Saturno es el segundo planeta más grande y el más reconocible gracias a sus anillos, formados por
      innumerables fragmentos de hielo y roca. Como Júpiter, es un gigante gaseoso de hidrógeno y helio, pero es tan
      poco denso que flotaría en el agua.</p>`,
    datos: `
      <p>Sus anillos miden cientos de miles de kilómetros de ancho y, sin embargo, en la mayoría de zonas no superan el
      kilómetro de grosor. Los principales son:</p>
      <dl>
        <dt>Anillo A</dt>
        <dd>El exterior de los anillos grandes: ancho y brillante.</dd>
        <dt>División de Cassini</dt>
        <dd>Un hueco oscuro de unos 4.800 km que separa el anillo A del B.</dd>
        <dt>Anillo B</dt>
        <dd>El más ancho, el más brillante y el que tiene más masa.</dd>
        <dt>Anillo C</dt>
        <dd>Más cercano al planeta, tenue y casi transparente.</dd>
      </dl>`,
    curiosidades: `
      <p>Es el planeta con más lunas conocidas, más de 270. La mayor, Titán, tiene una atmósfera densa y lagos de
      metano líquido, y Encélado lanza al espacio chorros de agua desde un océano escondido bajo su hielo. En su polo
      norte hay una enorme tormenta con forma de hexágono.</p>`
  },
  {
    clave: "urano", nombre: "Urano", tipo: "Gigante helado", lema: "El planeta tumbado", color: "#8fe3e8",
    rapidos: [["Diámetro", "50.724 km"], ["Distancia al Sol", "2.871 millones de km"], ["Año", "84 años"], ["Inclinación", "98°"]],
    descripcion: `
      <p>Urano es un gigante helado: además de hidrógeno y helio, contiene mucha agua, amoníaco y metano en forma de
      hielos. El metano de su atmósfera absorbe la luz roja, y por eso lo vemos de color azul verdoso. Fue el primer
      planeta descubierto con telescopio, por William Herschel en 1781.</p>`,
    datos: `
      <p>Tarda 84 años en completar su órbita alrededor del Sol y su día dura unas 17 horas. En su atmósfera se han
      medido algunas de las temperaturas más bajas de todo el sistema solar, cerca de -224 °C.</p>`,
    curiosidades: `
      <p>Su eje está inclinado unos 98°, así que avanza por su órbita rodando como una pelota tumbada. Por eso cada
      polo pasa unos 42 años seguidos de luz y otros 42 de oscuridad. Solo una nave lo ha visitado: la Voyager 2, en
      1986.</p>`
  },
  {
    clave: "neptuno", nombre: "Neptuno", tipo: "Gigante helado", lema: "El reino de los vientos", color: "#5b8dff",
    rapidos: [["Diámetro", "49.244 km"], ["Distancia al Sol", "4.495 millones de km"], ["Año", "165 años"], ["Lunas", "16"]],
    descripcion: `
      <p>Neptuno es el planeta más lejano del Sol. Como Urano, es un gigante helado, pero de un azul más intenso. Fue el
      primer planeta encontrado gracias a las matemáticas: en 1846, los cálculos de Urbain Le Verrier indicaron dónde
      debía estar y Johann Galle lo vio con su telescopio.</p>`,
    datos: `
      <p>Está tan lejos que la luz del Sol tarda más de cuatro horas en llegar. Tarda 165 años en dar una vuelta
      completa, así que desde que se descubrió solo ha completado una, en 2011. Su día dura unas 16 horas.</p>`,
    curiosidades: `
      <p>En Neptuno soplan los vientos más rápidos del sistema solar, de más de 2.000 km/h. Su luna mayor, Tritón,
      gira en sentido contrario al planeta, lo que hace pensar que fue un objeto capturado, y tiene géiseres que
      expulsan nitrógeno.</p>`
  },
  {
    clave: "webb", nombre: "Telescopio James Webb", tipo: "Telescopio espacial", lema: "Una máquina para mirar al pasado", color: "#ffcf6b",
    rapidos: [["Lanzamiento", "25/12/2021"], ["Espejo", "6,5 m"], ["Distancia a la Tierra", "1,5 millones de km"], ["Temperatura", "-233 °C"]],
    descripcion: `
      <p>El telescopio espacial James Webb es el telescopio más grande enviado al espacio. Es un proyecto de la NASA, la
      Agencia Espacial Europea y la Agencia Espacial Canadiense, y observa el universo en luz infrarroja, que nuestros
      ojos no ven pero que atraviesa el polvo y llega desde las galaxias más lejanas.</p>`,
    datos: `
      <p>Su espejo principal mide 6,5 metros y está formado por 18 piezas hexagonales de berilio cubiertas por una capa
      finísima de oro. Debajo lleva un parasol de cinco capas del tamaño de una pista de tenis, que lo protege del
      calor para que trabaje a unos -233 °C. Está a 1,5 millones de km de la Tierra, en un punto llamado L2.</p>`,
    curiosidades: `
      <p>Como la luz tarda en viajar, mirar muy lejos es mirar al pasado: el Webb ha observado galaxias tal y como eran
      pocos cientos de millones de años después del Big Bang. Viajó plegado dentro de un cohete y tuvo que desplegarse
      solo en el espacio, una maniobra que duró semanas.</p>`
  }
];

const POR_CLAVE = {};
ASTROS.forEach((astro) => { POR_CLAVE[astro.clave] = astro; });

const formas = {};      // forma luminosa de cada zona (dibujada encima de la imagen)
const posiciones = {};  // dónde va la etiqueta flotante de cada zona

// ---------- Mostrar la ficha al pulsar una zona ----------
function mostrar(clave) {
  const astro = POR_CLAVE[clave];
  if (!astro) return;

  const posicion = ASTROS.indexOf(astro);
  const anterior = ASTROS[(posicion - 1 + ASTROS.length) % ASTROS.length];
  const siguiente = ASTROS[(posicion + 1) % ASTROS.length];

  const datosRapidos = astro.rapidos
    .map(([titulo, valor]) => `<div class="dato"><span>${titulo}</span><strong>${valor}</strong></div>`)
    .join("");

  const informacion = document.getElementById("informacion");
  informacion.style.setProperty("--color", astro.color);
  informacion.innerHTML = `
    <header class="ficha-cabecera">
      <span class="ficha-tipo">${astro.tipo}</span>
      <h2>${astro.nombre}</h2>
      <p class="lema">${astro.lema}</p>
      <div class="datos-rapidos">${datosRapidos}</div>
    </header>
    <section>
      <h3 id="descripcion">Descripción</h3>
      ${astro.descripcion}
    </section>
    <section>
      <h3 id="datos">Datos principales</h3>
      ${astro.datos}
    </section>
    <section>
      <h3 id="curiosidades">Curiosidades</h3>
      ${astro.curiosidades}
    </section>
    <nav class="navegacion-ficha" aria-label="Recorrer los astros">
      <button type="button" class="boton-sec" onclick="mostrar('${anterior.clave}')">← ${anterior.nombre}</button>
      <button type="button" class="boton-sec" onclick="mostrar('${siguiente.clave}')">${siguiente.nombre} →</button>
    </nav>`;

  // Volver a lanzar la animación de entrada
  informacion.classList.remove("entrando");
  void informacion.offsetWidth;
  informacion.classList.add("entrando");

  document.getElementById("indice").hidden = false;
  document.getElementById("zona").value = astro.nombre;
  document.getElementById("resultado-valoracion").innerHTML = "";

  // Marcar el astro elegido en el mapa y en los botones
  Object.entries(formas).forEach(([c, forma]) => forma.classList.toggle("elegida", c === clave));
  document.querySelectorAll(".chip").forEach((chip) => {
    chip.setAttribute("aria-pressed", chip.dataset.astro === clave ? "true" : "false");
  });

  // Si la ficha no se ve bien, desplazarse hasta ella
  const ficha = document.getElementById("ficha");
  const arriba = ficha.getBoundingClientRect().top;
  if (arriba < 0 || arriba > window.innerHeight * 0.7) {
    document.querySelector(".columna-ficha").scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

// ---------- Efecto al pasar el ratón (rollover) ----------
function resaltar(clave) {
  apagar();
  const forma = formas[clave];
  if (!forma) return;
  forma.classList.add("activa");

  const etiqueta = document.getElementById("etiqueta");
  etiqueta.textContent = POR_CLAVE[clave].nombre;
  const x = Math.min(Math.max(posiciones[clave].x, 90), 1110);   // que no se salga por los lados
  etiqueta.style.left = (x / 1200) * 100 + "%";
  etiqueta.style.top = (posiciones[clave].y / 600) * 100 + "%";
  etiqueta.hidden = false;
  // reiniciar su animación de aparición
  etiqueta.style.animation = "none";
  void etiqueta.offsetWidth;
  etiqueta.style.animation = "";
}

function apagar() {
  Object.values(formas).forEach((forma) => forma.classList.remove("activa"));
  document.getElementById("etiqueta").hidden = true;
}

// ---------- Formulario de valoración ----------
function valorar() {
  const zona = document.getElementById("zona").value;
  const cajaTexto = document.getElementById("valoracion");
  const texto = cajaTexto.value.trim();
  const resultado = document.getElementById("resultado-valoracion");
  resultado.innerHTML = "";

  if (!zona) {
    resultado.innerHTML = '<p class="aviso">Primero elige un astro en el mapa.</p>';
    return;
  }
  if (!texto) {
    resultado.innerHTML = '<p class="aviso">Escribe tu valoración antes de mostrarla.</p>';
    cajaTexto.focus();
    return;
  }

  // Se crean los elementos uno a uno con textContent: así lo que escriba el usuario
  // se muestra siempre como texto y nunca se interpreta como HTML.
  const parrafo = document.createElement("p");
  parrafo.className = "valoracion-mostrada";
  const negrita = document.createElement("b");
  negrita.textContent = zona;
  const cursiva = document.createElement("i");
  cursiva.textContent = texto;
  parrafo.append(negrita, ": ", cursiva);
  resultado.append(parrafo);
  cajaTexto.value = "";
}

// ---------- Preparación al cargar la página ----------
function crearFormas() {
  const capa = document.getElementById("formas");
  const svg = "http://www.w3.org/2000/svg";

  document.querySelectorAll("map[name='mapa-solar'] area").forEach((area) => {
    const clave = area.getAttribute("onclick").match(/mostrar\('(\w+)'\)/)[1];
    const n = area.getAttribute("coords").split(",").map(Number);
    area.dataset.original = area.getAttribute("coords");   // coordenadas a tamaño real (1200x600)
    let forma;

    if (area.shape === "circle") {
      forma = document.createElementNS(svg, "circle");
      forma.setAttribute("cx", n[0]);
      forma.setAttribute("cy", n[1]);
      forma.setAttribute("r", n[2]);
      posiciones[clave] = { x: n[0], y: Math.max(n[1] - n[2], 40) };
    } else if (area.shape === "rect") {
      forma = document.createElementNS(svg, "rect");
      forma.setAttribute("x", n[0]);
      forma.setAttribute("y", n[1]);
      forma.setAttribute("width", n[2] - n[0]);
      forma.setAttribute("height", n[3] - n[1]);
      forma.setAttribute("rx", 10);
      posiciones[clave] = { x: (n[0] + n[2]) / 2, y: n[3] + 40 };   // debajo: arriba no hay sitio
    } else {
      forma = document.createElementNS(svg, "polygon");
      forma.setAttribute("points", n.join(","));
      const xs = n.filter((_, i) => i % 2 === 0);
      const ys = n.filter((_, i) => i % 2 === 1);
      posiciones[clave] = { x: xs.reduce((a, b) => a + b) / xs.length, y: Math.min(...ys) };
    }

    forma.setAttribute("class", "forma");
    capa.append(forma);
    formas[clave] = forma;
  });
}

function crearAccesos() {
  const accesos = document.getElementById("accesos");
  ASTROS.forEach((astro) => {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "chip";
    boton.dataset.astro = astro.clave;
    boton.style.setProperty("--color", astro.color);
    boton.setAttribute("aria-pressed", "false");
    boton.textContent = astro.clave === "webb" ? "James Webb" : astro.nombre;
    boton.addEventListener("click", () => mostrar(astro.clave));
    boton.addEventListener("mouseenter", () => resaltar(astro.clave));
    boton.addEventListener("mouseleave", apagar);
    boton.addEventListener("focus", () => resaltar(astro.clave));
    boton.addEventListener("blur", apagar);
    accesos.append(boton);
  });
}

// Las coordenadas de <area> están en píxeles: si la imagen se ve más pequeña,
// hay que recalcularlas para que las zonas sigan encima de cada astro.
function escalarMapa() {
  const imagen = document.getElementById("mapa");
  const k = imagen.clientWidth / 1200;
  if (!k) return;
  document.querySelectorAll("map[name='mapa-solar'] area").forEach((area) => {
    area.coords = area.dataset.original.split(",").map((n) => Math.round(n * k)).join(",");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  crearFormas();
  crearAccesos();
  escalarMapa();
  const imagen = document.getElementById("mapa");
  imagen.addEventListener("load", escalarMapa);
  new ResizeObserver(escalarMapa).observe(imagen);
});
