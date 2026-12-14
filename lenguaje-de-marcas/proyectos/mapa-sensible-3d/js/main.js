import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { crearSistema, posicionHelio } from './astros.js';
import { VISTAS, radioComprimido } from './escala.js';
import { crearNave, margen } from './nave.js';
import { crearCabina } from './cabina.js';
import { crearReloj, fechaEspanola, horaEspanola, VELOCIDADES, fueraDeRango } from './tiempo.js';
import { desfaseVisual } from './visual.js';
import { crearCinturon } from './cinturon.js';
import { precisa } from './curvas.js';
import { posicionPlaneta, direccionLuna, diaJuliano, LUNA, residuoKepler, ROTACION, ELEMENTOS } from './orbitas.js';
import { alcanceSistema, lunaEnSistema } from './sistemas.js';
import { ASTROS, ASTRO, SISTEMAS, KM_POR_UA } from '../datos/astros.js';
import { ELEMENTOS_HORIZONS, EPOCA_ELEMENTOS } from '../datos/horizons.js';
import { FICHAS, FUENTES, ETIQUETAS, FECHA_CONSULTA, formatoNumero, formatoVeces, comparadoConTierra, fuentesDe, fichaCorta } from '../datos/fichas.js';

// Web principal: el diseño A2 · Observatorio con el sistema solar de verdad.

const ESTADOS = ['explorar', 'ficha', 'nave'];
const CONTROLES_NAVE = ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'Space', 'KeyC', 'ShiftLeft', 'ShiftRight'];
const FOV = 50;
const NOMBRES = ASTROS.map((a) => a.id);
const VUELO = { duracion: 1.4, curva: precisa };
const CAMBIO_ESCALA = { duracion: 1.6, curva: precisa };

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const ceros = (n, enteros, dec) => n.toFixed(dec).padStart(enteros + dec + (dec ? 1 : 0), '0');
const conSigno = (n, enteros, dec) => (n < 0 ? '−' : '+') + ceros(Math.abs(n), enteros, dec);

const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
let movimientoReducido = reducido.matches;
reducido.addEventListener('change', (e) => { movimientoReducido = e.matches; });

// ---------- Escena ----------
const lienzo = document.getElementById('lienzo');
// Búfer de profundidad logarítmico: en la escala real hay de 0,0001 u (la Luna de cerca) a cientos de u
const renderizador = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, logarithmicDepthBuffer: true });
renderizador.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderizador.setSize(window.innerWidth, window.innerHeight, false);
renderizador.toneMapping = THREE.ACESFilmicToneMapping;

// ---------- Contador de fps: siempre se mide; con ?fps=1 se ve en una esquina ----------
const medidorFps = { valor: 0, cuadros: 0, desde: performance.now(), caja: null };
if (new URLSearchParams(location.search).get('fps') === '1') {
  medidorFps.caja = document.createElement('p');
  medidorFps.caja.id = 'contador-fps';
  medidorFps.caja.setAttribute('aria-hidden', 'true');
  medidorFps.caja.textContent = '-- fps';
  document.body.append(medidorFps.caja);
}
// Media del último segundo
function contarFps() {
  const ahora = performance.now();
  medidorFps.cuadros++;
  if (ahora - medidorFps.desde < 1000) return;
  medidorFps.valor = (medidorFps.cuadros * 1000) / (ahora - medidorFps.desde);
  medidorFps.cuadros = 0;
  medidorFps.desde = ahora;
  if (medidorFps.caja) medidorFps.caja.textContent = `${medidorFps.valor.toFixed(medidorFps.valor < 10 ? 1 : 0)} fps`;
}
// Al volver a la pestaña, se empieza a contar de nuevo (el tiempo oculta no cuenta)
document.addEventListener('visibilitychange', () => { medidorFps.cuadros = 0; medidorFps.desde = performance.now(); });

// ---------- Aviso de carga ----------
const avisoCarga = $('#carga');
const fallosCarga = [];
const falloCarga = (que) => { if (!fallosCarga.includes(que)) fallosCarga.push(que); };
function terminarCarga() {
  if (fallosCarga.length) {
    avisoCarga.textContent = `No se pudo cargar: ${fallosCarga.join(', ')}. La web sigue sin ello.`;
    avisoCarga.classList.add('fallo');
    setTimeout(() => avisoCarga.classList.add('oculto'), 8000);
  } else avisoCarga.classList.add('oculto');
}

const escena = new THREE.Scene();
const camara = new THREE.PerspectiveCamera(FOV,window.innerWidth / window.innerHeight, 1e-6, 1e5);
const controles = new OrbitControls(camara, lienzo);
controles.enableDamping = true;
controles.dampingFactor = 0.07;
controles.enablePan = false;
controles.zoomSpeed = 1.2;

let texturasCargadas = false;
const sistema = crearSistema(escena, renderizador, () => { texturasCargadas = true; }, () => falloCarga('alguna textura'));
const { astros } = sistema;
// Se abre en «Visual» (los planetas se ven girar); con movimiento reducido, en «Ahora»
const reloj = crearReloj(movimientoReducido ? 'ahora' : 'visual');

// ---------- Modo Visual ----------
// t: segundos en Visual desde que se entró. Al salir, cada astro vuelve a su posición real en TRANSICION_VISUAL s
// (salida.t: los segundos de Visual que llevaba; salida.k: 0…1).
const visual = { t: 0, salida: null };
const TRANSICION_VISUAL = 1.5;
const enVisual = () => reloj.velocidad === 'visual';
// Cuánto del desfase visual queda (1 en Visual, baja a 0 al salir) y con qué t
function pesoVisual() {
  if (enVisual()) return { t: visual.t, k: 1 };
  if (visual.salida) return { t: visual.salida.t, k: 1 - precisa(visual.salida.k) };
  return null;
}
// Fecha propia de cada astro: jd_astro = jd + desfase (las sondas no tienen periodo: desfase 0)
let peso = null;
const fechaDe = (id) => (peso ? reloj.jd + desfaseVisual(id, peso.t) * peso.k : reloj.jd);
function avanzarVisual(dt) {
  if (enVisual()) visual.t += dt;
  else if (visual.salida) {
    visual.salida.k = Math.min(visual.salida.k + dt / TRANSICION_VISUAL, 1);
    if (visual.salida.k >= 1) visual.salida = null;
  }
}
// Cambia el modo del tiempo: Visual, Ahora, 1 día/s, 1 mes/s, 1 año/s o Pausa
function ponerModo(m) {
  if (!(m in VELOCIDADES)) return;
  const antes = reloj.velocidad;
  if (m === 'visual' && antes !== 'visual') { visual.t = 0; visual.salida = null; } // parte de lo que se ve
  if (antes === 'visual' && m !== 'visual') visual.salida = movimientoReducido ? null : { t: visual.t, k: 0 };
  reloj.poner(m);
  actualizarTodo();
  pintarTiempo();
}

// Escala: s = 0 comprimida, s = 1 real
const escala = { nombre: 'comprimida', s: 0, cambio: null };
// Sistema de un planeta que se está viendo (null = sistema solar). k: cuánto se ven sus lunas (0…1).
const nivel = { nombre: null, k: 0, objetivo: 0, saliendo: null };
const APARICION = 1.2; // s
sistema.actualizar(reloj.jd, escala.s);

