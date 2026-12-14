import * as THREE from 'three';
import { FICHAS, formatoNumero } from '../datos/fichas.js';
import { KM_POR_UA, ASTRO } from '../datos/astros.js';
import { U_POR_UA, distanciaEn } from './escala.js';
import { ELEMENTOS, PLANETAS } from './orbitas.js';

// HUD de la cabina (viene del A2): panel del objetivo, marcador, instrumentos de la consola,
// aviso de proximidad y radar cenital. Todo en HTML y CSS; aquí solo se mueve y se rellena.

const KM_POR_U = KM_POR_UA / U_POR_UA; // en la escala real, 1 u ≈ 10,7 millones de km

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const ceros = (n, enteros, dec) => n.toFixed(dec).padStart(enteros + dec + (dec ? 1 : 0), '0');
const conSigno = (n, enteros, dec) => (n < 0 ? '−' : '+') + ceros(Math.abs(n), enteros, dec);

// ---------- Unidades legibles ----------
// En la escala comprimida las distancias no son reales: se dan en «u» (unidades de escena), como en el A2.
function numero(x) {
  if (!Number.isFinite(x)) return '—';
  if (x >= 100) return formatoNumero(Math.round(x));
  if (x >= 10) return formatoNumero(Math.round(x * 10) / 10);
  if (x >= 0.01) return formatoNumero(Number(x.toPrecision(2)));
  return '0';
}
export function velocidadLegible(u, real, crucero) {
  if (!real) return { valor: numero(u), unidad: 'u/s' };
  const km = u * KM_POR_U;
  if (crucero && km >= KM_POR_UA * 0.001) return { valor: numero(km / KM_POR_UA), unidad: 'UA/s' };
  if (km >= 1e6) return { valor: numero(km / 1e6), unidad: 'mill. km/s' };
  return { valor: numero(km), unidad: 'km/s' };
}
export function distanciaLegible(u, real) {
  if (!real) return `${numero(u)} u`;
  const km = u * KM_POR_U;
  if (km >= KM_POR_UA * 0.1) return `${numero(km / KM_POR_UA)} UA`;
  if (km >= 1e6) return `${numero(km / 1e6)} mill. km`;
  return `${numero(km)} km`;
}

// Astros del radar: el Sol, los planetas, la Luna, los enanos, Halley y las sondas (las lunas de los sistemas no)
export const RADAR_ASTROS = ['sol', 'mercurio', 'venus', 'tierra', 'luna', 'marte', 'ceres', 'jupiter', 'saturno', 'urano', 'neptuno', 'pluton', 'halley', 'voyager1', 'voyager2', 'new-horizons'];
const RADAR = { c: 80, r: 74, ua: 50 }; // el borde del radar, a 50 UA (más allá, las sondas quedan en el borde)

