# Revisión del código de SPACE QUEST

- Archivo revisado: `main.py`
- Herramienta: skill `pygame-expert`, con la lista de `references/checklist.md`
- Fecha: 25/11/2026

## Tabla de revisión

| Nº | Archivo y línea | Problema | Gravedad (alta/media/baja) | Propuesta de mejora |
|---|---|---|---|---|
| 1 | main.py:160-161 | Se suman puntos aunque la nave no se mueva de verdad. Pasa si empujas contra un borde o si pulsas ← y → a la vez. | Media | Guardar la posición antes de mover y sumar puntos solo si ha cambiado después de aplicar los límites. |
| 2 | main.py:68-78 | Las imágenes se cargan sin `convert()` ni `convert_alpha()`. | Media | Usar `.convert()` en los fondos y `.convert_alpha()` en la nave y el asteroide, que tienen transparencia. |
| 3 | main.py:14-22 | Las rutas son relativas a la carpeta desde la que se ejecuta el juego, no a la de `main.py`. | Media | Crear las rutas a partir de la carpeta de `main.py`, con `os.path.dirname(__file__)`. |
| 4 | main.py:68-84 | Si falta un recurso, el error que sale cuesta de entender. | Baja | Envolver la carga en `try/except FileNotFoundError` y mostrar qué archivo falta. |
| 5 | main.py:199-217 | Cuando la nave choca, el juego dibuja todavía un fotograma de partida, ya con la nave en (300, 300). Después aparece el menú. | Baja | Dibujar la partida solo si no ha habido choque, o dejar el dibujo para después de comprobar el estado. |
| 6 | main.py:160-166 | Si la nave vuelve a moverse mientras el motor se está apagando, `get_busy()` sigue siendo `True`. El sonido termina de apagarse aunque la nave se mueva y vuelve a sonar un poco después. | Baja | Es un fallo pequeño. Para comprobar si se nota: moverse, soltar y volver a moverse muy rápido. |
| 7 | main.py:193-196 | El bucle de choques sigue recorriendo asteroides después de encontrar uno. | Baja | Añadir `break` en cuanto `choque = True`. |
| 8 | main.py:87 | El `1` de `Channel(1)` es un número mágico. | Baja | Crear una constante, por ejemplo `CANAL_MOTOR = 1`. |
| 9 | main.py:103, 121, 126, 200 | Los estados se escriben como textos sueltos. Si se escribe `"MENÚ"` por error, el juego no avisa. | Baja | Usar constantes: `ESTADO_MENU = "MENU"` y `ESTADO_JUEGO = "JUEGO"`. |
| 10 | main.py:103-110 y 202-207 | La partida se pone a cero en dos sitios con el mismo código: al principio y al chocar. | Baja | Agrupar ese código en una función `reiniciar_partida()`. |
| 11 | main.py:11 | La constante `NEGRO` no se usa en ningún sitio. | Baja | Borrarla o usarla. |
| 12 | main.py:61 | `pygame.mixer.init()` sobra, porque `pygame.init()` ya prepara el sonido. | Baja | Se puede quitar. No hace daño, pero conviene saber que está repetido. |
| 13 | main.py:121, 191, 194 | Estas líneas tienen más de 79 caracteres, el máximo que recomienda PEP 8. | Baja | Partirlas en varias líneas o guardar partes del cálculo en variables. |
| 14 | main.py:126-221 | Las fases de actualizar y dibujar están mezcladas dentro de cada estado. | Baja | Separarlas en dos bloques, «2. Actualizar» y «3. Dibujar», como pide la skill. |

## Por qué son problemas (explicado sencillo)

### 1. Puntos con trampa
La variable `moviendo` se pone a `True` en cuanto se pulsa una tecla, aunque luego los límites devuelvan la nave a su sitio. Si se mantiene ← con la nave pegada al borde izquierdo, la nave está quieta pero sigue sumando puntos y suena el motor. Pista para arreglarlo:

```python
x_anterior, y_anterior = x, y
# ... mover y aplicar límites ...
moviendo = (x != x_anterior or y != y_anterior)
```

### 2. Imágenes sin `convert()`
Cada imagen guarda los colores en un formato. Si no coincide con el de la ventana, pygame tiene que traducirla en cada `blit`, unas 60 veces por segundo. `convert()` hace esa traducción una sola vez al cargar. Con `convert_alpha()` además se conserva la transparencia. Hay que llamarlas después de `set_mode()`, y en el código ya está en ese orden.

### 3. Rutas relativas
`"assets/..."` se busca desde la carpeta en la que se está al ejecutar el juego. Si VS Code está abierto en la carpeta superior y se pulsa ▶, sale `FileNotFoundError` aunque el archivo exista. Ejemplo:

```python
import os
CARPETA = os.path.dirname(__file__)
RUTA_NAVE = os.path.join(CARPETA, "assets", "imágenes", "nave.png")
```

`os` viene con Python, así que no hay que instalar nada y se sigue cumpliendo la regla de AGENTS.md.

### 4. Mensaje de error poco claro
Si falta un archivo, Python muestra un error largo en inglés. Con `try/except` se puede mostrar un mensaje propio, por ejemplo «No se encuentra assets/imágenes/nave.png», y saber enseguida qué pasa.

### 5. El fotograma de más
Después de `if choque:` el código sigue hacia abajo y dibuja la partida. Dura solo 1/60 de segundo, pero enseña algo importante: cambiar `estado` no detiene el resto de la vuelta del bucle.

### 6. El motor durante el fundido
`fadeout(150)` no para el sonido al momento: lo baja poco a poco durante 150 ms. Mientras tanto el canal sigue «ocupado», así que `get_busy()` devuelve `True` y no se vuelve a llamar a `play()`.

### 7. Falta un `break`
Basta con un asteroide para perder. Una vez encontrado, mirar el resto no cambia nada; `break` sale del bucle y se ahorra trabajo.

### 8. y 9. Números y textos sueltos
Un `1` o un `"MENU"` repetidos por el código son difíciles de cambiar y fáciles de escribir mal. Con una constante, el valor se cambia en un solo sitio y, si escribes mal su nombre, Python da un error que lo avisa.

### 10. Código repetido
Si mañana se añade una variable nueva a la partida, habría que acordarse de ponerla a cero en los dos sitios. Con una función solo hay un sitio que mantener.

### 11., 12. y 13. Limpieza y estilo
Una constante sin usar, una línea que sobra y líneas demasiado largas no rompen el juego, pero hacen el código más difícil de leer y de explicar en clase.

### 14. Fases mezcladas
Si primero se actualiza todo y después se dibuja todo, es más fácil encontrar los fallos. Por ejemplo, el nº 5 desaparece con esta organización.

## Resumen

### Puntos fuertes
- Todas las constantes están al principio, con nombres claros y en español.
- Los recursos se cargan una sola vez, y los textos fijos del menú se preparan fuera del bucle.
- La música solo se carga al cambiar de estado, con una función reutilizable (`poner_musica`).
- El sonido del motor no se superpone, gracias a `get_busy()` y a su canal propio.
- El fondo se repite sin cortes y los asteroides se borran al salir de la pantalla.
- Los comentarios explican el porqué, no solo el qué.
- Cumple los requisitos de AGENTS.md.

### Las 3 mejoras más importantes
1. Sumar puntos solo cuando la nave se mueve de verdad (nº 1).
2. Usar `convert()` y `convert_alpha()` al cargar las imágenes (nº 2).
3. Crear las rutas a partir de la carpeta de `main.py` (nº 3).