// Cinturón de asteroides (datos/cinturon.bin): se carga aparte
let cinturonCargado = false;
const cinturon = crearCinturon(escena, () => { cinturonCargado = true; },
  () => { falloCarga('el cinturón de asteroides'); cinturonCargado = true; });

const centros = Object.fromEntries(NOMBRES.map((n) => [n, new THREE.Vector3()]));
const radio = (n) => astros[n].radio;
function actualizarCentros() { NOMBRES.forEach((n) => centros[n].copy(astros[n].grupo.position)); }
actualizarCentros();

const v = new THREE.Vector3();
const v2 = new THREE.Vector3();

// ---------- Pantalla y selección ----------
function aPantalla(punto) {
  v.copy(punto).project(camara);
  if (v.z < -1 || v.z > 1 || v.x < -1 || v.x > 1 || v.y < -1 || v.y > 1) return null;
  return { x: (v.x + 1) / 2 * lienzo.clientWidth, y: (1 - v.y) / 2 * lienzo.clientHeight };
}
function escalaPantalla() { return (lienzo.clientHeight / 2) / Math.tan(THREE.MathUtils.degToRad(camara.fov / 2)); }
const radioEnPantalla = (n) => radio(n) / camara.position.distanceTo(centros[n]) * escalaPantalla();
// Las lunas de los sistemas solo existen en la escena dentro de su sistema
const seVe = (n) => astros[n].visible !== false;

// Se elige en la pantalla: así los planetas diminutos de la escala real también se pueden pulsar.
// De todos los astros cerca del puntero gana el más centrado.
function astroEn(x, y, minimo = 12) {
  let mejor = null, mejorK = Infinity;
  for (const n of NOMBRES) {
    if (!seVe(n)) continue;
    const p = aPantalla(centros[n]);
    if (!p) continue;
    const alcance = Math.max(radioEnPantalla(n) * 1.2, minimo);
    const k = Math.hypot(p.x - x, p.y - y) / alcance;
    if (k <= 1 && k < mejorK) { mejor = n; mejorK = k; }
  }
  return mejor;
}

// ---------- Estado general ----------
let estado = null;
let origen = 'explorar';      // desde dónde se abrió la ficha ('explorar' o 'nave')
let astroFicha = 'tierra';
let foco = null;              // astro centrado (null = vista general)
const focoPrevio = new THREE.Vector3();
const mira = new THREE.Vector3();
let vuelo = null;
let tFicha = 0;

// ---------- Poses de cámara ----------
function poseGeneral() {
  const a = VISTAS.comprimida.pos, b = VISTAS.real.pos;
  const s = escala.s;
  return { pos: new THREE.Vector3(a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s), mira: new THREE.Vector3() };
}
function poseFicha(n = astroFicha) {
  const c = centros[n].clone();
  const R = radio(n);
  // Desde el lado iluminado (el Sol se mira de frente), algo por encima, balanceándose despacio
  const luz = n === 'sol' ? new THREE.Vector3(0.25, 0, 1).normalize() : c.clone().negate().setY(0).normalize();
  const lado = new THREE.Vector3(-luz.z, 0, luz.x);
  const ang = 0.6 + (movimientoReducido ? 0 : Math.sin(tFicha * 0.3) * 0.4);
  const dir = luz.multiplyScalar(Math.cos(ang)).addScaledVector(lado, Math.sin(ang));
  dir.y = 0.3;
  dir.normalize();
  const pos = c.clone().addScaledVector(dir, R * 7.5);
  // Desplaza el punto de mira para que el astro quede a la izquierda de la ficha
  const derecha = v2.copy(c).sub(pos).normalize().cross(camara.up).normalize();
  return { pos, mira: c.addScaledVector(derecha, R * 2.2) };
}
function poseCentrada(n, dir) {
  return () => ({ pos: centros[n].clone().addScaledVector(dir, radio(n) * 4), mira: centros[n].clone() });
}
// Dentro de un sistema: el planeta en el centro y todas sus órbitas a la vista, desde algo por encima de su ecuador
const distanciaSistema = (p) => radio(p) * alcanceSistema(p) * 2.7;
function poseSistema(p = nivel.nombre) {
  const c = centros[p].clone();
  const dir = c.clone().negate().setY(0).normalize();               // desde el lado del Sol...
  dir.applyAxisAngle(v2.set(0, 1, 0), 0.5);                          // ...un poco de lado...
  dir.y = 0.75;                                                      // ...y por encima
  return { pos: c.clone().addScaledVector(dir.normalize(), distanciaSistema(p)), mira: c };
}

function colocar(pose) {
  camara.position.copy(pose.pos);
  mira.copy(pose.mira);
  camara.up.set(0, 1, 0);
  camara.lookAt(mira);
}
function volar(hasta) {
  if (movimientoReducido) { colocar(hasta()); vuelo = null; terminarVuelo(); return; }
  vuelo = { desdePos: camara.position.clone(), desdeMira: mira.clone(), hasta, t: 0 };
}
function terminarVuelo() {
  if (foco) focoPrevio.copy(centros[foco]);
  if (estado === 'explorar') {
    controles.target.copy(mira);
    controles.enabled = true;
    controles.update();
  }
}

// ---------- Explorar: foco, límites del zoom y escala ----------
function ajustarLimites() {
  // La rueda se para un poco antes de la superficie del astro centrado (o del Sol en la vista general)
  controles.minDistance = radio(foco || 'sol') * 1.25;
  controles.maxDistance = nivel.nombre ? distanciaSistema(nivel.nombre) * 4 : VISTAS[escala.nombre].maxDistancia;
}
function ponerFoco(n) {
  foco = n;
  ajustarLimites();
  if (n) focoPrevio.copy(centros[n]);
  $('#foco').textContent = n ? FICHAS[n].nombre.toUpperCase() : 'GENERAL';
  pintarSistema();
}
function vistaGeneral() {
  if (nivel.nombre) { salirSistema(); return; }
  if (estado !== 'explorar') { irA('explorar'); return; }
  ponerFoco(null);
  controles.enabled = false;
  volar(poseGeneral);
}

// ---------- Zoom por niveles: entrar en el sistema de un planeta ----------
function entrarSistema(p) {
  if (!SISTEMAS[p]) return;
  nivel.nombre = p;
  nivel.objetivo = 1;
  nivel.saliendo = null;
  if (movimientoReducido) nivel.k = 1;
  document.body.dataset.sistema = p;
  if (estado !== 'explorar') irA('explorar', { mover: false });
  ponerFoco(p);
  controles.enabled = false;
  volar(() => poseSistema(p));
}
function salirSistema() {
  if (!nivel.nombre) return;
  nivel.saliendo = nivel.nombre;
  nivel.objetivo = 0;
  if (movimientoReducido) nivel.k = 0;
  nivel.nombre = null;
  delete document.body.dataset.sistema;
  if (estado !== 'explorar') irA('explorar', { mover: false });
  ponerFoco(null);
  controles.enabled = false;
  volar(poseGeneral);
}
function avanzarNivel(dt) {
  const d = nivel.objetivo - nivel.k;
  if (d) nivel.k = THREE.MathUtils.clamp(nivel.k + Math.sign(d) * dt / APARICION, 0, 1);
  if (nivel.k === 0) nivel.saliendo = null;
}
// Lo que se pasa a la escena: el sistema que se ve (también mientras desaparece al salir)
const sistemaEnEscena = () => {
  const n = nivel.nombre || nivel.saliendo;
  return n ? { nombre: n, k: movimientoReducido ? nivel.objetivo : precisa(nivel.k) } : null;
};

