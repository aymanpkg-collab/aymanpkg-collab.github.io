# AGENTS.md

## Proyecto
"SPACE QUEST" es un juego en pygame en el que el jugador pilota una nave espacial sobre un fondo de galaxia que se desplaza sin parar.
El juego tiene dos pantallas, controladas por la variable `estado`, que solo puede valer `"MENU"` o `"JUEGO"`:
- `MENU`: pantalla de inicio con una imagen de galaxia, el título del juego, un texto que indica cómo empezar y música de fondo.
- `JUEGO`: la nave se mueve con el teclado, el fondo avanza hacia la izquierda, suena el motor al moverse y un marcador suma puntos. Desde la derecha llegan asteroides que hay que esquivar.
El juego empieza en `MENU` y pasa a `JUEGO` al pulsar ESPACIO. Si la nave choca con un asteroide, la partida termina y se vuelve a `MENU`.

## Requisitos
### Menú (estado MENU)
- Ventana de 1300x444 píxeles con el título "Práctica 6 - Juego PyGame". <!-- La plantilla pone 800x600; usamos 1300x444 porque es el tamaño del juego de la práctica 5 en el que nos basamos. -->
- El juego se ejecuta a 60 FPS, limitados con `pygame.time.Clock`.
- El fondo es `assets/imágenes/galaxia_1.png`, escalado al tamaño de la ventana.
- El título "SPACE QUEST" usa la fuente `assets/fuentes/Matcha Style.ttf` a tamaño 90, en color blanco, centrado en horizontal y a 90 px del borde superior.
- El texto "Press Space To Play" usa la fuente `assets/fuentes/pixelart.ttf` a tamaño 40, en color blanco, centrado en horizontal y a 300 px del borde superior.
- Suena en bucle la música `assets/sonidos/Starstruck.mp3` a volumen 0.5.
- Al pulsar ESPACIO, `estado` cambia a `"JUEGO"`. Cualquier otra tecla no hace nada.
- La ventana se cierra con la X sin errores.

### Juego (estado JUEGO)
- Al entrar en `JUEGO`, la música cambia a `assets/sonidos/StarQuest.mp3` en bucle, a volumen 0.5. La música se carga una sola vez al cambiar de estado, nunca en cada vuelta del bucle.
- El fondo es `assets/imágenes/galaxia_2.png`, escalado a 1433x444, y se desplaza 3 px por fotograma hacia la izquierda. Se dibujan dos copias seguidas para que el desplazamiento sea continuo y no se vea ningún corte.
- La nave es `assets/imágenes/nave.png`, escalada a 160x80, y empieza en la posición (300, 300).
- La nave se mueve 5 px por fotograma con las flechas o con WASD, también en diagonal si se pulsan dos teclas.
- La nave nunca sale de la ventana, ni siquiera en parte: x entre 0 y ANCHO − ancho de la nave; y entre 0 y ALTO − alto de la nave.
- Mientras se mueve la nave, suena en bucle `assets/sonidos/SpaceShipSound.wav` a volumen 0.4, en un canal propio para que no se mezcle con la música. Al soltar las teclas se apaga con un fundido de 150 ms. El sonido nunca se superpone consigo mismo.
- El marcador "Puntos N" (sin dos puntos: la fuente pixelart.ttf no tiene el símbolo ":") usa `assets/fuentes/pixelart.ttf` a tamaño 30, en blanco, en la esquina superior izquierda (20, 15). Suma 1 punto por cada fotograma en que la nave se mueve.
- La ventana se cierra con la X sin errores.

