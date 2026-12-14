# Bitácora: SPACE QUEST con agente IA

Registro de cada paso del desarrollo con el agente (Claude Code).
Formato de cada entrada: qué se pidió, qué hizo el agente, cómo se comprobó y qué problemas hubo.

## Preparación

### AGENTS.md
- Escrito a partir de la plantilla del profesor y del juego de la práctica 5 de mi compañero de práctica (mismos recursos y mismos requisitos).
- Añadimos obstáculos (asteroides) que no estaban en la práctica 5. Al chocar se vuelve al menú, para mantener solo los dos estados MENU y JUEGO.
- El agente no puede crear imágenes: descargamos una imagen de un asteroide (JPEG con fondo de espacio). Se le quitó el fondo para convertirla en un PNG transparente: `assets/imágenes/asteroide.png`.
- Problema: la nebulosa morada del fondo quedaba unida a la roca y la sombra de la roca era del mismo color que el espacio. Se resolvió separando la roca de la nebulosa y rellenando los huecos. El borde inferior quedó algo ondulado, pero no se nota con el tamaño que tiene en el juego (80x62).

### plan.md
- El agente generó un plan de 13 tareas a partir de AGENTS.md, sin escribir código.
- Cambios que hicimos al plan (explicados también en plan.md):
  1. Dividimos la T11 (crear, mover, dibujar y eliminar asteroides) en dos tareas, para saber dónde está el fallo si algo no funciona.
  2. Cambiamos un criterio "Hecho cuando" que decía "aproximadamente" por uno exacto (número esperado de asteroides en pantalla).

### Skill pygame-expert
- No la encontramos en la carpeta de clase. La creamos copiando el texto exacto del enunciado (SKILL.md y references/checklist.md).
- Antes de instalarla la leímos y la analizamos con SkillSpector: 0 avisos y riesgo 0. Solo contiene instrucciones de texto, sin scripts.
- SkillSpector no arranca en el portátil (Windows lo bloquea con el Control inteligente de aplicaciones), así que el análisis se hizo en la Raspberry Pi.
- Instalada en `.claude/skills/pygame-expert/`.

## Ejecución del plan

### T1: estructura base
- **Qué se pidió:** ventana de 1300x444 con su título, reloj, bucle principal con la variable `estado` y cierre con la X.
- **Qué hizo el agente:** creó main.py con las constantes al principio (ANCHO, ALTO, FPS, TITULO_VENTANA, BLANCO, NEGRO) y un bucle con dos partes: eventos y dibujar. Al salir del bucle se llama a `pygame.quit()`.
- **Comprobación:** `python -m py_compile main.py` sin errores.
- **Problemas:** ninguno.

### T2: cargar los recursos
- **Qué se pidió:** constantes con las rutas de todos los recursos y cargarlos una sola vez antes del bucle, ya escalados.
- **Qué hizo el agente:** añadió las rutas, tamaños de imagen, tamaños de letra y el volumen del motor como constantes. Cargó las 4 imágenes (escaladas), las 3 fuentes y el sonido del motor antes del bucle. Las dos músicas no se cargan aquí, porque `pygame.mixer.music` las carga en el momento de ponerlas (T4).
- **Comprobación:** py_compile sin errores. Prueba de carga: el juego arranca sin errores de archivo no encontrado; las rutas coinciden con assets/ (con la tilde de `imágenes`).
- **Problemas:** ninguno.

### T3: dibujar el menú
- **Qué se pidió:** fondo galaxia_1.png, título "SPACE QUEST" centrado a 90 px y "Press Space To Play" centrado a 300 px.
- **Qué hizo el agente:** preparó los dos textos con `render` una sola vez antes del bucle (no cambian) y los dibuja cuando `estado == "MENU"`. Para centrar usa `(ANCHO - ancho del texto) // 2`. Las alturas 90 y 300 pasaron a constantes (Y_TITULO, Y_TEXTO_EMPEZAR) para no dejar números sueltos.
- **Comprobación:** py_compile sin errores. Captura de pantalla de una ejecución de prueba: se ven el fondo, el título y el texto, centrados y sin cortarse.
- **Problemas:** ninguno.

### T4: música del menú
- **Qué se pidió:** función `poner_musica(ruta)` que carga, pone a volumen 0.5 y repite la música; llamarla una vez con Starstruck.mp3.
- **Qué hizo el agente:** creó la función (el `-1` de `play` significa repetir sin fin) y la llamó una vez antes del bucle. El volumen pasó a la constante VOLUMEN_MUSICA.
- **Comprobación:** py_compile sin errores. En la ejecución de prueba la música se carga una sola vez al arrancar.
- **Problemas:** ninguno.

