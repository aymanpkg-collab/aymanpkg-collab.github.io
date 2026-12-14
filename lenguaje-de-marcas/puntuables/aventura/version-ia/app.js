// El Cristal del Alba — versión IA
// La aventura sigue siendo un conjunto de páginas HTML unidas por enlaces <a href>.
// Este archivo solo añade capas encima:
//  1) Partida: corazones y fragmentos del cristal (sessionStorage = dura lo que la pestaña)
//  2) Finales descubiertos (localStorage = se quedan guardados en el navegador)
//  3) Barra superior, avisos animados ("toasts") y resumen en los finales
//  4) Puertas que solo se abren con los tres fragmentos
//  5) Atajos de teclado 1, 2, 3…
//  6) Acertijos con caja de texto (con o sin intentos limitados)
//  7) El engaste del cristal (elegir el orden de los fragmentos)
//  8) Mapas de imágenes que se adaptan al tamaño y resaltan la zona
//  9) Efectos: partículas de luz y transición suave entre páginas

(function () {
  // Letra capital: si el primer párrafo empieza por « ¡ ¿ o comillas, se quita
  // (::first-letter se llevaría también el signo y quedaría «¡N iebla»)
  const primerParrafo = document.querySelector(".pergamino > p");
  if (primerParrafo && /^[«¡¿"“—(]/.test(primerParrafo.textContent.trim())) primerParrafo.classList.add("sin-capital");

  const CLAVE_FINALES = "cristal-del-alba-finales";
  const CLAVE_PARTIDA = "cristal-del-alba-partida";
  const VIDA_MAX = 3;
  const FINAL_NIEBLA = "final-niebla.html"; // adonde vas si te quedas sin corazones

  // Los tres fragmentos: el id es el que se usa en data-fragmento="…"
  const FRAGMENTOS = {
    escama: { nombre: "Escama de Vyrnax", icono: '<svg viewBox="0 0 24 24"><path d="M12 2 C17 7 19 12 12 22 C5 12 7 7 12 2 Z"/></svg>' },
    espada: { nombre: "Hoja de la Dama", icono: '<svg viewBox="0 0 24 24"><path d="M12 1 L14.5 5 V16 H9.5 V5 Z M6 16 H18 V18 H6 Z M11 18 H13 V23 H11 Z"/></svg>' },
    pluma: { nombre: "Pluma de Aldor", icono: '<svg viewBox="0 0 24 24"><path d="M20 2 C10 3 5 10 5 18 L3 22 L5 21 C13 20 19 13 20 2 Z"/></svg>' },
  };
  const IDS = Object.keys(FRAGMENTOS);
  const CORAZON = '<svg viewBox="0 0 24 24"><path d="M12 21 C5 15 2 12 2 8 A5 5 0 0 1 12 6 A5 5 0 0 1 22 8 C22 12 19 15 12 21 Z"/></svg>';

  const body = document.body;
  const archivo = body.dataset.archivo;
  const total = Number(body.dataset.totalFinales) || 0;
  const esFinal = ["tipo-bueno", "tipo-malo", "tipo-medias"].some((c) => body.classList.contains(c));
  const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Si una transición entre páginas se cancela (por ejemplo, porque una puerta te redirige
  // al momento), el navegador rechaza sus promesas. Las "atrapamos" para que no salgan
  // errores en la consola. Va al principio porque algunas páginas se cortan antes de acabar.
  function calmarTransicion(ev) {
    if (!ev.viewTransition) return;
    ev.viewTransition.ready.catch(() => {});
    ev.viewTransition.finished.catch(() => {});
    if (ev.viewTransition.updateCallbackDone) ev.viewTransition.updateCallbackDone.catch(() => {});
  }
  window.addEventListener("pageswap", calmarTransicion);
  window.addEventListener("pagereveal", calmarTransicion);
  // Como app.js va con «defer», a veces «pagereveal» ya ha pasado cuando llegamos aquí.
  // document.activeViewTransition nos da la transición que esté en marcha en ese momento.
  if (document.activeViewTransition) calmarTransicion({ viewTransition: document.activeViewTransition });

  // Con «Atrás»/«Adelante», el navegador puede enseñar la página guardada en su caché
  // sin volver a ejecutar este archivo. Recargamos para que se apliquen las reglas de la partida.
  window.addEventListener("pageshow", (ev) => {
    if (ev.persisted) location.reload();
  });

  // Convierte < > & " ' en texto inofensivo antes de meterlo con innerHTML
  const escapar = (t) =>
    String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  // ---------- 1) partida ----------
  function partidaNueva() {
    return { vida: VIDA_MAX, fragmentos: [], curas: [], intentos: {}, dichas: {}, ultima: null, terminada: false };
  }
  // ¿Deja el navegador guardar la partida? (en algunos modos privados, no)
  function hayAlmacenamiento() {
    try {
      sessionStorage.setItem("cristal-prueba", "1");
      sessionStorage.removeItem("cristal-prueba");
      return true;
    } catch (e) {
      return false;
    }
  }
  if (!hayAlmacenamiento()) {
    const aviso = document.createElement("p");
    aviso.className = "sin-almacenamiento";
    aviso.setAttribute("role", "alert");
    aviso.textContent = "Activa el almacenamiento del navegador para jugar: sin él no se pueden guardar tus corazones ni tus fragmentos.";
    body.prepend(aviso);
  }
  function leerPartida() {
    try {
      const p = JSON.parse(sessionStorage.getItem(CLAVE_PARTIDA));
      if (p && typeof p.vida === "number") return Object.assign(partidaNueva(), p);
    } catch (e) { /* datos estropeados: empezamos de cero */ }
    return null;
  }
  function guardar() {
    try { sessionStorage.setItem(CLAVE_PARTIDA, JSON.stringify(partida)); } catch (e) { /* sin almacenamiento */ }
  }
  const tiene = (id) => partida.fragmentos.includes(id);
  const tieneTodos = () => IDS.every(tiene);

  let partida = leerPartida();

  // La portada (index.html) empieza partida nueva solo si:
  //  - llegas con ?nueva (botón «Volver a empezar» o «Empezar una partida nueva»),
  //  - no había partida, o la anterior ya había terminado.
  // Así, volver a Valdeluz desde el mapa NO te borra los corazones ni los fragmentos.
  if (archivo === "index.html") {
    const pideNueva = new URLSearchParams(location.search).has("nueva");
    if (pideNueva || !partida || partida.terminada) partida = partidaNueva();
    if (pideNueva) history.replaceState(null, "", location.pathname); // quita ?nueva de la barra
  }
  if (!partida) partida = partidaNueva(); // por si alguien abre una página suelta

  // ¿Es la primera vez que llegamos a esta página ahora mismo?
  // No lo es si recargamos (F5), si venimos con «Atrás»/«Adelante»
  // o si la última página registrada ya era esta. Así no se cobra dos veces un daño.
  const nav = performance.getEntriesByType ? performance.getEntriesByType("navigation")[0] : null;
  const esRecarga = nav && (nav.type === "reload" || nav.type === "back_forward");
  const primeraVez = !esRecarga && partida.ultima !== archivo;

  // Si la partida ya terminó (llegaste a un final) y vuelves «Atrás» a una escena,
  // no puedes seguir jugando como si nada: empiezas una partida nueva.
  if (partida.terminada && !esFinal && archivo !== "index.html") {
    location.replace("index.html?nueva");
    return;
  }

  // ---------- 4) puertas: páginas que exigen fragmentos ----------
  // data-requiere="escama espada pluma" dice qué fragmentos hacen falta.
  // Si te falta alguno, te manda a la página de rechazo antes de enseñarte nada.
  if (body.dataset.requiere) {
    const requeridos = body.dataset.requiere.split(" ");
    if (!requeridos.every(tiene)) {
      location.replace(body.dataset.rechazo || "rechazo.html");
      return;
    }
  }
  // Si te quedaste sin corazones y vuelves «Atrás», la niebla te sigue alcanzando
  if (partida.vida <= 0 && !esFinal) {
    location.replace(FINAL_NIEBLA);
    return;
  }

  partida.ultima = archivo;
  if (esFinal) partida.terminada = true;
  guardar();

  // ---------- 2) finales descubiertos ----------
  let finales = [];
  try { finales = JSON.parse(localStorage.getItem(CLAVE_FINALES)) || []; } catch (e) { finales = []; }
  if (esFinal && !finales.includes(archivo)) {
    finales.push(archivo);
    try { localStorage.setItem(CLAVE_FINALES, JSON.stringify(finales)); } catch (e) { /* sin almacenamiento */ }
  }
  const puntos = document.querySelector(".finales-puntos");
  if (puntos) {
    for (let i = 0; i < total; i++) {
      const p = document.createElement("i");
      if (i < finales.length) p.className = "hecho";
      puntos.appendChild(p);
    }
  }
  const textoFinales = document.querySelector(".finales-texto");
  if (textoFinales) textoFinales.textContent = "Finales: " + finales.length + "/" + total;
  const num = document.querySelector(".contador-num");
  if (num) num.textContent = finales.length;

  // ---------- 3) barra de estado (corazones + fragmentos) ----------
  const barra = document.querySelector(".barra");
  const estado = document.createElement("div");
  estado.className = "estado";
  estado.innerHTML = '<span class="corazones" role="img"></span><span class="huecos"></span>';
  if (barra) barra.insertBefore(estado, barra.querySelector(".finales"));
  const zonaCorazones = estado.querySelector(".corazones");
  const zonaHuecos = estado.querySelector(".huecos");

  function pintarEstado() {
    zonaCorazones.innerHTML = "";
    zonaCorazones.setAttribute("aria-label", "Vida: " + partida.vida + " de " + VIDA_MAX + " corazones");
    for (let i = 0; i < VIDA_MAX; i++) {
      const c = document.createElement("i");
      c.className = "corazon" + (i < partida.vida ? " lleno" : "");
      c.innerHTML = CORAZON;
      zonaCorazones.appendChild(c);
    }
    zonaHuecos.innerHTML = "";
    IDS.forEach((id) => {
      const h = document.createElement("i");
      h.className = "hueco" + (tiene(id) ? " lleno" : "");
      h.dataset.id = id;
      h.title = tiene(id) ? FRAGMENTOS[id].nombre : "Fragmento sin encontrar";
      h.innerHTML = FRAGMENTOS[id].icono;
      zonaHuecos.appendChild(h);
    });
  }
  pintarEstado();

  // Reinicia una animación CSS aunque ya se hubiera usado antes
  function animar(el, clase) {
    if (!el) return;
    el.classList.remove(clase);
    void el.offsetWidth; // obliga al navegador a "olvidar" la animación anterior
    el.classList.add(clase);
  }

  // Avisos flotantes que desaparecen solos
  const avisos = document.createElement("div");
  avisos.className = "avisos";
  avisos.setAttribute("role", "status");
  avisos.setAttribute("aria-live", "polite");
  body.appendChild(avisos);
  function avisar(texto, tipo) {
    const t = document.createElement("div");
    t.className = "toast toast-" + tipo;
    t.innerHTML = texto;
    avisos.appendChild(t);
    setTimeout(() => t.classList.add("fuera"), 2600);
    setTimeout(() => t.remove(), 3100);
  }

  function quitarVida(n, motivo) {
    partida.vida = Math.max(0, partida.vida - n);
    guardar();
    pintarEstado();
    animar(zonaCorazones, "golpe");
    avisar("<strong>−" + n + (n === 1 ? " corazón" : " corazones") + "</strong> " + (motivo || ""), "dano");
    if (partida.vida === 0) {
      avisar("La niebla te rodea…", "dano");
      setTimeout(() => location.replace(FINAL_NIEBLA), 1700);
    }
  }

  // Daño al llegar a una página de tropiezo (data-dano="1")
  if (body.dataset.dano && primeraVez) {
    quitarVida(Number(body.dataset.dano), body.dataset.motivo || "");
  }
  // Curación escondida (data-cura="1"): solo una vez por partida y sin pasar del máximo
  if (body.dataset.cura && primeraVez && !partida.curas.includes(archivo) && partida.vida < VIDA_MAX) {
    partida.vida = Math.min(VIDA_MAX, partida.vida + Number(body.dataset.cura));
    partida.curas.push(archivo);
    guardar();
    pintarEstado();
    animar(zonaCorazones, "cura");
    avisar("<strong>+1 corazón</strong> " + (body.dataset.motivo || ""), "cura");
  }
  // Fragmento conseguido (data-fragmento="escama|espada|pluma")
  const frag = body.dataset.fragmento;
  if (frag && FRAGMENTOS[frag] && !tiene(frag)) {
    partida.fragmentos.push(frag);
    guardar();
    pintarEstado();
    animar(zonaHuecos.querySelector('[data-id="' + frag + '"]'), "brillo");
    avisar("<strong>" + FRAGMENTOS[frag].nombre + "</strong> " + partida.fragmentos.length + "/3 fragmentos", "fragmento");
  }

  // Enlaces con puerta: el href por defecto lleva al rechazo;
  // solo si llevas los tres fragmentos se cambia por el destino de verdad (data-puerta).
  document.querySelectorAll("a[data-puerta]").forEach((a) => {
    if (tieneTodos()) a.href = a.dataset.puerta;
  });

  // Textos que dependen de los fragmentos que llevas.
  // En el HTML está escrita la versión «te falta algo»; data-con-todos guarda la otra.
  document.querySelectorAll("[data-con-todos]").forEach((el) => {
    if (tieneTodos()) el.textContent = el.dataset.conTodos;
  });
  // La palabra que dijiste en una caja de texto anterior (data-dicha="pagina.html")
  document.querySelectorAll("[data-dicha]").forEach((el) => {
    const palabra = partida.dichas[el.dataset.dicha];
    if (palabra) el.textContent = "«¡" + palabra.charAt(0).toUpperCase() + palabra.slice(1) + "!»";
  });
  document.querySelectorAll(".segun-fragmentos").forEach((p) => {
    const n = partida.fragmentos.length;
    p.textContent = n === 3
      ? "Las tres esquirlas laten en tu bolsa al mismo ritmo, como si tuvieran prisa por volver a casa."
      : "Llevas " + n + " de 3 esquirlas. Notas su peso en la bolsa… y el hueco de las que faltan.";
  });

  // Resumen de la partida en las pantallas de final
  const resumen = document.querySelector(".resumen");
  if (resumen) {
    const nombres = partida.fragmentos.map((id) => FRAGMENTOS[id].nombre);
    let corazones = "";
    for (let i = 0; i < VIDA_MAX; i++) corazones += '<i class="corazon' + (i < partida.vida ? " lleno" : "") + '">' + CORAZON + "</i>";
    resumen.innerHTML =
      '<span class="resumen-titulo">Tu partida</span>' +
      '<span class="resumen-dato"><span class="corazones">' + corazones + "</span> " +
      partida.vida + " de " + VIDA_MAX + " corazones</span>" +
      '<span class="resumen-dato"><strong>' + partida.fragmentos.length + "/3</strong> fragmentos" +
      (nombres.length ? ": " + nombres.join(", ") : "") + "</span>";
    resumen.hidden = false;
  }

  // ---------- 5) atajos de teclado ----------
  const decisiones = document.querySelectorAll(".decisiones .decision");
  document.addEventListener("keydown", function (ev) {
    if (ev.target.closest("input, textarea") || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const n = Number(ev.key);
    if (n >= 1 && n <= decisiones.length) decisiones[n - 1].click();
  });

  // ---------- 6) acertijos con caja de texto ----------
  // Quita mayúsculas, tildes, signos y un artículo inicial: «¡La Niebla!» -> «niebla»
  const normalizar = (t) =>
    t.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[¿?¡!.,;:"«»'()]/g, "").replace(/\s+/g, " ").trim()
      .replace(/^(el|la|los|las|un|una|mi|tu) /, "");

  const form = document.querySelector("form.respuesta");
  if (form) {
    const respuestas = JSON.parse(form.dataset.respuestas);
    const aviso = document.querySelector(".aviso");
    const caja = form.querySelector("input");
    // Cajas difíciles: data-intentos="3" limita los intentos;
    // data-dano-por-fallo="1" quita un corazón por cada fallo;
    // data-fallo="pagina.html" es adonde vas al gastar todos los intentos.
    const intentosMax = Number(form.dataset.intentos) || 0;
    const danoPorFallo = Number(form.dataset.danoPorFallo) || 0;
    const marcador = document.querySelector(".intentos");
    if (primeraVez) partida.intentos[archivo] = 0; // al volver a la página, intentos nuevos
    guardar();
    const fallos = () => partida.intentos[archivo] || 0;
    // Intentos que quedan de verdad: nunca menos de 0, y si cada fallo cuesta
    // un corazón, tampoco más que los corazones que te quedan.
    function quedan() {
      let n = Math.max(0, intentosMax - fallos());
      if (danoPorFallo) n = Math.min(n, Math.ceil(partida.vida / danoPorFallo));
      return n;
    }
    function pintarIntentos() {
      if (marcador) marcador.textContent = "Intentos que te quedan: " + quedan();
    }
    if (intentosMax) pintarIntentos();

    function mostrar(html) {
      aviso.innerHTML = html;
      animar(aviso, "visible");
    }
    function agotar() {
      mostrar(aviso.dataset.agotado || "Se acabaron los intentos.");
      caja.disabled = true;
      form.querySelector("button").disabled = true;
    }
    // Si vuelves con «Atrás» a una caja que ya habías agotado, sigue agotada
    if (intentosMax && fallos() >= intentosMax) agotar();

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (caja.disabled) return;
      const valor = normalizar(caja.value);
      if (!valor) return; // caja vacía: no cuenta como intento
      // Object.hasOwn: solo vale si la palabra está en la lista de verdad
      // (así palabras como «constructor» no se confunden con cosas internas de JavaScript)
      if (Object.hasOwn(respuestas, valor)) {
        partida.dichas[archivo] = valor; // para recordarla en la página siguiente
        guardar();
        form.classList.add("acierto");
        location.href = respuestas[valor];
        return;
      }
      if (!intentosMax) {
        // Caja con las opciones a la vista: una palabra que no está en la lista solo avisa
        mostrar(aviso.dataset.aviso);
      } else {
        partida.intentos[archivo] = fallos() + 1;
        guardar();
        animar(form, "temblor");
        if (danoPorFallo) quitarVida(danoPorFallo, "«" + escapar(caja.value.trim()) + "» no es la respuesta");
        pintarIntentos();
        if (fallos() >= intentosMax) {
          agotar();
          if (partida.vida > 0) setTimeout(() => (location.href = form.dataset.fallo), 1800);
          return;
        }
        // La pista sale tras el 2.º fallo… o ya tras el 1.º si solo te queda un corazón
        const ultimoCorazon = danoPorFallo && partida.vida === 1;
        let html = aviso.dataset.aviso;
        if ((fallos() >= 2 || ultimoCorazon) && form.dataset.pista) html += '<span class="pista">' + form.dataset.pista + "</span>";
        mostrar(html);
      }
      caja.focus();
      caja.select();
    });
    caja.addEventListener("input", function () {
      if (!intentosMax) aviso.classList.remove("visible");
    });
  }

  // ---------- 7) el engaste del cristal ----------
  const engaste = document.querySelector(".engaste");
  if (engaste) {
    const orden = engaste.dataset.orden.split(" ");
    const huecos = engaste.querySelectorAll(".engaste-hueco");
    const piezas = engaste.querySelectorAll(".pieza");
    const texto = engaste.querySelector(".engaste-estado");
    let elegidas = [];
    let terminado = false;
    let temporizador = null; // el reinicio automático tras un error
    engaste.hidden = false; // sin JavaScript se queda oculto y solo ves los enlaces

    piezas.forEach((b) => {
      const id = b.dataset.pieza;
      b.insertAdjacentHTML("afterbegin", FRAGMENTOS[id].icono);
      b.disabled = !tiene(id);
      if (!tiene(id)) b.title = "No tienes este fragmento";
      b.addEventListener("click", function () {
        if (terminado || elegidas.length >= 3) return;
        elegidas.push(id);
        b.disabled = true;
        const h = huecos[elegidas.length - 1];
        h.innerHTML = FRAGMENTOS[id].icono;
        h.classList.add("puesto");
        if (elegidas.length === 3) comprobar();
      });
    });

    function reiniciar() {
      if (terminado) return;
      // Si el jugador pulsa «Quitar las esquirlas» antes del reinicio automático, lo cancelamos
      clearTimeout(temporizador);
      temporizador = null;
      elegidas = [];
      huecos.forEach((h) => { h.innerHTML = ""; h.classList.remove("puesto", "mal"); });
      piezas.forEach((b) => (b.disabled = !tiene(b.dataset.pieza)));
      texto.textContent = "Elige el primer fragmento.";
    }

    function comprobar() {
      const bien = elegidas.every((id, i) => id === orden[i]);
      if (bien) {
        terminado = true;
        engaste.classList.add("encendido");
        texto.textContent = "Las tres esquirlas encajan con un sonido de campana. El cristal se enciende.";
        avisar("<strong>¡El Cristal del Alba despierta!</strong>", "fragmento");
        setTimeout(() => (location.href = engaste.dataset.destino), 1900);
      } else {
        huecos.forEach((h) => h.classList.add("mal"));
        texto.textContent = "Las esquirlas chirrían y saltan del cristal. Morvath aprovecha para golpearte.";
        quitarVida(1, "El engaste se rompe");
        if (partida.vida > 0) temporizador = setTimeout(reiniciar, 1400);
        else terminado = true; // sin corazones ya no se puede seguir probando
      }
    }
    engaste.querySelector(".engaste-reiniciar").addEventListener("click", reiniciar);
  }

  // ---------- 8) mapas de imágenes ----------
  const img = document.querySelector("img[usemap]");
  if (img) {
    const areas = document.querySelectorAll("map area");
    const capa = document.querySelector(".resaltado");
    const destinoTexto = document.querySelector(".destino");
    const textoVacio = destinoTexto.textContent;
    const ANCHO = 1200;
    areas.forEach((a) => (a.dataset.original = a.coords));

    // Las coords de <area> están en píxeles reales: hay que escalarlas al tamaño que se ve
    function escalar() {
      const k = img.clientWidth / ANCHO;
      areas.forEach((a) => {
        a.coords = a.dataset.original.split(",").map((v) => Math.round(Number(v) * k)).join(",");
      });
    }
    if ("ResizeObserver" in window) new ResizeObserver(escalar).observe(img);
    else window.addEventListener("resize", escalar);
    escalar();

    // Dibuja la zona en la capa SVG (que usa las coordenadas originales)
    function resaltar(a) {
      const c = a.dataset.original.split(",").map(Number);
      const ns = "http://www.w3.org/2000/svg";
      let forma;
      if (a.shape === "circle") {
        forma = document.createElementNS(ns, "circle");
        forma.setAttribute("cx", c[0]); forma.setAttribute("cy", c[1]); forma.setAttribute("r", c[2]);
      } else if (a.shape === "rect") {
        forma = document.createElementNS(ns, "rect");
        forma.setAttribute("x", c[0]); forma.setAttribute("y", c[1]);
        forma.setAttribute("width", c[2] - c[0]); forma.setAttribute("height", c[3] - c[1]);
        forma.setAttribute("rx", 12);
      } else {
        forma = document.createElementNS(ns, "polygon");
        forma.setAttribute("points", c.join(","));
      }
      capa.replaceChildren(forma);
      destinoTexto.innerHTML = "<strong>" + a.dataset.nombre + "</strong> — " + a.dataset.desc;
    }
    function limpiar() {
      capa.replaceChildren();
      destinoTexto.textContent = textoVacio;
    }
    areas.forEach((a) => {
      a.addEventListener("mouseenter", () => resaltar(a));
      a.addEventListener("focus", () => resaltar(a));
      a.addEventListener("mouseleave", limpiar);
      a.addEventListener("blur", limpiar);
    });
  }

  // ---------- 9) efectos ----------
  // Partículas de luz: un <canvas> detrás de todo. No se crea si el usuario pide menos movimiento.
  if (!sinMovimiento) {
    const lienzo = document.createElement("canvas");
    lienzo.className = "particulas";
    lienzo.setAttribute("aria-hidden", "true");
    body.prepend(lienzo);
    const ctx = lienzo.getContext("2d");
    const dorado = body.classList.contains("tipo-bueno");
    const cantidad = dorado ? 70 : 38;
    let ancho, alto, parado = false;
    const motas = [];

    function medir() {
      const r = window.devicePixelRatio || 1;
      ancho = window.innerWidth;
      alto = window.innerHeight;
      lienzo.width = ancho * r;
      lienzo.height = alto * r;
      ctx.setTransform(r, 0, 0, r, 0, 0);
    }
    function mota(alAzar) {
      return {
        x: Math.random() * ancho,
        y: alAzar ? Math.random() * alto : alto + 10,
        r: 0.8 + Math.random() * 2.2,
        v: 0.15 + Math.random() * 0.45,
        fase: Math.random() * Math.PI * 2,
        color: dorado || Math.random() < 0.6 ? "229,182,92" : "190,170,255",
      };
    }
    medir();
    for (let i = 0; i < cantidad; i++) motas.push(mota(true));
    window.addEventListener("resize", medir);
    // Si la pestaña no se ve, paramos la animación para no gastar batería
    document.addEventListener("visibilitychange", () => {
      parado = document.hidden;
      if (!parado) requestAnimationFrame(dibujar);
    });

    function dibujar(t) {
      if (parado) return;
      ctx.clearRect(0, 0, ancho, alto);
      ctx.shadowBlur = 8;
      motas.forEach((m, i) => {
        m.y -= m.v;
        m.x += Math.sin(t / 1800 + m.fase) * 0.25;
        const brillo = 0.35 + 0.35 * Math.sin(t / 700 + m.fase);
        ctx.beginPath();
        ctx.fillStyle = "rgba(" + m.color + "," + brillo.toFixed(2) + ")";
        ctx.shadowColor = "rgba(" + m.color + ",0.8)";
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
        if (m.y < -10) motas[i] = mota(false);
      });
      requestAnimationFrame(dibujar);
    }
    requestAnimationFrame(dibujar);
  }

  // Transición entre páginas: Edge y Chrome modernos usan @view-transition (está en el CSS).
  // En navegadores sin esa función hacemos un fundido manual antes de cambiar de página.
  if (!("PageRevealEvent" in window) && !sinMovimiento) {
    document.addEventListener("click", function (ev) {
      const a = ev.target.closest("a[href], area[href]");
      if (!a || ev.defaultPrevented || ev.ctrlKey || ev.metaKey || ev.shiftKey || a.target) return;
      if (a.origin !== location.origin) return;
      ev.preventDefault();
      body.classList.add("saliendo");
      setTimeout(() => (location.href = a.href), 180);
    });
  }
})();