export function crearCabina({ camara, lienzo, centros, radio, alOrientar }) {
  const v = new THREE.Vector3(), v2 = new THREE.Vector3();
  const escalaPantalla = () => (lienzo.clientHeight / 2) / Math.tan(THREE.MathUtils.degToRad(camara.fov / 2));

  // ---------- Objetivo ----------
  const panel = $('[data-objetivo-panel]');
  const campo = Object.fromEntries($$('[data-objetivo]').map((el) => [el.dataset.objetivo, el]));
  let objetivo = null, enMira = false;
  function animarCambio(el) { el.classList.remove('cambio'); void el.offsetWidth; el.classList.add('cambio'); }
  function mostrarObjetivo(n, mira) {
    const cambia = n !== objetivo;
    if (!cambia && enMira === !!mira) return;
    objetivo = n;
    enMira = !!mira;
    campo.estado.textContent = !n ? '' : enMira ? 'en la mira' : 'fijado';
    if (!cambia) return;
    if (n) document.body.dataset.apunta = n; else delete document.body.dataset.apunta;
    const f = n ? FICHAS[n] : null;
    campo.nombre.textContent = f ? f.nombre : 'Sin objetivo';
    campo.tipo.textContent = f ? f.tipo : '—';
    campo.radio.textContent = f?.datos.radio ? `${formatoNumero(f.datos.radio.valor)} km` : f ? 'sin dato' : '—';
    campo.aviso.innerHTML = f ? 'Pulsa <kbd>F</kbd> ficha · <kbd>J</kbd> salto' : 'Apunta a un astro con la mira';
    if (n) panel.dataset.astro = n; else delete panel.dataset.astro;
    animarCambio(panel);
    marcador.querySelector('b').textContent = f ? f.nombre : '';
    $('#boton-salto').disabled = !n;
  }
  function avisarSinObjetivo() {
    campo.aviso.textContent = 'Sin objetivo: apunta a un astro con la mira';
    animarCambio(panel);
  }

  // Marcador del objetivo: corchetes sobre él o flecha en el borde si está fuera de la vista
  const marcador = $('#marcador-objetivo');
  const flecha = marcador.querySelector('.flecha');
  const distMarcador = marcador.querySelector('[data-dist]');
  function colocarMarcador() {
    marcador.hidden = !objetivo;
    if (!objetivo) return;
    const W = lienzo.clientWidth, H = lienzo.clientHeight;
    v.copy(centros[objetivo]).applyMatrix4(camara.matrixWorldInverse); // en coordenadas de la cámara
    v2.copy(centros[objetivo]).project(camara);
    const dentro = v.z < 0 && Math.abs(v2.x) < 0.9 && Math.abs(v2.y) < 0.82;
    if (dentro) {
      const r = Math.max(radio(objetivo) / -v.z * escalaPantalla() * 1.15, 12);
      marcador.classList.remove('fuera');
      marcador.style.transform = `translate(${((v2.x + 1) / 2 * W).toFixed(1)}px, ${((1 - v2.y) / 2 * H).toFixed(1)}px)`;
      marcador.style.setProperty('--r', `${r.toFixed(1)}px`);
    } else {
      let dx = v.x, dy = -v.y;
      if (Math.hypot(dx, dy) < 1e-9) dy = 1;
      const a = Math.atan2(dy, dx);
      marcador.classList.add('fuera');
      marcador.style.transform = `translate(${(W / 2 + Math.cos(a) * W * 0.36).toFixed(1)}px, ${(H * 0.45 + Math.sin(a) * H * 0.3).toFixed(1)}px)`;
      flecha.style.transform = `rotate(${a.toFixed(3)}rad)`;
    }
  }

  // ---------- Instrumentos ----------
  const ins = Object.fromEntries($$('[data-i]').map((el) => [el.dataset.i, el]));
  // Cinta del rumbo: marcas cada 10° y números cada 30°, de −360° a 720° para que no se acabe
  const PX_GRADO = 2;
  const trozos = [];
  for (let g = -360; g <= 720; g += 10) {
    const s = document.createElement('span');
    s.style.left = `${g * PX_GRADO}px`;
    if (g % 30) s.className = 'menor';
    else { const b = document.createElement('b'); b.textContent = String(((g % 360) + 360) % 360).padStart(3, '0'); s.append(b); }
    trozos.push(s);
  }
  ins.cinta.append(...trozos);
  const rumbo = (nave) => ((-THREE.MathUtils.radToDeg(nave.yaw) % 360) + 360) % 360;

  function fotograma(nave) {
    ins['vel-tira'].style.transform = `scaleX(${Math.min(nave.vel.length() / (nave.velMax || 1), 1).toFixed(3)})`;
    ins['empuje-tira'].style.transform = `scaleX(${(nave.empuje / 100).toFixed(3)})`;
    ins.cinta.style.transform = `translateX(${(-rumbo(nave) * PX_GRADO).toFixed(1)}px)`;
    // Horizonte artificial respecto al plano de las órbitas
    ins.horizonte.style.transform = `rotate(${nave.roll.toFixed(3)}rad) translateY(${(nave.pitch * 40).toFixed(1)}px)`;
    colocarMarcador();
  }

  const proximidad = $('[data-proximidad]');
  // datos: { real, superficie(n), visibles, limite, reducido }
  function texto(nave, datos) {
    const { real, superficie } = datos;
    const vel = velocidadLegible(nave.vel.length(), real, nave.crucero);
    ins.vel.textContent = vel.valor;
    ins['vel-unidad'].textContent = vel.unidad;
    ins.empuje.textContent = String(Math.round(nave.empuje));
    ins.turbo.classList.toggle('encendida', nave.turbo);
    ins.crucero.classList.toggle('encendida', nave.crucero);
    ins.turbo.textContent = nave.turbo ? 'TURBO' : 'turbo';
    ins.crucero.textContent = nave.crucero ? 'CRUCERO' : 'crucero';
    ins.rumbo.textContent = ceros(Math.round(rumbo(nave)) % 360, 3, 0);
    ins.cabeceo.textContent = conSigno(Math.round(THREE.MathUtils.radToDeg(nave.pitch)), 2, 0);
    ins.x.textContent = conSigno(nave.pos.x, 3, 1);
    ins.y.textContent = conSigno(nave.pos.y, 3, 1);
    ins.z.textContent = conSigno(nave.pos.z, 3, 1);
    const dObj = objetivo ? distanciaLegible(Math.max(superficie(objetivo), 0), real) : '—';
    campo.distancia.textContent = dObj;
    ins['dist-obj'].textContent = dObj;
    ins['nombre-obj'].textContent = objetivo ? FICHAS[objetivo].nombre : 'sin objetivo';
    distMarcador.textContent = dObj;

    // Aviso de proximidad
    let aviso = '';
    for (const n of datos.visibles) {
      const s = superficie(n);
      if (s < radio(n) * 0.9) { aviso = `⚠ PROXIMIDAD · ${FICHAS[n].nombre.toUpperCase()} a ${distanciaLegible(Math.max(s, 0), real)}`; break; }
    }
    if (!aviso && nave.pos.length() > datos.limite * 0.95) aviso = '⚠ LÍMITE DEL MAPA';
    if (proximidad.textContent !== aviso) proximidad.textContent = aviso;
    proximidad.classList.toggle('parpadeo', !!aviso && !datos.reducido);
  }

  // ---------- Radar ----------
  const caja = $('[data-radar]');
  const fondo = $('[data-radar-fondo]');
  const NS = 'http://www.w3.org/2000/svg';
  const anillos = PLANETAS.map((p) => {
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('cx', RADAR.c); c.setAttribute('cy', RADAR.c);
    c.setAttribute('class', 'orbita-radar');
    fondo.append(c);
    return [p, c];
  });
  const puntos = {};
  for (const n of RADAR_ASTROS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'punto-radar';
    b.dataset.astro = n;
    b.dataset.clase = ASTRO[n].clase;
    b.setAttribute('aria-label', `${FICHAS[n].nombre}: orientar la nave hacia aquí`);
    b.title = FICHAS[n].nombre;
    b.addEventListener('click', () => alOrientar(n));
    caja.append(b);
    puntos[n] = b;
  }
  const naveRadar = $('[data-radar-nave]');
  const marcaRadar = $('[data-radar-marca]');
  let sRadar = null;
  function aRadar(p, lim, destino) {
    const d = Math.hypot(p.x, p.z);
    if (d < 1e-9) return destino.set(RADAR.c, RADAR.c, 0);
    const rr = RADAR.r * Math.sqrt(Math.min(d, lim) / lim);
    return destino.set(RADAR.c + p.x / d * rr, RADAR.c + p.z / d * rr, 0);
  }
  const posRadar = Object.fromEntries(RADAR_ASTROS.map((n) => [n, new THREE.Vector3()]));
  function radar(nave, s) {
    const lim = distanciaEn(RADAR.ua, s);
    if (s !== sRadar) {
      sRadar = s;
      for (const [p, c] of anillos) c.setAttribute('r', (RADAR.r * Math.sqrt(distanciaEn(ELEMENTOS[p].a[0], s) / lim)).toFixed(1));
    }
    for (const n of RADAR_ASTROS) aRadar(centros[n], lim, posRadar[n]);
    // La Luna, separada de la Tierra para verla (como en el A2)
    v.subVectors(centros.luna, centros.tierra);
    const dl = Math.hypot(v.x, v.z) || 1;
    posRadar.luna.set(posRadar.tierra.x + v.x / dl * 9, posRadar.tierra.y + v.z / dl * 9, 0);
    for (const n of RADAR_ASTROS) {
      puntos[n].style.transform = `translate(${posRadar[n].x.toFixed(1)}px, ${posRadar[n].y.toFixed(1)}px)`;
      puntos[n].setAttribute('aria-current', String(n === objetivo));
    }
    aRadar(nave.pos, lim, v2);
    naveRadar.style.transform = `translate(${v2.x.toFixed(1)}px, ${v2.y.toFixed(1)}px) rotate(${rumbo(nave).toFixed(0)}deg)`;
    // Si el objetivo es una luna de un sistema, se marca su planeta
    const marcado = objetivo && (posRadar[objetivo] ? objetivo : ASTRO[objetivo].sistema);
    marcaRadar.hidden = !marcado;
    if (marcado) marcaRadar.style.transform = `translate(${posRadar[marcado].x.toFixed(1)}px, ${posRadar[marcado].y.toFixed(1)}px)`;
  }

  return {
    mostrarObjetivo, avisarSinObjetivo, fotograma, texto, radar,
    get objetivo() { return objetivo; },
    get enMira() { return enMira; },
  };
}