### T5: cambio de MENU a JUEGO
- **Qué se pidió:** ESPACIO en el menú cambia a JUEGO y pone StarQuest.mp3; otras teclas no hacen nada.
- **Qué hizo el agente:** en el bucle de eventos, si el estado es MENU y se pulsa ESPACIO, cambia `estado` y llama a `poner_musica`. La pantalla de juego se rellenó de negro de forma provisional.
- **Comprobación:** py_compile sin errores. Prueba con teclas simuladas: la "a" no cambia nada; ESPACIO pasa a JUEGO con la música nueva; un segundo ESPACIO durante el juego no recarga la música.
- **Problemas:** ninguno.

### T6: fondo en movimiento
- **Qué se pidió:** galaxia_2.png desplazándose 3 px por fotograma a la izquierda, sin cortes.
- **Qué hizo el agente:** variable `fondo_x` que baja 3 cada fotograma; se dibujan dos copias seguidas (en `fondo_x` y en `fondo_x + 1433`) y, cuando la primera ha salido entera, se le suman 1433 para volver a empezar.
- **Comprobación:** py_compile sin errores. En 2000 fotogramas simulados (más de 30 s) `fondo_x` vuelve a empezar justo al llegar a −1433 y nunca queda hueco.
- **Problemas:** se ve una línea vertical fina donde se juntan las dos copias, porque la imagen no está hecha para repetirse (también pasaba en la práctica 5). No es un fallo del código.

### T7: mover la nave
- **Qué se pidió:** nave de 160x80 en (300, 300) que se mueve 5 px con flechas o WASD, también en diagonal.
- **Qué hizo el agente:** variables `x` e `y`; con `pygame.key.get_pressed()` mira qué teclas están pulsadas en cada fotograma. Cuatro `if` separados (no `elif`), para que dos teclas a la vez sumen las dos direcciones (diagonal).
- **Comprobación:** py_compile sin errores. 10 fotogramas con cada tecla mueven exactamente 50 px; con ↑ y D a la vez cambian `x` e `y`.
- **Problemas:** ninguno.

### T8: límites de la pantalla
- **Qué se pidió:** la nave nunca sale de la ventana.
- **Qué hizo el agente:** cuatro `if` que, si la nave se pasa, la devuelven al borde. El máximo es ANCHO − ANCHO_NAVE y ALTO − ALTO_NAVE, porque `x, y` es la esquina superior izquierda de la imagen.
- **Comprobación:** py_compile sin errores. Empujando contra las esquinas opuestas, la nave se queda en (0, 0) y en (1140, 364); en la captura se ve entera.
- **Problemas:** ninguno.

### T9: sonido del motor
- **Qué se pidió:** el motor suena en un canal propio mientras la nave se mueve, sin superponerse, y se apaga con un fundido de 150 ms.
- **Qué hizo el agente:** variable `moviendo` que se pone a True con cualquier tecla de movimiento. Canal propio `pygame.mixer.Channel(1)`: si está quieto (`get_busy()` es False), empieza el sonido en bucle; al parar, `fadeout(150)`.
- **Comprobación:** py_compile sin errores. Pendiente de comprobar con sonido real al ejecutar el juego (el agente no puede oírlo).
- **Problemas:** ninguno.

### T10: puntos
- **Qué se pidió:** sumar 1 punto por fotograma en movimiento y mostrar "Puntos: N" en (20, 15).
- **Qué hizo el agente:** `puntos += 1` dentro del mismo `if moviendo`. El texto del marcador se crea en cada fotograma porque el número cambia.
- **Comprobación:** py_compile sin errores. Tras 40 fotogramas moviéndose: 40 puntos; tras 40 parado: siguen 40.
- **Problemas:** ninguno.

### T11: crear, mover y dibujar asteroides
- **Qué se pidió:** un asteroide nuevo cada 60 fotogramas, en el borde derecho y a una altura al azar, que avanza 6 px a la izquierda.
- **Qué hizo el agente:** `import random`, lista `asteroides` (cada uno es un `pygame.Rect`) y `contador_asteroides`. Cuando el contador llega a 60, vuelve a 0 y se añade un Rect en `x = ANCHO` con `y = random.randint(0, ALTO - ALTO_ASTEROIDE)`. Un `for` resta 6 a la `x` de cada uno y otro los dibuja.
- **Comprobación:** py_compile sin errores. Aparece un asteroide cada 60 fotogramas, a alturas distintas (captura). Como todavía no se borraban, a los 30 s la lista tenía 29 asteroides: es lo que arregla la T12.
- **Problemas:** los asteroides del juego se parecen a los que ya vienen dibujados en el fondo galaxia_2.png. Se distinguen porque son grises y se mueven más rápido que el fondo.

