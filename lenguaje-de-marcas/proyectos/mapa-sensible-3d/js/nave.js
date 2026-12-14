import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { pieza } from './sondas.js';
import { precisa } from './curvas.js';

// Nave pilotable (viene del A2): orientación, empuje con inercia, crucero, salto,
// choques (no atraviesa ningún astro) y cámara de cabina o de tercera persona.
// Las velocidades dependen de lo cerca que está el astro más próximo: así vale en las dos escalas.

export const NAVE = {
  vel: 3,             // u/s como mucho en vuelo normal (como en el A2)
  turbo: 3,           // ×3 con Shift
  sensibilidad: 0.0022,
  cerca: 0.5,         // vuelo normal: como mucho 0,5 × la distancia a la superficie más cercana, por segundo
  crucero: 60,        // u/s como mucho en crucero (unas 4,3 UA/s en escala real)
  cercaCrucero: 2,    // crucero: como mucho 2 × la distancia a la superficie más cercana, por segundo
  minima: 1e-7,       // u/s (≈ 1 km/s en escala real)
};
const GIRO = { duracion: 0.8, curva: precisa };
export const SALTO = { duracion: 1.8, curva: precisa, radios: 6 }; // acaba a 6 radios del centro del objetivo
const TERCERA = { atras: 4.6, arriba: 1.1, suavidad: 6 };         // en tamaños de la nave

export const margen = (r) => r * 0.3; // la nave se para a esta distancia de la superficie
const amortiguar = (k, dt) => 1 - Math.exp(-k * dt);

