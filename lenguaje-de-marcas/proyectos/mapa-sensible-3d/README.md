# Mapa sensible 3D del sistema solar

Web en 3D del sistema solar: el Sol, los ocho planetas, lunas principales, Plutón, Ceres, el cometa Halley, tres sondas (Voyager 1, Voyager 2 y New Horizons) y el cinturón de asteroides.

Es la **tercera versión** del ejercicio «Mapa sensible» de la asignatura Lenguaje de Marcas (1.º DAW). Las otras dos son la versión que hice a mano y una versión hecha con IA en 2D. Esta la ha programado una IA (Claude) siguiendo un plan por bloques que preparé yo: en cada bloque Claude hacía una parte, la probaba con pruebas automáticas y yo la revisaba.

Hecha con HTML, CSS y JavaScript (módulos, sin compilación) y [Three.js](https://threejs.org/).

## Qué se puede hacer

- **Explorar:** arrastrar para girar la cámara, rueda para acercarse, clic en un astro para abrir su ficha y doble clic para centrarlo.
- **Fichas:** descripción, tabla de datos y curiosidades de cada astro, con sus fuentes.
- **Sistemas de lunas:** «Entrar en su sistema» en Marte, Júpiter, Saturno, Urano, Neptuno y Plutón para ver sus lunas de cerca.
- **Modos de tiempo:** Visual (cada astro a un ritmo pensado para verse), Ahora (posición real en este momento), 1 día/s, 1 mes/s, 1 año/s y Pausa.
- **Escalas:** comprimida (para que todo quepa) y real (distancias y tamaños de verdad; Ceres, Halley y las sondas llevan un tamaño simbólico porque no hay radio en las fuentes o son diminutas).
- **Nave:** pilotar por el sistema solar, con cabina, radar, crucero y salto al objetivo.
- **Cinturón de asteroides:** 63 977 asteroides reales.

### Teclas de la nave

| Tecla | Acción |
|---|---|
| W / S | empuje adelante / atrás |
| A / D | moverse a los lados |
| Espacio / C | subir / bajar |
| Ratón | orientar (clic para capturarlo) |
| Shift | turbo |
| X | crucero |
| J | salto al objetivo |
| V | vista (cabina o tercera persona) |
| F | ficha del objetivo |
| Esc | soltar el ratón · salir de la nave |

## Cómo abrirla

Hace falta un **servidor local**: con doble clic en `index.html` el navegador no carga los módulos de JavaScript. Por ejemplo, en la carpeta del proyecto:

```
python -m http.server
```

y luego abrir <http://localhost:8000> en el navegador.

## Qué es real y qué no

**Real:**
- Posiciones de los planetas: método de JPL/NASA «Approximate Positions of the Planets» (válido de 1800 a 2050; fuera de ese rango la web avisa).
- Plutón, Ceres, Halley y las sondas: datos de JPL Horizons.
- Datos de las fichas: hojas de datos de la NASA (NSSDCA) y JPL.
- Cinturón: asteroides reales de la NASA/JPL Small-Body Database (los de magnitud H < 15), movidos con sus elementos orbitales (sin perturbaciones).

**Visual o aproximado:**
- El modo **Visual** no es real: cada astro sigue su órbita, pero a un ritmo elegido para que se vea moverse.
- El **giro** de los astros sobre sí mismos va en el sentido real, pero a una velocidad pensada para verse.
- La **escala comprimida** cambia distancias y tamaños para que todo quepa en la pantalla.
- Las **lunas dentro de su sistema** se colocan con una distancia y un tamaño que no están a escala, y su posición en la órbita es aproximada.
- Las **lunas** (salvo la de la Tierra), los **planetas enanos**, Halley y las sondas no tienen texturas de mapas reales: sus tonos están hechos con código.
- Detalles como las nubes de la Tierra, las bandas de Júpiter o la cola de Halley son efectos visuales.

## Créditos y licencias

- **Texturas:** [Solar System Scope](https://www.solarsystemscope.com/textures/), licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- **Motor 3D:** [Three.js](https://threejs.org/), licencia MIT.
- **Fuentes:** IBM Plex Sans e IBM Plex Mono, licencia SIL OFL.
- **Datos y posiciones:** NASA/JPL ([Approximate Positions of the Planets](https://ssd.jpl.nasa.gov/planets/approx_pos.html), [Horizons](https://ssd.jpl.nasa.gov/horizons/), [Small-Body Database](https://ssd.jpl.nasa.gov/tools/sbdb_query.html)) y las [hojas de datos de la NASA](https://nssdc.gsfc.nasa.gov/planetary/factsheet/).