// Botones «Entrar en su sistema» / «Salir del sistema»
function pintarSistema() {
  const candidato = estado === 'ficha' ? astroFicha : foco;
  const entrar = SISTEMAS[candidato] && nivel.nombre !== candidato ? candidato : null;
  $$('[data-accion="entrar-sistema"]').forEach((b) => {
    const enFicha = !!b.closest('#ficha');
    // Desde la nave no: en la nave se entra en los sistemas acercándose
    const mostrar = !!entrar && (enFicha ? estado === 'ficha' && origen === 'explorar' : estado === 'explorar');
    b.hidden = !mostrar;
    if (mostrar) b.querySelector('[data-planeta]').textContent = FICHAS[entrar].nombre;
  });
  $('#salir-sistema').hidden = !nivel.nombre;
  const texto = nivel.nombre ? `SISTEMA DE ${FICHAS[nivel.nombre].nombre.toUpperCase()}` : 'SISTEMA SOLAR';
  $$('[data-nivel]').forEach((el) => { el.textContent = texto; });
}
function centrarEn(n) {
  if (!astros[n]) return;
  if (estado !== 'explorar') irA('explorar', { mover: false });
  ponerFoco(n);
  controles.enabled = false;
  const dir = camara.position.clone().sub(centros[n]).normalize();
  if (dir.lengthSq() < 0.5) dir.set(0, 0.3, 1).normalize();
  // Se gira un poco hacia el Sol para no llegar por la cara de noche
  if (n !== 'sol') dir.addScaledVector(v.copy(centros[n]).negate().normalize(), 1.2).normalize();
  volar(poseCentrada(n, dir));
}

function cambiarEscala() {
  const destino = escala.nombre === 'comprimida' ? 'real' : 'comprimida';
  escala.nombre = destino;
  document.body.dataset.escala = destino;
  $$('[data-texto-escala]').forEach((el) => {
    el.textContent = el.closest('button') ? (destino === 'real' ? 'Real' : 'Comprimida') : destino;
  });
  $('#boton-escala').setAttribute('aria-pressed', String(destino === 'real'));
  const fin = destino === 'real' ? 1 : 0;
  const mover = estado === 'explorar';
  const dir = foco ? camara.position.clone().sub(centros[foco]).normalize() : null;
  if (movimientoReducido) {
    escala.s = fin;
    escala.cambio = null;
    actualizarTodo();
  } else {
    escala.cambio = { desde: escala.s, hasta: fin, t: 0 };
  }
  if (mover) {
    controles.enabled = false;
    volar(nivel.nombre && foco === nivel.nombre ? () => poseSistema() : foco ? poseCentrada(foco, dir) : poseGeneral);
    if (vuelo) vuelo.duracion = CAMBIO_ESCALA.duracion;
  }
  ajustarLimites();
}
function avanzarEscala(dt) {
  const c = escala.cambio;
  if (!c) return;
  c.t = Math.min(c.t + dt / CAMBIO_ESCALA.duracion, 1);
  escala.s = c.desde + (c.hasta - c.desde) * CAMBIO_ESCALA.curva(c.t);
  if (c.t >= 1) { escala.s = c.hasta; escala.cambio = null; ajustarLimites(); }
}

function actualizarTodo() {
  peso = pesoVisual();
  const enSistema = sistemaEnEscena();
  sistema.actualizar(reloj.jd, escala.s, enSistema, fechaDe);
  // Dentro de un sistema de lunas el cinturón no se dibuja
  cinturon.actualizar(reloj.jd, escala.s, peso, !enSistema);
  actualizarCentros();
}