### Obstáculos (estado JUEGO)
- Los asteroides usan `assets/imágenes/asteroide.png`, escalado a 80x62 (mantiene la proporción de la imagen original, 659x509).
- Los asteroides se guardan en una lista. Cada asteroide es un `pygame.Rect`.
- Aparece un asteroide nuevo cada 60 fotogramas (1 segundo a 60 FPS), justo fuera del borde derecho (x = ANCHO) y a una altura aleatoria entre 0 y ALTO − alto del asteroide (con el módulo `random`).
- Cada asteroide avanza 6 px por fotograma hacia la izquierda. Cuando sale entero por el borde izquierdo, se elimina de la lista.
- La frecuencia de aparición y la velocidad de los asteroides son constantes al principio de main.py, para poder ajustarlas al probar el juego.
- Choque: se comprueba con `colliderect` entre el rectángulo de la nave y el de cada asteroide. Los dos rectángulos se reducen un 20 % (con `inflate`) solo para esta comprobación, porque las imágenes tienen bordes transparentes y, si no, chocarían sin tocarse.
- Al chocar: `estado` vuelve a `"MENU"`, suena otra vez la música del menú, se para el sonido del motor, la nave vuelve a (300, 300), los puntos vuelven a 0 y la lista de asteroides se vacía. Así, al pulsar ESPACIO, la partida empieza de cero.

## Tecnologías
- Python 3 y pygame. No instalar otras librerías.

## Estructura
- main.py: todo el juego (constantes, carga de recursos, bucle principal y cambio entre estados).
- AGENTS.md: este archivo, con el contexto y las reglas.
- plan.md: plan de tareas del agente.
- bitacora.md: registro de cada tarea (qué se pidió, qué hizo el agente, problemas y cómo se resolvieron).
- revision.md: revisión del código hecha con la skill pygame-expert.
- assets/: recursos del juego. No crear, renombrar ni borrar archivos de esta carpeta. Contiene:
  - fuentes/: `Matcha Style.ttf`, `pixelart.ttf`
  - imágenes/: `galaxia_1.png`, `galaxia_2.png`, `nave.png`, `asteroide.png` (fondo transparente, 659x509)
  - sonidos/: `Starstruck.mp3`, `StarQuest.mp3`, `SpaceShipSound.wav`, `adventure.mp3`, `DeepDarkCosmos.mp3`, `EpicAdventure.mp3`, `ExploringCosmos.mp3`
  - Atención: la carpeta se llama `imágenes`, con tilde. Las rutas deben escribirse exactamente así.

## Comandos
- Ejecutar el juego: python main.py
- Comprobar la sintaxis: python -m py_compile main.py

## Forma de trabajar
1. Lee plan.md y localiza la primera tarea pendiente (- [ ]).
2. Antes de cambiar nada, explica qué vas a hacer y qué archivos se verán afectados.
3. Realiza solo los cambios necesarios para esa tarea. No modifiques otros archivos ni elimines
código sin justificarlo.
4. Comprueba la tarea: py_compile debe terminar sin errores (y pytest, si hay tests) y debe cumplirse el criterio
"Hecho cuando" de plan.md.
5. Si el criterio "Hecho cuando" requiere ver o jugar el juego, no puedes comprobarlo tú:
explícame qué debo probar al ejecutar python main.py y espera mi confirmación.
6. Si hay errores, corrígelos antes de dar la tarea por terminada.
7. Marca la tarea como completada cambiando - [ ] por - [x].
8. Detente, resume los cambios realizados y espera confirmación antes de pasar a la siguiente
tarea.

## Reglas
- No puedes ver la ventana ni oír los sonidos: cuando una tarea dependa de ello, dime qué tengo que comprobar al ejecutar el juego.
- Usa solo los archivos que hay en assets/. No inventes nombres de archivos.
- Responde y comenta el código en español. Usa nombres de variables y funciones en español y siguiendo PEP 8 (minúsculas_con_guiones_bajos; constantes en MAYÚSCULAS).
- Todas las constantes (tamaño de ventana, FPS, velocidades, colores, volúmenes y rutas) van juntas al principio de main.py. No uses números "mágicos" sueltos en el código.
- Carga imágenes, sonidos y fuentes una sola vez, antes del bucle principal; nunca dentro de él.
- Explica cada cambio de forma sencilla, pensando en estudiantes de 1.º de DAW: tenemos que saber explicar en clase todo el código.
- Después de cada tarea, añade una entrada en bitacora.md con: tarea, qué has hecho, problemas encontrados y cómo se han resuelto.
