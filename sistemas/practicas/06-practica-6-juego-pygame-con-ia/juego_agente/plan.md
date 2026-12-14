# Plan de desarrollo: SPACE QUEST

Plan generado a partir de AGENTS.md. Se ejecuta una tarea cada vez, en orden.
Después de cada tarea: `python -m py_compile main.py` sin errores, criterio "Hecho cuando" cumplido y entrada en bitacora.md.

## Cambios hechos al plan (revisión antes de ejecutarlo)

1. **La T11 se ha dividido en dos (T11 y T12).** El agente había puesto en una sola tarea crear, mover, dibujar y eliminar los asteroides. Si algo fallaba, no sabríamos en qué parte. Ahora la T11 crea, mueve y dibuja, y la T12 solo elimina los que salen de la pantalla. Las tareas siguientes pasan a ser T13 y T14.
2. **Criterio "Hecho cuando" más exacto.** El agente había escrito "aproximadamente un asteroide por segundo" y "no crece sin parar", que no se puede comprobar con seguridad. Ahora dice "un asteroide nuevo cada segundo" y da el número esperado de asteroides en pantalla (entre 3 y 5), calculado a partir del ancho de la ventana y la velocidad.

## Base del juego

- [x] T1: crear la estructura base de main.py: importar pygame, inicializar pygame y el mezclador, definir las constantes generales (ANCHO = 1300, ALTO = 444, FPS = 60, título de la ventana, color blanco), crear la ventana y el reloj, y escribir el bucle principal vacío con la variable `estado = "MENU"`, el cierre con la X y `pygame.quit()` al final.
    - Archivos: main.py (nuevo), bitacora.md (nuevo)
    - Hecho cuando: py_compile no da errores; al ejecutar `python main.py` se abre una ventana negra de 1300x444 con el título "Práctica 6 - Juego PyGame" y se cierra con la X sin mensajes de error en la terminal.

- [x] T2: añadir las constantes con las rutas de todos los recursos que se usan (galaxia_1.png, galaxia_2.png, nave.png, asteroide.png, Matcha Style.ttf, pixelart.ttf, Starstruck.mp3, StarQuest.mp3, SpaceShipSound.wav) y cargarlos una sola vez antes del bucle: imágenes escaladas a su tamaño (fondo del menú a 1300x444, fondo del juego a 1433x444, nave a 160x80, asteroide a 80x62), las tres fuentes con su tamaño (90, 40 y 30) y el sonido del motor a volumen 0.4.
    - Archivos: main.py, bitacora.md
    - Hecho cuando: py_compile no da errores; todas las rutas coinciden exactamente con los nombres de assets/ (incluida la tilde de `imágenes`); al ejecutar el juego no aparece ningún error de archivo no encontrado; ninguna carga está dentro del bucle.

## Menú (estado MENU)

- [x] T3: dibujar la pantalla de menú cuando `estado == "MENU"`: fondo galaxia_1.png, título "SPACE QUEST" (Matcha Style, 90, blanco) centrado en horizontal a 90 px del borde superior, y texto "Press Space To Play" (pixelart, 40, blanco) centrado en horizontal a 300 px del borde superior.
    - Archivos: main.py, bitacora.md
    - Hecho cuando: py_compile no da errores; al ejecutar el juego se ve el fondo de galaxia, el título y el texto, los dos centrados y sin cortarse.

- [x] T4: crear la función `poner_musica(ruta)` que carga una música, la pone a volumen 0.5 y la reproduce en bucle; llamarla una vez antes del bucle con Starstruck.mp3.
    - Archivos: main.py, bitacora.md
    - Hecho cuando: py_compile no da errores; al abrir el juego suena Starstruck.mp3 y, cuando termina, vuelve a empezar; la función no se llama dentro del bucle en cada vuelta.

## Cambio entre estados

