# Áreas de figuras planas — Versión generada con IA

> **Esta versión ha sido generada con inteligencia artificial**, tanto el **código** (HTML, CSS y JavaScript) como las **imágenes** (SVG).
> Se entrega como versión adicional a la versión hecha a mano, que está en la carpeta superior (`../index.html` y `../areas-botones.html`).

## Herramienta utilizada

- **Claude Code** (asistente de programación de Anthropic), con el modelo **Claude Opus 5.5**.
- Fecha de generación: 18/10/2026.
- Las imágenes no se han descargado de internet: son archivos SVG (dibujos escritos en código) generados por la IA.

## Cómo abrirla

No hace falta instalar nada ni usar un servidor:

1. Abre la carpeta `version-ia`.
2. Haz doble clic en:
   - `areas.html` → todas las figuras en una página, con índice y enlaces para volver.
   - `areas-botones.html` → un botón por figura; al pulsarlo se muestra su sección (con `innerHTML`). El botón **Borrar** la oculta.

## Contenido de la carpeta

| Archivo | Para qué sirve |
|---|---|
| `areas.html` | Página 1: índice con anclas y una sección por figura. |
| `areas-botones.html` | Página 2: botones que insertan cada sección con `innerHTML`. |
| `js/calculos.js` | Funciones de cálculo de las 9 figuras y validación de datos (compartido por las dos páginas). |
| `css/estilos.css` | Estilos compartidos. |
| `img/*.svg` | Una imagen por figura con sus medidas marcadas. |

## Figuras y fórmulas

| Figura | Fórmula |
|---|---|
| Rectángulo | base × altura |
| Triángulo | (base × altura) / 2 |
| Rombo | (diagonal mayor × diagonal menor) / 2 |
| Cuadrado | lado × lado |
| Paralelogramo | base × altura |
| Trapecio | ((base mayor + base menor) × altura) / 2 |
| Romboide | base × altura |
| Polígono regular | (perímetro × apotema) / 2 |
| Círculo | π × radio × radio (`Math.PI`) |

## Comportamiento

- Los datos se convierten a número con `Number()` antes de calcular.
- Si un dato está vacío, no es un número o es negativo, se muestra un mensaje de error en lugar de `NaN`.
- Los resultados se redondean a 2 decimales (`toFixed(2)`).