// Modelo sencillo (como las sondas): una sola geometría con colores por vértice y el brillo de los motores aparte.
// Mide unas 1,5 unidades de largo; la proa mira hacia −Z, como la cámara.
function crearModelo() {
  const R = Math.PI / 2;
  const casco = new THREE.Color(0xc9cdd2), gris = new THREE.Color(0x6d7178), oscuro = new THREE.Color(0x2b2e33), cian = new THREE.Color(0x5fd7e8), ambar = new THREE.Color(0xffb547);
  const geo = mergeGeometries([
    pieza(new THREE.CylinderGeometry(0.13, 0.2, 0.9, 8), casco, { pos: [0, 0, 0.05], rot: [R, 0, 0] }),       // fuselaje
    pieza(new THREE.ConeGeometry(0.13, 0.45, 8), casco, { pos: [0, 0, -0.62], rot: [-R, 0, 0] }),              // morro
    pieza(new THREE.BoxGeometry(0.16, 0.08, 0.3), cian, { pos: [0, 0.13, -0.28] }),                           // cristal de la cabina
    pieza(new THREE.BoxGeometry(1.3, 0.035, 0.38), gris, { pos: [0, -0.02, 0.22] }),                          // alas
    pieza(new THREE.BoxGeometry(0.06, 0.04, 0.18), ambar, { pos: [0.62, -0.02, 0.3] }),                       // luces de las puntas
    pieza(new THREE.BoxGeometry(0.06, 0.04, 0.18), ambar, { pos: [-0.62, -0.02, 0.3] }),
    pieza(new THREE.BoxGeometry(0.035, 0.3, 0.3), gris, { pos: [0, 0.2, 0.38] }),                             // deriva
    pieza(new THREE.CylinderGeometry(0.08, 0.1, 0.42, 8), oscuro, { pos: [0.3, -0.03, 0.42], rot: [R, 0, 0] }), // motores
    pieza(new THREE.CylinderGeometry(0.08, 0.1, 0.42, 8), oscuro, { pos: [-0.3, -0.03, 0.42], rot: [R, 0, 0] }),
  ]);
  const grupo = new THREE.Group();
  grupo.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.3 })));
  // Brillo de los motores: dos conos con color propio que crecen con el empuje
  const brillo = mergeGeometries([
    new THREE.ConeGeometry(0.075, 0.5, 8, 1, true).rotateX(R).translate(0.3, -0.03, 0.88),
    new THREE.ConeGeometry(0.075, 0.5, 8, 1, true).rotateX(R).translate(-0.3, -0.03, 0.88),
  ]);
  const llama = new THREE.Mesh(brillo, new THREE.MeshBasicMaterial({ color: 0xffb547, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  grupo.add(llama);
  grupo.visible = false;
  return { grupo, llama };
}

// opciones: escena, camara, centros, radio(n), seVe(n), nombres, limite(), reducido(), tamano()
export function crearNave({ escena, camara, centros, radio, seVe, nombres, limite, reducido, tamano }) {
  const nave = {
    pos: new THREE.Vector3(), yaw: 0, pitch: 0, roll: 0, vel: new THREE.Vector3(),
    empuje: 0, turbo: false, crucero: false, velMax: NAVE.vel, giro: null, giroRaton: 0,
    salto: null, vista: 'cabina', ref: null, atravesados: 0, choques: 0, llegada: null,
  };
  const modelo = crearModelo();
  escena.add(modelo.grupo);

  const v = new THREE.Vector3(), d = new THREE.Vector3(), f = new THREE.Vector3(), desde = new THREE.Vector3();
  const adelante = new THREE.Vector3(), derecha = new THREE.Vector3(), arriba = new THREE.Vector3();
  const velObjetivo = new THREE.Vector3(), refPrevio = new THREE.Vector3(), control = new THREE.Vector3(), fin = new THREE.Vector3();
  const euler = new THREE.Euler(0, 0, 0, 'YXZ');
  const qNave = new THREE.Quaternion(), qCam = new THREE.Quaternion();
  const desplazamiento = new THREE.Vector3();

  const superficie = (n) => nave.pos.distanceTo(centros[n]) - radio(n);

  function orientarA(punto) {
    v.copy(punto).sub(nave.pos);
    if (v.lengthSq() < 1e-30) return;
    v.normalize();
    nave.yaw = Math.atan2(-v.x, -v.z);
    nave.pitch = Math.asin(THREE.MathUtils.clamp(v.y, -1, 1));
  }
  function cuaternion() {
    euler.set(nave.pitch, nave.yaw, nave.roll);
    return qNave.setFromEuler(euler);
  }

  // El astro más cercano (a su margen) y esa distancia
  const cercano = { n: null, d: Infinity };
  function buscarCercano() {
    cercano.n = null; cercano.d = Infinity;
    for (const n of nombres) {
      if (!seVe(n)) continue;
      const s = superficie(n) - margen(radio(n));
      if (s < cercano.d) { cercano.d = s; cercano.n = n; }
    }
    cercano.d = Math.max(cercano.d, 0);
    return cercano;
  }

  // ¿El segmento a→b pasa por dentro de algún astro (sin contar el margen)? Solo si los dos extremos están fuera.
  function atraviesa(a, b) {
    d.subVectors(b, a);
    const l2 = d.lengthSq();
    if (l2 === 0) return false;
    for (const n of nombres) {
      if (!seVe(n)) continue;
      const c = centros[n], r = radio(n);
      if (a.distanceToSquared(c) <= r * r || b.distanceToSquared(c) <= r * r) continue;
      const t = THREE.MathUtils.clamp(f.subVectors(c, a).dot(d) / l2, 0, 1);
      if (v.copy(a).addScaledVector(d, t).distanceToSquared(c) < r * r) return true;
    }
    return false;
  }

  // Saca la nave de los astros que se le han metido encima (los astros también se mueven) y del límite del mapa
  function empujarFuera() {
    for (const n of nombres) {
      if (!seVe(n)) continue;
      const minimo = radio(n) + margen(radio(n));
      v.subVectors(nave.pos, centros[n]);
      const dist = v.length();
      if (dist < minimo) {
        v.divideScalar(dist || 1);
        if (!dist) v.set(0, 1, 0);
        nave.pos.copy(centros[n]).addScaledVector(v, minimo);
        const hacia = nave.vel.dot(v);
        if (hacia < 0) nave.vel.addScaledVector(v, -hacia);
      }
    }
    const L = limite();
    if (nave.pos.length() > L) {
      nave.pos.setLength(L);
      v.copy(nave.pos).normalize();
      const fuera = nave.vel.dot(v);
      if (fuera > 0) nave.vel.addScaledVector(v, -fuera);
    }
  }

  // Mueve la nave hasta «hasta» parándose en el primer astro del camino (choque con barrido: aunque vaya muy deprisa)
  function moverHacia(hasta) {
    desde.copy(nave.pos);
    d.subVectors(hasta, desde);
    const a = d.lengthSq();
    let tMin = 1, choque = null;
    if (a > 0) {
      for (const n of nombres) {
        if (!seVe(n)) continue;
        const m = radio(n) + margen(radio(n));
        f.subVectors(desde, centros[n]);
        const c = f.lengthSq() - m * m;
        if (c <= 0) continue; // ya dentro: lo arregla empujarFuera
        const b = f.dot(d);
        const disc = b * b - a * c;
        if (disc < 0) continue;
        const t = (-b - Math.sqrt(disc)) / a;
        if (t >= 0 && t < tMin) { tMin = t; choque = n; }
      }
    }
    nave.pos.copy(desde).addScaledVector(d, tMin);
    if (choque) {
      nave.choques++;
      v.subVectors(nave.pos, centros[choque]).normalize();
      const hacia = nave.vel.dot(v);
      if (hacia < 0) nave.vel.addScaledVector(v, -hacia);
    }
    empujarFuera();
    if (atraviesa(desde, nave.pos)) nave.atravesados++;
    return choque;
  }

  // Cerca de un astro, la nave viaja con él (si no, con «1 mes/s» los planetas se irían o la arrollarían)
  function seguirReferencia(sistema) {
    let r = null;
    if (!nave.salto) {
      if (sistema && seVe(sistema)) r = sistema;
      else {
        let k = 12; // en radios del astro
        for (const n of nombres) {
          if (n === 'sol' || !seVe(n)) continue;
          const x = nave.pos.distanceTo(centros[n]) / radio(n);
          if (x < k) { k = x; r = n; }
        }
      }
    }
    if (r !== nave.ref) {
      nave.ref = r;
      if (r) refPrevio.copy(centros[r]);
    } else if (r) {
      nave.pos.add(v.subVectors(centros[r], refPrevio));
      refPrevio.copy(centros[r]);
    }
    empujarFuera();
  }

  function mirar(dx, dy) {
    if (nave.salto) return;
    nave.giro = null;
    nave.yaw -= dx * NAVE.sensibilidad;
    nave.pitch = THREE.MathUtils.clamp(nave.pitch - dy * NAVE.sensibilidad, -1.45, 1.45);
    nave.giroRaton += dx;
  }

  function orientarHacia(n) {
    if (!centros[n] || nave.salto) return;
    if (reducido()) { orientarA(centros[n]); nave.giro = null; return; }
    nave.giro = { n, t: 0, yaw: nave.yaw, pitch: nave.pitch };
  }

  function avanzarGiro(dt) {
    const g = nave.giro;
    if (!g) return;
    g.t = Math.min(g.t + dt / GIRO.duracion, 1);
    const k = GIRO.curva(g.t);
    v.copy(centros[g.n]).sub(nave.pos).normalize();
    const yawFin = Math.atan2(-v.x, -v.z);
    const pitchFin = Math.asin(THREE.MathUtils.clamp(v.y, -1, 1));
    let dy = yawFin - g.yaw;
    dy = Math.atan2(Math.sin(dy), Math.cos(dy)); // por el lado más corto
    nave.yaw = g.yaw + dy * k;
    nave.pitch = g.pitch + (pitchFin - g.pitch) * k;
    if (g.t >= 1) nave.giro = null;
  }

  // ---------- Vuelo ----------
  function actualizar(dt, teclas) {
    avanzarGiro(dt);
    cuaternion();
    adelante.set(0, 0, -1).applyQuaternion(qNave);
    derecha.set(1, 0, 0).applyQuaternion(qNave);
    arriba.set(0, 1, 0).applyQuaternion(qNave);
    buscarCercano();
    const dSup = cercano.n ? cercano.d + margen(radio(cercano.n)) : Infinity; // a la superficie

    const az = (teclas.has('KeyW') ? 1 : 0) - (teclas.has('KeyS') ? 1 : 0);
    const ax = (teclas.has('KeyD') ? 1 : 0) - (teclas.has('KeyA') ? 1 : 0);
    const ay = (teclas.has('Space') ? 1 : 0) - (teclas.has('KeyC') ? 1 : 0);
    // Crucero: al llegar junto a un astro (a menos de 1,5 radios de su margen, acercándose) se apaga solo y la nave se para
    if (nave.crucero && cercano.n && cercano.d < radio(cercano.n) * 1.5
      && nave.vel.dot(v.subVectors(centros[cercano.n], nave.pos)) > 0) {
      nave.crucero = false;
      nave.llegada = cercano.n;
    }
    nave.turbo = !nave.crucero && (teclas.has('ShiftLeft') || teclas.has('ShiftRight'));
    let empujeObjetivo;
    if (nave.crucero) {
      // Crucero: avanza solo, cada vez más rápido según se aleja de los astros
      nave.velMax = Math.min(NAVE.crucero, Math.max(dSup * NAVE.cercaCrucero, NAVE.minima));
      velObjetivo.copy(adelante).multiplyScalar(nave.velMax);
      empujeObjetivo = 100;
    } else {
      nave.velMax = Math.min(NAVE.vel, Math.max(dSup * NAVE.cerca, NAVE.minima)) * (nave.turbo ? NAVE.turbo : 1);
      velObjetivo.set(0, 0, 0)
        .addScaledVector(adelante, az * (az < 0 ? 0.5 : 1))
        .addScaledVector(derecha, ax * 0.6)
        .addScaledVector(arriba, ay * 0.6)
        .multiplyScalar(nave.velMax);
      empujeObjetivo = az * (az < 0 ? 50 : 100);
    }

    if (reducido()) {
      nave.vel.copy(velObjetivo);
      nave.empuje = empujeObjetivo;
      nave.roll = 0;
    } else {
      // Inercia suave: acelera y frena poco a poco hacia la velocidad pedida
      const hayEmpuje = nave.crucero || az || ax || ay;
      nave.vel.lerp(velObjetivo, amortiguar(hayEmpuje ? (nave.crucero ? 1.5 : 1.6) : 1.1, dt));
      nave.empuje += (empujeObjetivo - nave.empuje) * amortiguar(8, dt);
      // Alabeo leve al girar o desplazarse de lado
      const ritmo = dt > 0 ? nave.giroRaton / dt : 0;
      const rollObjetivo = THREE.MathUtils.clamp(-ritmo * 0.0005 - nave.vel.dot(derecha) / (nave.velMax || 1) * 0.1, -0.2, 0.2);
      nave.roll += (rollObjetivo - nave.roll) * amortiguar(4, dt);
    }
    nave.giroRaton = 0;

    // Freno automático: hacia el astro más cercano nunca más deprisa de lo que permite la distancia a su margen
    if (cercano.n) {
      v.subVectors(centros[cercano.n], nave.pos).normalize();
      const hacia = nave.vel.dot(v);
      const tope = Math.max(cercano.d * (nave.crucero ? NAVE.cercaCrucero : NAVE.cerca * NAVE.turbo), 0);
      // En crucero se frena entera (sin desviarse del rumbo); en vuelo normal solo lo que va hacia el astro (se puede rozar)
      if (hacia > tope) {
        if (nave.crucero) nave.vel.multiplyScalar(tope / hacia);
        else nave.vel.addScaledVector(v, tope - hacia);
      }
    }
    moverHacia(fin.copy(nave.pos).addScaledVector(nave.vel, dt));
  }

  // ---------- Salto ----------
  // Punto de llegada: a unos radios del objetivo, del lado por el que se llega y algo por encima
  function destinoSalto(n, origen, destino) {
    const c = centros[n];
    destino.subVectors(origen, c);
    if (destino.lengthSq() < 1e-30) destino.set(0, 0.3, 1);
    destino.normalize();
    destino.y += 0.25;
    return destino.normalize().multiplyScalar(radio(n) * SALTO.radios).add(c);
  }
  function saltarA(n) {
    if (!n || !centros[n] || !seVe(n) || nave.salto) return false;
    nave.crucero = false;
    nave.giro = null;
    nave.vel.set(0, 0, 0);
    if (reducido()) {
      // Sin efecto: aparece directamente
      const antes = nave.pos.clone();
      nave.pos.copy(destinoSalto(n, antes, fin));
      empujarFuera();
      orientarA(centros[n]);
      return true;
    }
    nave.salto = { n, t: 0, desde: nave.pos.clone(), yaw: nave.yaw, pitch: nave.pitch, recorrido: 0 };
    return true;
  }
  // Curva de Bézier que sube por encima del plano de las órbitas: así no pasa por el Sol ni por los planetas
  function avanzarSalto(dt) {
    const s = nave.salto;
    s.t = Math.min(s.t + dt / SALTO.duracion, 1);
    const k = SALTO.curva(s.t);
    destinoSalto(s.n, s.desde, fin);
    control.addVectors(s.desde, fin).multiplyScalar(0.5);
    control.y += 0.25 * s.desde.distanceTo(fin);
    const u = 1 - k;
    v.copy(s.desde).multiplyScalar(u * u).addScaledVector(control, 2 * u * k).addScaledVector(fin, k * k);
    const antes = nave.pos.clone();
    const choque = moverHacia(v);
    s.recorrido += antes.distanceTo(nave.pos);
    // Gira hacia el objetivo en la primera parte del salto
    v.copy(centros[s.n]).sub(nave.pos).normalize();
    const g = precisa(Math.min(s.t * 2.5, 1));
    let dy = Math.atan2(-v.x, -v.z) - s.yaw;
    dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    nave.yaw = s.yaw + dy * g;
    nave.pitch = s.pitch + (Math.asin(THREE.MathUtils.clamp(v.y, -1, 1)) - s.pitch) * g;
    nave.roll *= 0.9;
    if (s.t >= 1 || choque) { nave.ultimoSalto = { n: s.n, recorrido: s.recorrido, choque }; nave.salto = null; nave.vel.set(0, 0, 0); }
  }
  const intensidadSalto = () => (nave.salto ? Math.sin(Math.PI * nave.salto.t) : 0);

  // ---------- Cámara ----------
  let camaraSuave = false;
  function colocarCamara(dt) {
    cuaternion();
    const T = tamano();
    if (nave.vista === 'cabina') {
      camara.position.copy(nave.pos);
      camara.quaternion.copy(qNave);
      camaraSuave = false;
    } else {
      // Tercera persona: detrás y un poco por encima; solo el giro se suaviza (a cualquier velocidad la nave queda en su sitio)
      if (!camaraSuave || reducido()) { qCam.copy(qNave); camaraSuave = true; }
      else qCam.slerp(qNave, amortiguar(TERCERA.suavidad, dt));
      desplazamiento.set(0, TERCERA.arriba * T, TERCERA.atras * T).applyQuaternion(qCam);
      camara.position.copy(nave.pos).add(desplazamiento);
      camara.quaternion.copy(qCam);
      // Que la cámara tampoco se meta en un astro
      for (const n of nombres) {
        if (!seVe(n)) continue;
        const m = radio(n) * 1.02;
        v.subVectors(camara.position, centros[n]);
        if (v.lengthSq() < m * m) camara.position.copy(centros[n]).addScaledVector(v.normalize(), m);
      }
    }
    camara.up.set(0, 1, 0);
    camara.updateMatrixWorld();

    const g = modelo.grupo;
    g.position.copy(nave.pos);
    g.quaternion.copy(qNave);
    g.scale.setScalar(T);
    modelo.llama.scale.set(1, 1, 0.25 + Math.max(nave.empuje, 0) / 100 * (nave.crucero ? 1.6 : 1));
  }
  function mostrarModelo(si) { modelo.grupo.visible = si; }

  function ponerEn(p, mirarA) {
    nave.pos.copy(p);
    nave.vel.set(0, 0, 0);
    nave.roll = 0;
    nave.giro = null;
    nave.salto = null;
    nave.ref = null;
    if (mirarA) orientarA(mirarA);
  }
  function parar() {
    nave.vel.set(0, 0, 0); nave.empuje = 0; nave.giro = null; nave.crucero = false; nave.salto = null; nave.turbo = false; nave.ref = null;
  }

  return {
    nave, modelo, superficie, cercano: buscarCercano, orientarA, orientarHacia, mirar, actualizar, seguirReferencia,
    saltarA, avanzarSalto, intensidadSalto, destinoSalto, colocarCamara, mostrarModelo, ponerEn, parar, cuaternion,
  };
}