- [x] T5: en el bucle de eventos, si `estado == "MENU"` y se pulsa ESPACIO, cambiar `estado` a `"JUEGO"` y llamar a `poner_musica` con StarQuest.mp3. Mientras no haya juego, la pantalla JUEGO se rellena de negro para poder comprobar el cambio.
    - Archivos: main.py, bitacora.md
    - Hecho cuando: py_compile no da errores; al pulsar ESPACIO la pantalla cambia y la música pasa a StarQuest.mp3; pulsar cualquier otra tecla en el menú no hace nada; volver a pulsar ESPACIO durante el juego no reinicia la música.

## Juego (estado JUEGO)

- [x] T6: dibujar el fondo galaxia_2.png desplazándose 3 px por fotograma hacia la izquierda, con dos copias seguidas, y reiniciar la posición cuando la primera copia ha salido entera.
    - Archivos: main.py, bitacora.md
    - Hecho cuando: py_compile no da errores; en la pantalla de juego el fondo se mueve hacia la izquierda de forma continua, sin huecos negros ni saltos, durante al menos 30 segundos.

- [x] T7: dibujar la nave (160x80) en la posición inicial (300, 300) y moverla 5 px por fotograma con las flechas o con WASD, también en diagonal.
    - Archivos: main.py, bitacora.md
    - Hecho cuando: py_compile no da errores; la nave aparece encima del fondo, se mueve en las 4 direcciones con flechas y con WASD, y en diagonal al pulsar dos teclas a la vez.

- [x] T8: limitar la posición de la nave para que nunca salga de la ventana: x entre 0 y ANCHO − ancho de la nave; y entre 0 y ALTO − alto de la nave.
    - Archivos: main.py, bitacora.md
    - Hecho cuando: py_compile no da errores; al empujar la nave contra cada uno de los 4 bordes y contra las 4 esquinas, se queda siempre entera dentro de la ventana.

- [x] T9: reproducir el sonido del motor (SpaceShipSound.wav, volumen 0.4) en un canal propio mientras la nave se mueve, sin que se superponga, y apagarlo con un fundido de 150 ms al soltar las teclas.
    - Archivos: main.py, bitacora.md
    - Hecho cuando: py_compile no da errores; el motor suena solo mientras hay una tecla de movimiento pulsada, no se acumulan varios sonidos, se apaga suavemente al soltar y la música sigue sonando a la vez.

- [x] T10: añadir la variable `puntos`, sumar 1 por cada fotograma en que la nave se mueve y dibujar el marcador "Puntos: N" (pixelart, 30, blanco) en (20, 15).
    - Archivos: main.py, bitacora.md
    - Hecho cuando: py_compile no da errores; el marcador se ve arriba a la izquierda, encima del fondo; sube mientras la nave se mueve y se queda quieto cuando está parada.

## Obstáculos (estado JUEGO)

- [x] T11: añadir las constantes de los asteroides (cada cuántos fotogramas aparecen = 60, velocidad = 6), una lista de asteroides (`pygame.Rect`) y un contador de fotogramas; cada 60 fotogramas crear un asteroide en x = ANCHO y a una altura aleatoria entre 0 y ALTO − alto del asteroide (con `random`); moverlos 6 px a la izquierda y dibujarlos.
    - Archivos: main.py, bitacora.md
    - Hecho cuando: py_compile no da errores; en el juego aparece un asteroide nuevo cada segundo por la derecha, a alturas distintas, y cruza la pantalla hacia la izquierda.

- [x] T12: eliminar de la lista los asteroides que han salido enteros por el borde izquierdo (su lado derecho, `right`, es menor que 0).
    - Archivos: main.py, bitacora.md
    - Hecho cuando: py_compile no da errores; con un `print(len(asteroides))` temporal, tras 30 segundos de juego el número se mantiene estable (entre 3 y 5 con 1300 px de ancho, 6 px por fotograma y uno por segundo) en vez de crecer sin parar; después se quita el `print`.