### T12: eliminar asteroides fuera de pantalla
- **Qué se pidió:** quitar de la lista los asteroides que han salido enteros por la izquierda.
- **Qué hizo el agente:** crea una lista nueva solo con los que tienen `right >= 0` (`right` es el borde derecho del Rect) y sustituye la lista vieja por la nueva. Se hizo así, en vez de borrar dentro del mismo `for`, porque borrar elementos de una lista mientras se recorre puede saltarse algunos.
- **Comprobación:** py_compile sin errores. A los 5, 10, 20 y 30 s de juego hay siempre 3 asteroides en la lista (lo esperado: entre 3 y 5).
- **Problemas:** ninguno.

### T13: choque y vuelta al menú
- **Qué se pidió:** detectar el choque con `colliderect` usando rectángulos reducidos un 20 % y, al chocar, volver al menú con todo reiniciado.
- **Qué hizo el agente:** crea el Rect de la nave y, con `inflate` y números negativos, copias un 20 % más pequeñas de la nave y de cada asteroide. Si alguna pareja se toca (`colliderect`), `choque = True`. Al chocar: estado MENU, música del menú, motor parado, nave a (300, 300), 0 puntos, lista vacía y contador a 0. El 20 % es la constante REDUCCION_CHOQUE.
- **Comprobación:** py_compile sin errores. Con el azar fijado para repetir la prueba, el choque ocurre en el fotograma 384; en la captura de justo antes, el asteroide ya está encima del morro de la nave (choque real, no "a distancia"). Al pulsar ESPACIO otra vez, la partida empieza de cero.
- **Problemas:** ninguno.

### T14: revisión final
- **Qué se pidió:** comprobar main.py contra todos los requisitos de AGENTS.md y probar una partida completa.
- **Qué hizo el agente:** repasó los requisitos uno a uno: todos se cumplen. Constantes juntas al principio, recursos cargados antes del bucle, nombres en español con PEP 8. Corrigió un comentario que decía "Dibujar" en un bloque que también actualiza.
- **Comprobación:** py_compile sin errores. Partida completa simulada (menú → jugar → chocar → menú → jugar otra vez → cerrar) sin errores.
- **Problemas detectados (se dejan para la revisión con la skill):**
  - La fuente pixelart.ttf no tiene el símbolo ":" y en el marcador sale un cuadradito en su lugar ("Puntos▯120"). Ya pasaba en la práctica 5.
  - Actualizar y dibujar están mezclados dentro del mismo bloque de cada estado.
- **Pendiente de comprobar por nosotros al ejecutar el juego:** que se oigan bien la música, el motor y su fundido (el agente no puede oír).

## Revisión con la skill pygame-expert (Parte 4)

### La revisión
- Prompt usado: el del enunciado ("Revisa el código del juego y dime qué se puede mejorar. No modifiques ningún archivo. Al terminar, dime qué skills has utilizado.").
- Se lanzó Claude Code dentro de la carpeta del proyecto. **El agente cargó la skill pygame-expert por su cuenta** (lo dijo al terminar) y siguió su checklist.
- Problema: no creó revision.md, porque el prompt decía "no modifiques ningún archivo" y la skill dice "escribe revision.md"; el agente obedeció al prompt. Se le pidió en un segundo mensaje que escribiera revision.md y que no tocara nada más.
- Comprobamos con un hash (huella del archivo) que main.py no había cambiado durante la revisión.
- Encontró 14 posibles mejoras. **No detectó** que en el marcador salía un cuadradito en lugar de ":": no puede ver la pantalla. Lo vimos nosotros en una captura.

### Decisiones sobre revision.md
Criterio: el código tiene que ser lo más sencillo posible, porque tenemos que saber explicarlo entero en clase.