// ---------- Tiempo ----------
const barraTiempo = $('.tiempo');
const salidaFecha = $('#fecha');
const salidaHora = $('#hora');
const avisoRango = $('#aviso-rango');
const MODOS = {
  visual: 'VISUAL · cada astro a su ritmo (no real)', ahora: 'AHORA · tiempo real', dia: 'AVANZA · 1 día/s',
  mes: 'AVANZA · 1 mes/s', anio: 'AVANZA · 1 año/s', pausa: 'PAUSA · fecha fija',
};
function pintarTiempo() {
  // En Visual no hay una fecha real que enseñar: solo de qué fecha se partió
  const texto = (enVisual() ? 'desde ' : '') + fechaEspanola(reloj.ms), hora = horaEspanola(reloj.ms);
  if (salidaFecha.textContent !== texto) salidaFecha.textContent = texto;
  if (salidaHora.textContent !== hora) salidaHora.textContent = hora;
  if (barraTiempo.dataset.modo !== reloj.velocidad) {
    barraTiempo.dataset.modo = reloj.velocidad;
    $('#modo-tiempo').textContent = MODOS[reloj.velocidad];
    if (estado === 'ficha') pintarNota();
  }
  const fuera = !enVisual() && fueraDeRango(reloj.ms);
  if (avisoRango.hidden === fuera) avisoRango.hidden = !fuera;
  $$('[data-velocidad]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.velocidad === reloj.velocidad)));
}

// ---------- Giro visual sobre sí mismos ----------
// El giro que se ve es visual: no sigue la velocidad del tiempo (con «1 mes/s» la Tierra daría 30 vueltas por segundo).
// Va en el sentido real (Venus y Urano, al revés). Despacio en la vista general; más deprisa el astro que se mira de cerca.
const GIRO = { general: 2 * Math.PI / 120, cerca: 2 * Math.PI / 30, suavidad: 0.9 }; // rad/s · s para acelerar o frenar
const GIRAN = NOMBRES.filter((n) => ROTACION[n]);
const giro = Object.fromEntries(GIRAN.map((n) => [n, { w: movimientoReducido ? 0 : GIRO.general, sentido: Math.sign(ROTACION[n].W1) }]));
function avanzarGiro(dt) {
  const cerca = estado === 'ficha' ? astroFicha : foco;
  const k = 1 - Math.exp(-dt / GIRO.suavidad);
  for (const n of GIRAN) {
    const g = giro[n];
    g.w = movimientoReducido ? 0 : g.w + ((n === cerca ? GIRO.cerca : GIRO.general) - g.w) * k;
    const m = astros[n].malla;
    m.rotation.y = (m.rotation.y + g.sentido * g.w * dt) % (2 * Math.PI);
  }
}

// Inclinación del eje que se dibuja respecto a su órbita (°), como «Obliquity to orbit» de la NASA:
// ángulo entre el polo de giro (regla de la mano derecha) y la perpendicular a la órbita (I y Ω de J2000).
// El Sol, respecto a la eclíptica. La Luna no (su órbita gira cada 18,6 años).
function oblicuidad(n) {
  if (!ROTACION[n] || n === 'luna') return null;
  const el = ELEMENTOS[n] ? { i: ELEMENTOS[n].I[0], O: ELEMENTOS[n].O[0] } : ELEMENTOS_HORIZONS[n] || { i: 0, O: 0 };
  const I = THREE.MathUtils.degToRad(el.i), O = THREE.MathUtils.degToRad(el.O);
  const p = v.set(0, 1, 0).applyQuaternion(astros[n].eje.quaternion).multiplyScalar(Math.sign(ROTACION[n].W1));
  // Escena (x, y, z) → eclíptica (x, −z, y)
  const cos = p.x * Math.sin(I) * Math.sin(O) + (-p.z) * (-Math.sin(I) * Math.cos(O)) + p.y * Math.cos(I);
  return THREE.MathUtils.radToDeg(Math.acos(THREE.MathUtils.clamp(cos, -1, 1)));
}

// ---------- Ficha ----------
const ficha = $('#ficha');
const crear = (etiqueta, props = {}, ...hijos) => {
  const el = Object.assign(document.createElement(etiqueta), props);
  el.append(...hijos);
  return el;
};
// Espacio que no se parte entre un número y lo que le sigue («167 °C», «243 días»)
const juntarNumeros = (t) => t.replace(/(\d) (?=\S)/g, '$1 ');
const textoFuente =(d) => `Fuente: ${FUENTES[d.fuente].obra} · ${FUENTES[d.fuente].nombre}` + (d.original ? ` · Valor original: ${d.original}` : '');

// Nota de la ficha. En las sondas se añade dónde está en la fecha del mapa (cambia con el tiempo).
let notaPintada = '';
function pintarNota(n = astroFicha) {
  const f = FICHAS[n];
  let texto = f.nota || '';
  if (f.sonda) {
    const p = posicionHelio(n, reloj.jd);
    if (!p) texto = `El ${fechaEspanola(reloj.ms)} (fecha del mapa) aún no se había lanzado. ${texto}`;
    else {
      const r = Math.hypot(p.x, p.y, p.z);
      texto = `El ${fechaEspanola(reloj.ms)} (fecha del mapa) está a unas ${formatoNumero(Math.round(r * 10) / 10)} UA del Sol (${formatoNumero(Math.round(r * KM_POR_UA / 1e8) / 10)} mil millones de km). ${texto}`;
    }
    if (enVisual()) texto = `Modo Visual: las sondas no se mueven, se quedan en su posición real de la fecha de partida. ${texto}`;
  } else if (enVisual() && n !== 'sol') {
    texto = `Modo Visual: la posición que ves no es la real (cada astro va a su ritmo). Pulsa «Ahora» para verlo donde está. ${texto}`;
  }
  if (texto !== notaPintada) { $('[data-ficha="nota"]').textContent = texto; notaPintada = texto; }
}

function rellenarFicha(n) {
  const f = FICHAS[n];
  ficha.dataset.astro = n;
  $('[data-ficha="nombre"]').textContent = f.nombre;
  $('[data-ficha="tipo"]').textContent = `OBJ · ${f.tipo}`;
  $('[data-ficha="tipo-pie"]').textContent = f.tipo;
  $('[data-ficha="descripcion"]').textContent = f.descripcion;
  pintarNota(n);
  $('[data-ficha="caption"]').textContent = `${f.nombre} en cifras`;

  // Tabla de datos principales; la masa lleva al lado su comparación con la Tierra
  const comp = comparadoConTierra(n);
  $('[data-ficha="filas"]').replaceChildren(...Object.entries(f.datos).map(([clave, d]) => {
    const th = crear('th', { scope: 'row' }, d.etiqueta || ETIQUETAS[clave]);
    const aclara = clave === 'masa' && comp ? `${formatoVeces(comp.masa)} veces la de la Tierra` : d.aclara;
    if (aclara) th.append(crear('span', { className: 'aclara' }, aclara));
    return crear('tr', { title: textoFuente(d) }, th,
      crear('td', {}, formatoNumero(d.valor)),
      crear('td', {}, d.unidad));
  }));
  const partes = comp ? [`${formatoVeces(comp.tamano)} veces su tamaño (radio)`, comp.gravedad != null && `${formatoVeces(comp.gravedad)} veces su gravedad`].filter(Boolean) : [];
  $('[data-ficha="comparado"]').replaceChildren(...(comp
    ? [crear('b', {}, 'Comparado con la Tierra: '), `${partes.join(' y ')}.`]
    : []));

  $('[data-ficha="curiosidades"]').replaceChildren(...f.curiosidades.map((c) => crear('li', { title: textoFuente(c) }, juntarNumeros(c.texto))));

  // Pie: enlaces a las páginas originales, agrupados por obra (NASA, Planetary Fact Sheet; NASA/JPL, Horizons)
  const porObra = new Map();
  for (const clave of fuentesDe(n)) {
    const obra = FUENTES[clave].obra;
    if (!porObra.has(obra)) porObra.set(obra, []);
    porObra.get(obra).push(clave);
  }
  $('[data-ficha="fuentes"]').replaceChildren(...[...porObra].flatMap(([obra, claves], j) => [
    j ? crear('br') : '', `${obra}: `,
    ...claves.flatMap((clave, i) => [i ? ' · ' : '', crear('a', { href: FUENTES[clave].url, target: '_blank', rel: 'noopener' }, FUENTES[clave].nombre)]),
  ]), crear('span', { className: 'tenue' }, ` (consultadas el ${FECHA_CONSULTA})`));
  pintarSistema();
  ficha.querySelector('.ficha-cuerpo').scrollTop = 0;
}

// ---------- Estados ----------
const enNave = () => estado === 'nave' || (estado === 'ficha' && origen === 'nave');

function irA(nuevo, { instantaneo = false, mover = true, astro = null, desde = null } = {}) {
  if (!ESTADOS.includes(nuevo)) return;
  const anterior = estado;
  const estabaEnNave = enNave();
  if (nuevo === 'ficha') {
    const n = astro || (anterior === 'nave' && cabina.objetivo) || astroFicha;
    if (anterior === 'ficha' && n === astroFicha) return;
    astroFicha = n;
    if (anterior !== 'ficha') origen = desde || (anterior === 'nave' ? 'nave' : 'explorar');
    rellenarFicha(n);
    if (anterior === 'ficha') { ficha.classList.remove('cambio'); void ficha.offsetWidth; ficha.classList.add('cambio'); }
  } else if (nuevo === anterior) return;

  estado = nuevo;
  document.body.dataset.estado = nuevo;
  if (anterior) document.body.dataset.anterior = anterior;
  if (nuevo === 'ficha') document.body.dataset.origen = origen;
  else delete document.body.dataset.origen;

  const activos = nuevo === 'ficha' ? ['ficha', `ficha-${origen}`] : [nuevo];
  $$('[data-panel]').forEach((p) => {
    const activo = p.dataset.panel.split(' ').some((t) => activos.includes(t));
    p.inert = !activo;
    p.setAttribute('aria-hidden', String(!activo));
  });
  $$('.momentos [data-ir]').forEach((b) => b.setAttribute('aria-current', String(b.dataset.ir === nuevo)));

  quitarResalte();
  controles.enabled = false;
  teclas.clear();
  if (nuevo !== 'nave') {
    if (document.pointerLockElement) document.exitPointerLock();
    ctl.parar();
  }
  if (enNave() && !estabaEnNave) entrarNave(instantaneo);
  else if (!enNave() && estabaEnNave) salirNave();
  pintarMandos();

  if (mover) {
    let hasta = null;
    if (nuevo === 'explorar' && nivel.nombre) { ponerFoco(nivel.nombre); hasta = () => poseSistema(); }
    else if (nuevo === 'explorar') { ponerFoco(null); hasta = poseGeneral; }
    else if (nuevo === 'ficha' && origen === 'explorar') { ponerFoco(null); tFicha = 0; hasta = () => poseFicha(); }
    if (hasta) {
      if (instantaneo) { colocar(hasta()); vuelo = null; terminarVuelo(); } else volar(hasta);
    }
  }

  if (!instantaneo) $(`[data-panel~="${nuevo}"] [data-foco]`)?.focus({ preventScroll: true });
  const url = new URL(location.href);
  url.searchParams.set('estado', nuevo);
  if (nuevo === 'ficha') url.searchParams.set('astro', astroFicha); else url.searchParams.delete('astro');
  history.replaceState(null, '', url);
  pintarSistema();
}
function cerrarFicha() { if (estado === 'ficha') irA(origen); }

// ---------- Nave ----------
const teclas = new Set();
// La nave mide lo mismo respecto a la Tierra en las dos escalas (no está a escala: en la real mediría cientos de km)
const tamanoNave = () => 0.08 * radio('tierra') / radioComprimido('tierra');
const limiteMapa = () => VISTAS.comprimida.maxDistancia + (VISTAS.real.maxDistancia - VISTAS.comprimida.maxDistancia) * escala.s;
const ctl = crearNave({
  escena, camara, centros, radio, seVe, nombres: NOMBRES, limite: limiteMapa, reducido: () => movimientoReducido, tamano: tamanoNave,
});
const nave = ctl.nave;
const cabina = crearCabina({ camara, lienzo, centros, radio, alOrientar: orientarHacia });
const efectoSalto = $('#efecto-salto');

// Puesto de salida con ?estado=nave: cerca de la Tierra, por su lado de día, mirándola
function puestoInicial() {
  const c = centros.tierra;
  const dir = c.clone().negate().setY(0).normalize().applyAxisAngle(v2.set(0, 1, 0), 0.6);
  dir.y = 0.25;
  return { pos: c.clone().addScaledVector(dir.normalize(), radio('tierra') * 7), mira: c.clone() };
}
function entrarNave(instantaneo) {
  vuelo = null;
  ponerFoco(null);
  // Desde explorar, la nave sale de donde está la cámara y mirando hacia donde mira
  const p = instantaneo ? puestoInicial() : { pos: camara.position.clone(), mira: mira.clone() };
  ctl.ponerEn(p.pos, p.mira);
  cabina.mostrarObjetivo(null);
  lienzo.style.cursor = 'crosshair';
  pintarVista();
}
function salirNave() {
  ctl.parar();
  ctl.mostrarModelo(false);
  delete document.body.dataset.vista;
  lienzo.style.cursor = '';
  ponerEfectoSalto(0);
  // Al salir se vuelve a la vista general (también si se estaba dentro de un sistema)
  ponerNivel(null);
}
function pintarVista() {
  const tercera = nave.vista === 'tercera';
  if (enNave()) document.body.dataset.vista = nave.vista;
  ctl.mostrarModelo(tercera && enNave());
  $('#boton-vista').setAttribute('aria-pressed', String(tercera));
}
function pintarMandos() {
  $('#boton-crucero').setAttribute('aria-pressed', String(nave.crucero));
}
function alternarVista() {
  nave.vista = nave.vista === 'cabina' ? 'tercera' : 'cabina';
  pintarVista();
}
function alternarCrucero() {
  if (estado !== 'nave' || nave.salto) return;
  nave.crucero = !nave.crucero;
  pintarMandos();
}
function saltar() {
  if (estado !== 'nave') return;
  const n = cabina.objetivo;
  if (!n) { cabina.avisarSinObjetivo(); return; }
  if (ctl.saltarA(n)) pintarMandos();
}
function orientarHacia(n) {
  if (estado !== 'nave' || !seVe(n)) return;
  ctl.orientarHacia(n);
  cabina.mostrarObjetivo(n, false);
}
let saltoPintado = 0;
function ponerEfectoSalto(k) {
  if (k === saltoPintado) return;
  saltoPintado = k;
  efectoSalto.classList.toggle('activo', k > 0);
  efectoSalto.style.opacity = k.toFixed(3);
  efectoSalto.style.transform = `scale(${(1 + k * 0.6).toFixed(3)})`;
  camara.fov = FOV + 18 * k; // un poco más abierta en mitad del salto
  camara.updateProjectionMatrix();
}

// En la nave se entra en el sistema de un planeta al acercarse y se sale al alejarse
function ponerNivel(p) {
  if (nivel.nombre === p) return;
  if (p) {
    if (nivel.nombre || nivel.saliendo) nivel.k = 0;
    nivel.nombre = p;
    nivel.objetivo = 1;
    nivel.saliendo = null;
    document.body.dataset.sistema = p;
  } else {
    nivel.saliendo = nivel.nombre;
    nivel.objetivo = 0;
    nivel.nombre = null;
    delete document.body.dataset.sistema;
  }
  if (movimientoReducido) nivel.k = nivel.objetivo;
  pintarSistema();
}
// Se entra si el planeta es el astro más cercano y la nave está dentro de la órbita de su luna más lejana.
// Se sale al alejarse (más de 3,2 veces esa órbita) o al llegar cerca de otro astro (a menos de 8 radios).
const ENTRAR_SISTEMA = 1, SALIR_SISTEMA = 3.2, CERCA_DE_OTRO = 8;
function sistemaDeLaNave() {
  let cerca = null, dc = Infinity;
  for (const n of NOMBRES) {
    if (!seVe(n) || ASTRO[n].sistema) continue; // las lunas de los sistemas no cuentan
    const s = ctl.superficie(n);
    if (s < dc) { dc = s; cerca = n; }
  }
  const x = (p) => nave.pos.distanceTo(centros[p]) / (radio(p) * alcanceSistema(p));
  let nuevo = null;
  if (cerca && SISTEMAS[cerca] && x(cerca) < ENTRAR_SISTEMA) nuevo = cerca;
  else if (nivel.nombre && x(nivel.nombre) < SALIR_SISTEMA
    && (cerca === nivel.nombre || nave.pos.distanceTo(centros[cerca]) > CERCA_DE_OTRO * radio(cerca))) nuevo = nivel.nombre;
  ponerNivel(nuevo);
}

// Objetivo: el astro bajo la mira (centro de la pantalla). Si la mira se aparta, queda «fijado».
function apuntar() {
  const n = astroEn(lienzo.clientWidth / 2, lienzo.clientHeight / 2, 20);
  if (n) cabina.mostrarObjetivo(n, true);
  else if (cabina.objetivo) cabina.mostrarObjetivo(seVe(cabina.objetivo) ? cabina.objetivo : null, false);
}

// Ratón: con pointer lock si se puede; si no, arrastrando
let soltadoEn = 0;
function pedirPunteroBloqueado() {
  try {
    const p = lienzo.requestPointerLock();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  } catch { /* navegador sin pointer lock: queda arrastrar */ }
}
document.addEventListener('pointerlockchange', () => {
  if (document.pointerLockElement !== lienzo) soltadoEn = performance.now();
  document.body.toggleAttribute('data-raton-capturado', document.pointerLockElement === lienzo);
});
document.addEventListener('pointerlockerror', () => {});
document.addEventListener('mousemove', (ev) => {
  if (document.pointerLockElement === lienzo && estado === 'nave') ctl.mirar(ev.movementX, ev.movementY);
});
window.addEventListener('blur', () => teclas.clear());

// ---------- Resalte con el ratón ----------
const etiqueta = $('#etiqueta');
const resalte = $('#resalte');
let bajoRaton = null;
let ultimoPuntero = null;

function quitarResalte() {
  bajoRaton = null;
  document.body.removeAttribute('data-sobre');
  etiqueta.classList.remove('visible');
  resalte.classList.remove('visible');
  lienzo.style.cursor = '';
}
function puedeElegir() { return (estado === 'explorar' || (estado === 'ficha' && origen === 'explorar')) && !vuelo; }
function actualizarResalte() {
  if (!puedeElegir() || !ultimoPuntero) { if (bajoRaton) quitarResalte(); return; }
  let n = astroEn(ultimoPuntero.x, ultimoPuntero.y);
  if (estado === 'ficha' && n === astroFicha) n = null; // ya tiene su ficha abierta
  if (n === bajoRaton) return;
  if (!n) { quitarResalte(); return; }
  bajoRaton = n;
  document.body.dataset.sobre = n;
  etiqueta.querySelector('[data-nombre]').textContent = FICHAS[n].nombre;
  const lunas = SISTEMAS[n]?.length && nivel.nombre !== n ? ` · ${SISTEMAS[n].length} ${SISTEMAS[n].length === 1 ? 'luna' : 'lunas'} dentro` : '';
  etiqueta.querySelector('[data-pista]').textContent = `Clic: ficha · Doble clic: centrar${lunas}`;
  etiqueta.classList.add('visible');
  resalte.classList.add('visible');
  lienzo.style.cursor = 'pointer';
}
function colocarResalte() {
  if (!bajoRaton) return;
  const p = aPantalla(centros[bajoRaton]);
  if (!p) { quitarResalte(); return; }
  const rp = Math.max(radioEnPantalla(bajoRaton) * 1.35, 14);
  resalte.style.transform = `translate(${p.x}px, ${p.y}px)`;
  resalte.style.setProperty('--r', `${rp.toFixed(1)}px`);
  etiqueta.style.transform = `translate(${p.x}px, ${(p.y - rp).toFixed(1)}px)`;
}

// Un clic abre la ficha; dos clics seguidos sobre el mismo astro solo lo centran
let pulsado = null;
let clicPendiente = null;
lienzo.addEventListener('pointermove', (ev) => {
  ultimoPuntero = { x: ev.clientX, y: ev.clientY };
  // Nave sin pointer lock: se orienta arrastrando
  if (estado !== 'nave' || !pulsado || document.pointerLockElement === lienzo) return;
  if (ev.buttons & 1) { ctl.mirar(ev.clientX - pulsado.ux, ev.clientY - pulsado.uy); pulsado.ux = ev.clientX; pulsado.uy = ev.clientY; }
});
lienzo.addEventListener('pointerleave', () => { ultimoPuntero = null; quitarResalte(); });
lienzo.addEventListener('pointerdown', (ev) => {
  pulsado = { x: ev.clientX, y: ev.clientY, ux: ev.clientX, uy: ev.clientY };
  if (estado === 'nave' && ev.button === 0 && !document.pointerLockElement) pedirPunteroBloqueado();
});
lienzo.addEventListener('pointerup', (ev) => {
  if (!pulsado) return;
  const movido = Math.hypot(ev.clientX - pulsado.x, ev.clientY - pulsado.y) > 5;
  pulsado = null;
  if (movido || !puedeElegir()) return;
  const n = astroEn(ev.clientX, ev.clientY);
  if (!n) return;
  if (clicPendiente && clicPendiente.astro === n) {
    clearTimeout(clicPendiente.temporizador);
    clicPendiente = null;
    centrarEn(n);
    return;
  }
  if (clicPendiente) clearTimeout(clicPendiente.temporizador);
  clicPendiente = {
    astro: n,
    temporizador: setTimeout(() => { clicPendiente = null; if (puedeElegir()) irA('ficha', { astro: n }); }, 280),
  };
});

// ---------- Rótulos con el nombre de cada astro ----------
// En la escala real los planetas son puntos minúsculos: el rótulo sigue señalando dónde están.
const capaRotulos = $('[data-rotulos]');
const rotulos = {};
NOMBRES.forEach((n) => {
  const el = document.createElement('div');
  el.className = 'rotulo-astro';
  el.dataset.astro = n;
  el.dataset.clase = ASTRO[n].clase;
  el.innerHTML = '<span class="aro"></span><span class="nombre"></span>';
  el.querySelector('.nombre').textContent = FICHAS[n].nombre;
  // Fuera de su sistema, las lunas se agrupan en el rótulo del planeta
  if (SISTEMAS[n]?.length) {
    const lunas = SISTEMAS[n].length;
    el.querySelector('.nombre').append(Object.assign(document.createElement('span'), { className: 'lunas', textContent: ` +${lunas}` }));
  }
  capaRotulos.append(el);
  rotulos[n] = el;
});
// Las lunas van al final: si se pisan con su planeta, son ellas las que se apartan
const ORDEN_ROTULOS = [...NOMBRES.filter((n) => ASTRO[n].clase !== 'luna'), ...NOMBRES.filter((n) => ASTRO[n].clase === 'luna')];
let rotulosSistema = undefined;
function colocarRotulos() {
  if (rotulosSistema !== nivel.nombre) {
    rotulosSistema = nivel.nombre;
    for (const n in rotulos) { rotulos[n].ancho = 0; rotulos[n].classList.toggle('en-sistema', n === nivel.nombre); }
  }
  const puestos = [];
  for (const n of ORDEN_ROTULOS) {
    const el = rotulos[n];
    const p = seVe(n) ? aPantalla(centros[n]) : null;
    const rp = p ? radioEnPantalla(n) : 0;
    // Se oculta si no se ve, si el astro ya se ve grande o si es el que tiene la ficha abierta
    const oculto = !p || rp > 40 || n === bajoRaton || (estado === 'ficha' && n === astroFicha);
    el.classList.toggle('oculto', oculto);
    if (oculto) continue;
    // Si el nombre se pisa con otro ya puesto, baja de 13 en 13 px hasta un hueco libre
    const r = Math.max(rp + 3, 4);
    const caja = { x: p.x + r + 4, y: p.y - 6, an: el.ancho || (el.ancho = el.querySelector('.nombre').offsetWidth) || 60, al: 12 };
    let desp = 0;
    const pisa = (c) => puestos.some((o) => c.x < o.x + o.an + 4 && o.x < c.x + c.an + 4 && c.y < o.y + o.al && o.y < c.y + c.al);
    while (desp < 13 * 8 && pisa({ ...caja, y: caja.y + desp })) desp += 13;
    el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
    el.style.setProperty('--r', `${r.toFixed(1)}px`);
    el.style.setProperty('--desp', `${desp}px`);
    puestos.push({ ...caja, y: caja.y + desp });
  }
}

// ---------- Teclado y botones ----------
const dialogoCreditos = $('#creditos');
document.addEventListener('keydown', (ev) => {
  if (ev.ctrlKey || ev.metaKey || ev.altKey || dialogoCreditos.open) return;
  if (ev.key === 'Escape') {
    // El Escape que suelta el ratón no saca de la nave
    if (document.pointerLockElement || performance.now() - soltadoEn < 250) return;
    ev.preventDefault();
    if (estado === 'ficha') cerrarFicha();
    else if (estado === 'nave') irA('explorar');
    else if (estado === 'explorar' && nivel.nombre && foco !== nivel.nombre) { ponerFoco(nivel.nombre); controles.enabled = false; volar(() => poseSistema()); }
    else if (estado === 'explorar' && nivel.nombre) salirSistema();
    else if (estado === 'explorar' && foco) vistaGeneral();
    return;
  }
  if (estado !== 'nave') return;
  if (CONTROLES_NAVE.includes(ev.code)) {
    teclas.add(ev.code);
    if (ev.code === 'Space') ev.preventDefault();
    return;
  }
  if (ev.repeat) return;
  if (ev.code === 'KeyF') {
    ev.preventDefault();
    if (cabina.objetivo) irA('ficha', { astro: cabina.objetivo, desde: 'nave' });
    else cabina.avisarSinObjetivo();
  } else if (ev.code === 'KeyX') alternarCrucero();
  else if (ev.code === 'KeyJ') saltar();
  else if (ev.code === 'KeyV') alternarVista();
});
document.addEventListener('keyup', (ev) => {
  teclas.delete(ev.code);
  if (ev.code === 'Space' && estado === 'nave') ev.preventDefault();
});

document.addEventListener('click', (ev) => {
  const ir = ev.target.closest('[data-ir]');
  if (ir) { irA(ir.dataset.ir); return; }
  const vel = ev.target.closest('[data-velocidad]');
  if (vel) { ponerModo(vel.dataset.velocidad); return; }
  const accion = ev.target.closest('[data-accion]');
  if (!accion) return;
  const a = accion.dataset.accion;
  if (a === 'vista-general') vistaGeneral();
  else if (a === 'cerrar-ficha') cerrarFicha();
  else if (a === 'escala') cambiarEscala();
  else if (a === 'creditos') dialogoCreditos.showModal();
  else if (a === 'entrar-sistema') entrarSistema(estado === 'ficha' ? astroFicha : foco);
  else if (a === 'salir-sistema') salirSistema();
  else if (a === 'crucero') alternarCrucero();
  else if (a === 'salto') saltar();
  else if (a === 'vista') alternarVista();
  else if (a === 'teclas') {
    const abierta = accion.getAttribute('aria-expanded') !== 'true';
    accion.setAttribute('aria-expanded', String(abierta));
    accion.querySelector('[data-texto]').textContent = abierta ? 'Ocultar teclas' : 'Mostrar teclas';
  }
});
// Clic fuera del cuadro de créditos: se cierra
dialogoCreditos.addEventListener('click', (ev) => { if (ev.target === dialogoCreditos) dialogoCreditos.close(); });

window.addEventListener('resize', () => {
  camara.aspect = window.innerWidth / window.innerHeight;
  camara.updateProjectionMatrix();
  renderizador.setSize(window.innerWidth, window.innerHeight, false);
});

// ---------- API para las pruebas ----------
const aUA = (p) => ({ x: p.x, y: p.y, z: p.z });
window.mapa3d = {
  listo: false,
  astros: [...NOMBRES],
  posicionEnPantalla(n) { return astros[n] && seVe(n) ? aPantalla(centros[n]) : null; },
  // Posición calculada en UA (eclíptica J2000). La Luna, aproximada. Las lunas de los sistemas: null (su posición es solo de dibujo).
  posicionHeliocentrica(n, fechaISO) {
    const jd = diaJuliano(fechaISO);
    if (n === 'sol') return { x: 0, y: 0, z: 0 };
    if (n === 'luna') {
      const t = posicionPlaneta('tierra', jd), d = direccionLuna(jd), k = LUNA.distanciaKm / KM_POR_UA;
      return { x: t.x + d.x * k, y: t.y + d.y * k, z: t.z + d.z * k };
    }
    const p = posicionHelio(n, jd);
    return p ? aUA(p) : null;
  },
  // Residuo de la ecuación de Kepler (°) de Plutón, Ceres o Halley en una fecha: ~0 si converge
  residuoKepler(n, fechaISO) { return ELEMENTOS_HORIZONS[n] ? residuoKepler(ELEMENTOS_HORIZONS[n], diaJuliano(fechaISO), EPOCA_ELEMENTOS) : null; },
  // Luna de un sistema: distancia y radio en radios del planeta (vista del sistema, no a escala)
  lunaEnSistema(n) { return ASTRO[n]?.sistema ? lunaEnSistema(n, reloj.jd) : null; },
  sistemas: SISTEMAS,
  sistemaActual() { return nivel.nombre; },
  entrarSistema,
  salirSistema,
  get apareciendo() { return nivel.k !== nivel.objetivo; },
  // Pone una fecha en pausa, al instante (también desde Visual, sin transición)
  ponerFecha(fechaISO) { reloj.ponerFecha(Date.parse(fechaISO)); visual.salida = null; actualizarTodo(); pintarTiempo(); },
  ponerModo,
  // Modo Visual: segundos que lleva y si los astros están volviendo a su posición real
  get tiempoVisual() { return visual.t; },
  get volviendoDeVisual() { return !!visual.salida; },
  // Fecha propia de un astro en este momento (en Visual, la de su reloj visual; si no, la del mapa)
  fechaAstro(n) { return new Date((fechaDe(n) - 2440587.5) * 86400000).toISOString(); },
  // Cinturón de asteroides (bloque 32)
  cinturon() { return { rocas: cinturon.rocas, visible: cinturon.visible, objetos: cinturon.objetos }; },
  posicionAsteroide(i, fechaISO) { return cinturon.posicion(i, diaJuliano(fechaISO)); },
  histogramaCinturon(desde, hasta, paso) { return cinturon.histograma(desde, hasta, paso); },
  // fps medios del último segundo (bloque 08)
  fps() { return medidorFps.valor; },
  get avisoFueraDeRango() { return !avisoRango.hidden; },
  actividadHalley() { return astros.halley.actividad; },
  posicionEscena(n) { return astros[n] ? { x: centros[n].x, y: centros[n].y, z: centros[n].z } : null; },
  radioEscena(n) { return astros[n] ? radio(n) : null; },
  info() {
    const r = renderizador.info.render;
    return { llamadas: r.calls, triangulos: r.triangles, texturas: renderizador.info.memory.textures };
  },
  // Contenido de las fichas (datos/fichas.js) y sus fuentes
  fichas: FICHAS,
  fuentes: FUENTES,
  fichaCorta,
  irA,
  centrarEn,
  vistaGeneral,
  distanciaCamara() { return camara.position.distanceTo(foco ? centros[foco] : mira); },
  distanciaMinima() { return controles.minDistance; },
  get estado() { return estado; },
  get escala() { return escala.nombre; },
  get cambiandoEscala() { return !!escala.cambio; },
  get fecha() { return new Date(reloj.ms).toISOString(); },
  get velocidad() { return reloj.velocidad; },
  // 'visual' | 'ahora' | 'dia' | 'mes' | 'anio' | 'pausa'. «velocidad» sigue siendo una propiedad porque las pruebas anteriores la leen así.
  modoTiempo() { return reloj.velocidad; },
  velocidadTiempo() { return VELOCIDADES[reloj.velocidad]; }, // días simulados por segundo
  // Giro visual: vueltas por minuto (siempre positivo) y ángulo de la malla (rad)
  giroVisual(n) { return giro[n] ? giro[n].w / (2 * Math.PI) * 60 : null; },
  rotacionVisual(n) { return giro[n] ? astros[n].malla.rotation.y : null; },
  get diasPorSegundo() { return VELOCIDADES[reloj.velocidad]; },
  // Detalles de cerca: capas activas, objetos y partículas que se dibujan, segmentos de cada esfera
  detalles() { return sistema.detalles.estado(); },
  oblicuidad,
  get ficha() { return astroFicha; },
  get foco() { return foco; },
  get enVuelo() { return !!vuelo; },
  // Nave (bloque 05). Posiciones y velocidades en unidades de escena (u, u/s).
  posicionNave() { return { x: nave.pos.x, y: nave.pos.y, z: nave.pos.z }; },
  ponerNave([x, y, z], mirarA) { ctl.ponerEn(new THREE.Vector3(x, y, z), mirarA && centros[mirarA] ? centros[mirarA] : null); },
  // Pone la nave a «radios» radios del centro de un astro, mirándolo (del lado del Sol) o mirando a otro (del lado de ese otro)
  ponerNaveCerca(n, radios = 5, mirarA = n) {
    const c = centros[n];
    const dir = mirarA !== n ? centros[mirarA].clone().sub(c).normalize()
      : n === 'sol' ? new THREE.Vector3(0, 0.3, 1) : c.clone().negate().setY(0).normalize().setY(0.2);
    ctl.ponerEn(c.clone().addScaledVector(dir.normalize(), radio(n) * radios), centros[mirarA]);
  },
  velocidadNave() { return nave.vel.length(); },
  velocidadMaximaNave() { return nave.velMax; },
  distanciaASuperficie(n) { return ctl.superficie(n); },
  // Distancia mínima a la superficie de todos los astros visibles (negativa = dentro de alguno)
  superficieMinima() { return Math.min(...NOMBRES.filter(seVe).map((n) => ctl.superficie(n))); },
  margenNave(n) { return margen(radio(n)); },
  saltar,
  get objetivo() { return cabina.objetivo; },
  get crucero() { return nave.crucero; },
  get saltando() { return !!nave.salto; },
  get ultimoSalto() { return nave.ultimoSalto || null; },
  get atravesados() { return nave.atravesados; },
  get vistaNave() { return nave.vista; },
  get modeloNaveVisible() { return ctl.modelo.grupo.visible; },
  get referenciaNave() { return nave.ref; },
  get llegadaCrucero() { return nave.llegada; }, // astro junto al que el crucero se apagó solo
};

// ---------- Arranque ----------
const parametros = new URLSearchParams(location.search);
const pedido = parametros.get('estado');
const astroPedido = parametros.get('astro');
if (FICHAS[astroPedido]) astroFicha = astroPedido;
rellenarFicha(astroFicha);
irA(ESTADOS.includes(pedido) ? pedido : 'explorar', { instantaneo: true, astro: astroFicha });
pintarTiempo();

const temporizador = new THREE.Timer();
temporizador.connect(document);
let acumulado = 0;
let dibujadoConTexturas = false;
const lectura = { az: $('#az'), el: $('#el'), dist: $('#dist') };

renderizador.setAnimationLoop(() => {
  if (document.hidden) return; // pestaña oculta: no se dibuja
  contarFps();
  temporizador.update();
  const dt = Math.min(temporizador.getDelta(), 0.1);
  tFicha += dt;
  reloj.avanzar(dt);
  avanzarVisual(dt);
  avanzarGiro(dt);
  avanzarEscala(dt);
  avanzarNivel(dt);
  actualizarTodo();

  const pilotando = enNave();
  if (pilotando) {
    // La nave viaja con el astro que tiene cerca; con la ficha abierta se queda quieta respecto a él
    ctl.seguirReferencia(nivel.nombre);
    if (estado === 'nave') {
      if (nave.salto) ctl.avanzarSalto(dt);
      else ctl.actualizar(dt, teclas);
    }
    ctl.colocarCamara(dt);
    mira.copy(camara.position).add(v.set(0, 0, -1).applyQuaternion(camara.quaternion));
    ponerEfectoSalto(ctl.intensidadSalto());
    if (estado === 'nave') apuntar();
  } else if (vuelo) {
    const f = vuelo;
    f.t = Math.min(f.t + dt / (f.duracion || VUELO.duracion), 1);
    const k = VUELO.curva(f.t);
    const fin = f.hasta();
    camara.position.lerpVectors(f.desdePos, fin.pos, k);
    mira.lerpVectors(f.desdeMira, fin.mira, k);
    camara.up.set(0, 1, 0);
    camara.lookAt(mira);
    if (f.t >= 1) { vuelo = null; terminarVuelo(); }
  } else if (estado === 'explorar') {
    if (foco) {
      // Sigue al astro centrado mientras se mueve por su órbita
      v.subVectors(centros[foco], focoPrevio);
      camara.position.add(v);
      controles.target.add(v);
    }
    if (!controles.enabled) { controles.target.copy(mira); controles.enabled = true; }
    controles.update(dt);
    mira.copy(controles.target);
  } else if (estado === 'ficha') {
    colocar(poseFicha());
  }
  if (foco) focoPrevio.copy(centros[foco]);

  actualizarResalte();
  sistema.detalles.actualizar(dt, {
    camara, altoPx: lienzo.clientHeight, cerca: estado === 'ficha' ? astroFicha : pilotando ? cabina.objetivo : foco,
    quieto: movimientoReducido, giro: (n) => (giro[n] ? giro[n].sentido * giro[n].w : 0),
  });
  renderizador.render(escena, camara);
  colocarResalte();
  colocarRotulos();
  if (estado === 'nave') cabina.fotograma(nave);

  acumulado += dt;
  if (acumulado > 0.1) {
    acumulado = 0;
    pintarTiempo();
    if (estado === 'ficha' && FICHAS[astroFicha].sonda) pintarNota();
    if (pilotando) {
      sistemaDeLaNave();
      cabina.texto(nave, {
        real: escala.nombre === 'real', superficie: ctl.superficie, visibles: NOMBRES.filter(seVe),
        limite: limiteMapa(), reducido: movimientoReducido,
      });
      cabina.radar(nave, escala.s);
      pintarMandos();
    }
    v.copy(camara.position).sub(mira);
    const r = v.length();
    let a = Math.atan2(v.x, v.z) * 180 / Math.PI;
    if (a < 0) a += 360;
    const e = Math.asin(THREE.MathUtils.clamp(v.y / r, -1, 1)) * 180 / Math.PI;
    lectura.az.textContent = ceros(a, 3, 1);
    lectura.el.textContent = conSigno(e, 2, 1);
    lectura.dist.textContent = r < 1 ? r.toPrecision(2) : ceros(r, 2, 1);
  }

  // «listo» cuando ya se ha dibujado con todas las texturas y las fuentes
  if (texturasCargadas && cinturonCargado && !dibujadoConTexturas) {
    dibujadoConTexturas = true;
    terminarCarga();
    document.fonts.ready.then(() => requestAnimationFrame(() => { window.mapa3d.listo = true; }));
  }
});