- [x] T13: detectar el choque entre la nave y cada asteroide con `colliderect`, usando copias de los dos rectángulos reducidas un 20 % con `inflate`; al chocar, volver a `"MENU"`, poner la música del menú, parar el motor, devolver la nave a (300, 300), poner los puntos a 0, vaciar la lista de asteroides y reiniciar el contador.
    - Archivos: main.py, bitacora.md
    - Hecho cuando: py_compile no da errores; al chocar se vuelve al menú con su música; el choque solo ocurre cuando las imágenes se tocan de verdad (no al pasar cerca); al pulsar ESPACIO otra vez, la partida empieza de cero (nave en su sitio, 0 puntos, sin asteroides).

## Revisión final

- [x] T14: revisar main.py completo contra todos los requisitos de AGENTS.md (menú, juego, obstáculos y reglas): constantes juntas al principio, sin números "mágicos", recursos cargados fuera del bucle, nombres en español siguiendo PEP 8 y comentarios donde haga falta. Corregir lo que no se cumpla y completar bitacora.md.
    - Archivos: main.py, bitacora.md
    - Hecho cuando: py_compile no da errores; todos los requisitos de AGENTS.md están marcados como comprobados en la entrada de bitacora.md de esta tarea; una partida completa (menú → jugar → chocar → menú → jugar otra vez) funciona sin errores en la terminal.

## Mejoras de la revisión con la skill pygame-expert (Parte 4)

Mejoras aceptadas de revision.md (el porqué de cada decisión está en bitacora.md).

- [x] T15: sumar puntos y hacer sonar el motor solo cuando la nave se mueve de verdad (mejora nº 1): guardar `x` e `y` antes de mover y, después de aplicar los límites, `moviendo` es True solo si alguna ha cambiado.
    - Archivos: main.py, bitacora.md
    - Hecho cuando: py_compile no da errores; con la nave pegada al borde izquierdo y ← pulsada, los puntos no suben y el motor no suena; con ← y → a la vez, tampoco.

- [x] T16: cargar las imágenes con `.convert()` (fondos) y `.convert_alpha()` (nave y asteroide) (mejora nº 2).
    - Archivos: main.py, bitacora.md
    - Hecho cuando: py_compile no da errores; el juego se ve igual que antes y la nave y los asteroides siguen sin fondo.

- [x] T17: que el juego encuentre assets/ aunque se ejecute desde otra carpeta (mejora nº 3), con una sola línea al principio que cambia la carpeta de trabajo a la de main.py (`os.chdir`).
    - Archivos: main.py, bitacora.md
    - Hecho cuando: py_compile no da errores; `python juego_agente/main.py` ejecutado desde la carpeta superior arranca sin FileNotFoundError.

- [x] T18: separar el bucle principal en tres fases: 1. eventos, 2. actualizar (solo en JUEGO: mover, motor, puntos, asteroides, choque y fondo) y 3. dibujar (la pantalla del estado actual) (mejoras nº 14 y nº 5).
    - Archivos: main.py, bitacora.md
    - Hecho cuando: py_compile no da errores; ningún `blit` queda en la fase de actualizar; el juego funciona igual (menú, juego, choque y vuelta al menú) y, al chocar, ya no se dibuja un fotograma de partida antes del menú.

- [x] T19: que el marcador se vea bien. La fuente pixelart.ttf no tiene el símbolo ":" (sale un cuadradito), así que el texto pasa a ser "Puntos N" (mejora propia, no la detectó la skill porque el agente no ve la pantalla). Actualizar también el requisito en AGENTS.md.
    - Archivos: main.py, AGENTS.md, bitacora.md
    - Hecho cuando: py_compile no da errores; en una captura del juego el marcador se lee "Puntos 120" sin ningún cuadradito.

- [x] T20: limpiezas pequeñas: borrar la constante `NEGRO`, que no se usa (nº 11), y salir del bucle de choques con `break` en cuanto se encuentra uno (nº 7).
    - Archivos: main.py, bitacora.md
    - Hecho cuando: py_compile no da errores; `NEGRO` ya no aparece en main.py; el choque sigue funcionando igual.