| Nº | Decisión | Por qué |
|---|---|---|
| 1 | Aceptada (T15) | Era un fallo real: pegado a un borde se sumaban puntos sin moverse. Se arregla con 2 líneas. |
| 2 | Aceptada (T16) | Solo es añadir `.convert()` / `.convert_alpha()` al cargar. |
| 3 | Aceptada con cambio (T17) | En vez de cambiar las 9 rutas con `os.path.join`, una sola línea `os.chdir(...)` al principio. Mismo resultado, más fácil. Evita que la demo falle si se ejecuta desde otra carpeta. |
| 4 | Rechazada | `try/except` es un concepto más; el error de pygame ya dice qué archivo falta. |
| 5 | Aceptada (se arregla con la T18) | Al separar actualizar y dibujar desaparece sola. |
| 6 | Rechazada | Dura 150 ms y casi no se nota; arreglarlo complica el código. |
| 7 | Aceptada (T20) | Una línea (`break`). |
| 8 | Rechazada | `Channel(1)` se entiende bien con el comentario que tiene. |
| 9 | Rechazada | El enunciado usa "MENU" y "JUEGO" tal cual; con constantes se lee peor. |
| 10 | Rechazada | La función necesitaría `global`, que todavía no hemos visto y cuesta explicar. |
| 11 | Aceptada (T20) | Borrar una línea que no se usa. |
| 12 | Rechazada | No hace daño y deja claro que se usa sonido. |
| 13 | Rechazada | Partir esas líneas las haría más difíciles de leer. |
| 14 | Aceptada (T18) | Es la regla principal de la skill: eventos → actualizar → dibujar. |
| Propia | Aceptada (T19) | El marcador sin ":" (la fuente no tiene ese símbolo). |

### T15: puntos solo con movimiento real
- **Qué hizo el agente:** guarda `x_anterior` e `y_anterior` antes de mover; después de los límites, `moviendo = x != x_anterior or y != y_anterior`. Desaparecieron los cuatro `moviendo = True`, así que el código queda más corto.
- **Comprobación:** py_compile sin errores. Pegada al borde izquierdo con ← pulsada, los puntos se quedan en 60; con ← y → a la vez, tampoco suben; hacia la derecha vuelven a subir.
- **Problemas:** ninguno.

### T16: convert() y convert_alpha()
- **Qué hizo el agente:** `.convert()` en los dos fondos y `.convert_alpha()` en la nave y el asteroide (tienen transparencia).
- **Comprobación:** py_compile sin errores; las capturas se ven igual y la nave y los asteroides siguen sin fondo.
- **Problemas:** ninguno.

### T17: encontrar assets/ desde cualquier carpeta
- **Qué hizo el agente:** `import os` y una línea al principio: `os.chdir(os.path.dirname(os.path.abspath(__file__)))`. `__file__` es la ruta de main.py; la línea hace que el programa "se coloque" en su carpeta.
- **Comprobación:** py_compile sin errores. Ejecutado como `python juego_agente/main.py` desde la carpeta superior, arranca sin FileNotFoundError.
- **Problemas:** ninguno.

### T18: eventos → actualizar → dibujar
- **Qué hizo el agente:** el bucle queda en tres fases: 1. eventos; 2. actualizar (solo si `estado == "JUEGO"`: nave, límites, motor, puntos, asteroides, choque y posición del fondo); 3. dibujar la pantalla del estado actual. Todos los `blit` están en la fase 3.
- **Comprobación:** py_compile sin errores. La partida de prueba da exactamente los mismos números que antes del cambio (mismo fotograma de choque, mismas posiciones y puntos). En la captura de justo después del choque ya se ve el menú: el fotograma de más (nº 5) ha desaparecido. 0 `blit` en la fase de actualizar.
- **Problemas:** ninguno.

### T19: marcador sin ":"
- **Qué hizo el agente:** el texto pasa a ser "Puntos " + número. Se cambió también el requisito en AGENTS.md.
- **Comprobación:** py_compile sin errores; en la captura se lee "Puntos 37" sin cuadradito.
- **Problemas:** ninguno.

### T20: limpiezas
- **Qué hizo el agente:** borró la constante `NEGRO` (no se usaba desde que el juego tiene fondo) y añadió `break` al encontrar un choque.
- **Comprobación:** py_compile sin errores; `NEGRO` ya no aparece en main.py; el choque sigue ocurriendo en el mismo fotograma.
- **Problemas:** ninguno.

### Estado final
- Las 20 tareas de plan.md están marcadas con [x].
- El juego cumple todos los requisitos de AGENTS.md, con las mejoras aplicadas.
- **Pendiente de comprobar por nosotros:** jugar con sonido real (música, motor y fundido) y probar la demo en el ordenador de clase.
