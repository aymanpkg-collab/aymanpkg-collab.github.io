// ============================================================
// ELEMENTOS EMERGENTES: lo que aparece por encima de la página
//   - abrirDialogo / cerrarDialogo: la hoja lateral y la ventana modal (<dialog>)
//   - el bocadillo del glosario (palabras subrayadas con puntos)
//   - avisar(): avisos cortos abajo de la pantalla (toasts)
// Las animaciones están en app.css; aquí solo se ponen y quitan clases.
// ============================================================

const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)");

// Espera a que termine la animación CSS del propio elemento.
// Plan B: si en 400 ms no ha llegado el aviso (pestaña oculta, pruebas...), sigue igual.
function alTerminar(elemento, hacer) {
  let hecho = false;
  const fin = function () { if (!hecho) { hecho = true; hacer(); } };
  elemento.addEventListener("animationend", function oyente(evento) {
    if (evento.target !== elemento || evento.pseudoElement) return;   // ignora las de los hijos y el velo
    elemento.removeEventListener("animationend", oyente);
    fin();
  });
  setTimeout(fin, 400);
}

// ---------- Hoja lateral y ventana modal ----------
let abridor = null;            // el botón que abrió la ventana: el foco vuelve a él al cerrar

function abrirDialogo(dialogo, desde) {
  abridor = desde || document.activeElement;
  dialogo.classList.remove("saliendo");
  if (!dialogo.open) dialogo.showModal();   // showModal: vela el fondo, Esc cierra y el foco no se escapa
}

function cerrarDialogo(dialogo, sinDevolverFoco) {
  if (!dialogo.open || dialogo.classList.contains("saliendo")) return;
  const volverA = sinDevolverFoco ? null : abridor;
  dialogo.classList.add("saliendo");                 // la animación de salida (más rápida que la de entrada)
  alTerminar(dialogo, function () {
    dialogo.classList.remove("saliendo");
    dialogo.close();
    if (volverA && document.contains(volverA)) volverA.focus();
  });
}

// Para cada <dialog>: tecla Esc, botón [data-cerrar] y clic en el velo
function prepararDialogo(dialogo) {
  dialogo.addEventListener("cancel", function (evento) {
    evento.preventDefault();                         // en vez de cerrarse de golpe, se anima
    cerrarDialogo(dialogo);
  });
  dialogo.addEventListener("click", function (evento) {
    if (evento.target.closest("[data-cerrar]")) { cerrarDialogo(dialogo); return; }
    const caja = dialogo.getBoundingClientRect();
    const fuera = evento.clientX < caja.left || evento.clientX > caja.right ||
                  evento.clientY < caja.top || evento.clientY > caja.bottom;
    if (evento.target === dialogo && fuera) cerrarDialogo(dialogo);
  });
}

// ---------- Glosario ----------
// Los sistemas añaden sus términos con: Object.assign(GLOSARIO, { ... })
const GLOSARIO = {
  alidada: "La regla que gira sobre el astrolabio para apuntar a una fecha.",
  equinoccio: "El día en que el día y la noche duran lo mismo. El 20 o 21 de marzo empieza Aries.",
};

const bocadillo = document.getElementById("bocadillo");
let esperaBocadillo = null;
let ultimoCierre = 0;

function mostrarBocadillo(termino) {
  bocadillo.textContent = GLOSARIO[termino.dataset.termino] || "";
  bocadillo.hidden = false;
  const r = termino.getBoundingClientRect();
  const alto = bocadillo.offsetHeight;
  const ancho = bocadillo.offsetWidth;
  const arriba = r.top - alto - 8 > 8;               // si no cabe encima, va debajo
  const x = Math.min(Math.max(8, r.left + r.width / 2 - ancho / 2), window.innerWidth - ancho - 8);
  bocadillo.style.transformOrigin = arriba ? "bottom center" : "top center";
  bocadillo.style.left = x + "px";
  bocadillo.style.top = (arriba ? r.top - alto - 8 : r.bottom + 8) + "px";
  bocadillo.classList.remove("entrando");
  void bocadillo.offsetWidth;                        // truco para reiniciar la animación
  bocadillo.classList.add("entrando");
  termino.setAttribute("aria-describedby", "bocadillo");
}

function ocultarBocadillo() {
  clearTimeout(esperaBocadillo);
  if (bocadillo.hidden) return;
  bocadillo.hidden = true;                           // al salir no se anima: desaparece al instante
  ultimoCierre = Date.now();
}

// Con ratón: aparece tras 350 ms; si acabas de ver otro, al instante.
// Con el dedo o el teclado: al pulsar o al llegar con Tab.
function prepararTerminos(zona) {
  zona.querySelectorAll(".termino").forEach(function (t) {
    t.addEventListener("pointerenter", function (e) {
      if (e.pointerType !== "mouse") return;
      clearTimeout(esperaBocadillo);
      const reciente = Date.now() - ultimoCierre < 500;
      esperaBocadillo = setTimeout(function () { mostrarBocadillo(t); }, reciente ? 0 : 350);
    });
    t.addEventListener("pointerleave", ocultarBocadillo);
    t.addEventListener("focus", function () { mostrarBocadillo(t); });
    t.addEventListener("blur", ocultarBocadillo);
    t.addEventListener("click", function () { if (bocadillo.hidden) mostrarBocadillo(t); else ocultarBocadillo(); });
  });
}
window.addEventListener("resize", ocultarBocadillo);
document.addEventListener("keydown", function (e) { if (e.key === "Escape") ocultarBocadillo(); });

// ---------- Avisos ----------
// Suben desde abajo, esperan 3,6 s y se desvanecen. Como mucho, 3 a la vez.
function avisar(texto) {
  const zona = document.getElementById("avisos");
  const aviso = document.createElement("div");
  aviso.className = "aviso-toast";
  aviso.textContent = texto;
  zona.appendChild(aviso);
  while (zona.children.length > 3) zona.firstElementChild.remove();
  setTimeout(function () {
    aviso.classList.add("saliendo");
    alTerminar(aviso, function () { aviso.remove(); });
  }, 3600);
}
