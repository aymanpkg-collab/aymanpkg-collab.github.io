import os
import random

import pygame

# Trabajar siempre desde la carpeta de main.py, para que "assets/..." se encuentre
# aunque el juego se ejecute desde otra carpeta (por ejemplo, con ▶ en VS Code).
os.chdir(os.path.dirname(os.path.abspath(__file__)))

# ---------- Constantes ----------
ANCHO = 1300
ALTO = 444
FPS = 60
TITULO_VENTANA = "Práctica 6 - Juego PyGame"
BLANCO = (255, 255, 255)

# Rutas de los recursos (la carpeta "imágenes" lleva tilde)
RUTA_FONDO_MENU = "assets/imágenes/galaxia_1.png"
RUTA_FONDO_JUEGO = "assets/imágenes/galaxia_2.png"
RUTA_NAVE = "assets/imágenes/nave.png"
RUTA_ASTEROIDE = "assets/imágenes/asteroide.png"
RUTA_FUENTE_TITULO = "assets/fuentes/Matcha Style.ttf"
RUTA_FUENTE_TEXTO = "assets/fuentes/pixelart.ttf"
RUTA_MUSICA_MENU = "assets/sonidos/Starstruck.mp3"
RUTA_MUSICA_JUEGO = "assets/sonidos/StarQuest.mp3"
RUTA_SONIDO_MOTOR = "assets/sonidos/SpaceShipSound.wav"

# Tamaños de las imágenes
ANCHO_FONDO_JUEGO = 1433
ANCHO_NAVE = 160
ALTO_NAVE = 80
ANCHO_ASTEROIDE = 80
ALTO_ASTEROIDE = 62

# Tamaños de letra y volúmenes
TAMANO_TITULO = 90
TAMANO_TEXTO = 40
TAMANO_MARCADOR = 30
VOLUMEN_MOTOR = 0.4
VOLUMEN_MUSICA = 0.5
FUNDIDO_MOTOR_MS = 150

# Velocidades (píxeles por fotograma)
VELOCIDAD_FONDO = 3
VELOCIDAD_NAVE = 5
VELOCIDAD_ASTEROIDES = 6

# Cada cuántos fotogramas aparece un asteroide (60 = uno por segundo a 60 FPS)
FOTOGRAMAS_ENTRE_ASTEROIDES = 60

# Cuánto se encogen los rectángulos al comprobar choques (0.2 = un 20 %)
REDUCCION_CHOQUE = 0.2

# Posición inicial de la nave
X_INICIAL_NAVE = 300
Y_INICIAL_NAVE = 300

# Posiciones de los textos (distancia desde el borde superior)
Y_TITULO = 90
Y_TEXTO_EMPEZAR = 300
POSICION_MARCADOR = (20, 15)

# ---------- Preparar pygame ----------
pygame.init()
pygame.mixer.init()

pantalla = pygame.display.set_mode((ANCHO, ALTO))
pygame.display.set_caption(TITULO_VENTANA)
reloj = pygame.time.Clock()

# ---------- Cargar recursos (una sola vez, antes del bucle) ----------
# convert() prepara la imagen en el formato de la ventana para dibujarla más rápido.
# convert_alpha() hace lo mismo pero conserva la transparencia (nave y asteroide).
fondo_menu = pygame.image.load(RUTA_FONDO_MENU).convert()
fondo_menu = pygame.transform.scale(fondo_menu, (ANCHO, ALTO))

fondo_juego = pygame.image.load(RUTA_FONDO_JUEGO).convert()
fondo_juego = pygame.transform.scale(fondo_juego, (ANCHO_FONDO_JUEGO, ALTO))

nave = pygame.image.load(RUTA_NAVE).convert_alpha()
nave = pygame.transform.scale(nave, (ANCHO_NAVE, ALTO_NAVE))

asteroide = pygame.image.load(RUTA_ASTEROIDE).convert_alpha()
asteroide = pygame.transform.scale(asteroide, (ANCHO_ASTEROIDE, ALTO_ASTEROIDE))

fuente_titulo = pygame.font.Font(RUTA_FUENTE_TITULO, TAMANO_TITULO)
fuente_texto = pygame.font.Font(RUTA_FUENTE_TEXTO, TAMANO_TEXTO)
fuente_marcador = pygame.font.Font(RUTA_FUENTE_TEXTO, TAMANO_MARCADOR)

sonido_motor = pygame.mixer.Sound(RUTA_SONIDO_MOTOR)
sonido_motor.set_volume(VOLUMEN_MOTOR)
# Canal propio para el motor, para que no se mezcle con la música
canal_motor = pygame.mixer.Channel(1)

# Textos del menú (no cambian, así que se preparan una sola vez)
texto_titulo = fuente_titulo.render("SPACE QUEST", True, BLANCO)
texto_empezar = fuente_texto.render("Press Space To Play", True, BLANCO)

# ---------- Funciones ----------
def poner_musica(ruta):
    # Carga una música y la repite sin parar (-1 = bucle infinito).
    # Se llama solo al cambiar de pantalla, nunca en cada vuelta del bucle.
    pygame.mixer.music.load(ruta)
    pygame.mixer.music.set_volume(VOLUMEN_MUSICA)
    pygame.mixer.music.play(-1)


# ---------- Estado del juego ----------
estado = "MENU"
ejecutando = True
fondo_x = 0
x = X_INICIAL_NAVE
y = Y_INICIAL_NAVE
puntos = 0
asteroides = []           # lista de pygame.Rect, uno por asteroide
contador_asteroides = 0   # fotogramas desde el último asteroide
poner_musica(RUTA_MUSICA_MENU)

# ---------- Bucle principal ----------
while ejecutando:
    # 1. Eventos
    for evento in pygame.event.get():
        if evento.type == pygame.QUIT:
            ejecutando = False

        # En el menú, ESPACIO empieza la partida (cualquier otra tecla no hace nada)
        if estado == "MENU" and evento.type == pygame.KEYDOWN and evento.key == pygame.K_SPACE:
            estado = "JUEGO"
            poner_musica(RUTA_MUSICA_JUEGO)

    # 2. Actualizar (solo en el juego: en el menú no se mueve nada)
    if estado == "JUEGO":
        # Movimiento de la nave: flechas o WASD (si se pulsan dos, va en diagonal)
        # Se guarda dónde estaba la nave para saber luego si se ha movido de verdad
        x_anterior = x
        y_anterior = y
        teclas = pygame.key.get_pressed()
        if teclas[pygame.K_LEFT] or teclas[pygame.K_a]:
            x -= VELOCIDAD_NAVE
        if teclas[pygame.K_RIGHT] or teclas[pygame.K_d]:
            x += VELOCIDAD_NAVE
        if teclas[pygame.K_UP] or teclas[pygame.K_w]:
            y -= VELOCIDAD_NAVE
        if teclas[pygame.K_DOWN] or teclas[pygame.K_s]:
            y += VELOCIDAD_NAVE

        # Límites: la nave nunca sale de la ventana, ni siquiera un trozo
        if x < 0:
            x = 0
        if x > ANCHO - ANCHO_NAVE:
            x = ANCHO - ANCHO_NAVE
        if y < 0:
            y = 0
        if y > ALTO - ALTO_NAVE:
            y = ALTO - ALTO_NAVE

        # Solo cuenta como movimiento si la posición ha cambiado después de los límites
        # (pegada a un borde, o con ← y → a la vez, la nave no se mueve)
        moviendo = x != x_anterior or y != y_anterior

        # Motor y puntos: solo mientras la nave se mueve
        if moviendo:
            puntos += 1
            # get_busy() dice si el canal ya está sonando: así no se superpone
            if not canal_motor.get_busy():
                canal_motor.play(sonido_motor, loops=-1)
        else:
            canal_motor.fadeout(FUNDIDO_MOTOR_MS)

        # Asteroides: crear uno nuevo cada cierto tiempo, a una altura al azar
        contador_asteroides += 1
        if contador_asteroides >= FOTOGRAMAS_ENTRE_ASTEROIDES:
            contador_asteroides = 0
            y_asteroide = random.randint(0, ALTO - ALTO_ASTEROIDE)
            asteroides.append(pygame.Rect(ANCHO, y_asteroide, ANCHO_ASTEROIDE, ALTO_ASTEROIDE))

        # Mover todos los asteroides hacia la izquierda
        for rect_asteroide in asteroides:
            rect_asteroide.x -= VELOCIDAD_ASTEROIDES

        # Quedarse solo con los asteroides que siguen en pantalla
        # (right = borde derecho; si es menor que 0, ya ha salido entero)
        asteroides_en_pantalla = []
        for rect_asteroide in asteroides:
            if rect_asteroide.right >= 0:
                asteroides_en_pantalla.append(rect_asteroide)
        asteroides = asteroides_en_pantalla

        # Choque: se comparan rectángulos un 20 % más pequeños que las imágenes,
        # porque las imágenes tienen bordes transparentes.
        # inflate con números negativos devuelve una copia más pequeña.
        rect_nave = pygame.Rect(x, y, ANCHO_NAVE, ALTO_NAVE)
        zona_nave = rect_nave.inflate(-int(ANCHO_NAVE * REDUCCION_CHOQUE), -int(ALTO_NAVE * REDUCCION_CHOQUE))
        choque = False
        for rect_asteroide in asteroides:
            zona_asteroide = rect_asteroide.inflate(-int(ANCHO_ASTEROIDE * REDUCCION_CHOQUE), -int(ALTO_ASTEROIDE * REDUCCION_CHOQUE))
            if zona_nave.colliderect(zona_asteroide):
                choque = True
                break   # con un choque basta: no hace falta mirar el resto

        # Al chocar: vuelta al menú y todo como al principio
        if choque:
            estado = "MENU"
            poner_musica(RUTA_MUSICA_MENU)
            canal_motor.stop()
            x = X_INICIAL_NAVE
            y = Y_INICIAL_NAVE
            puntos = 0
            asteroides = []
            contador_asteroides = 0

        # Fondo: avanza hacia la izquierda; cuando la primera copia sale entera, se vuelve a empezar
        fondo_x -= VELOCIDAD_FONDO
        if fondo_x <= -ANCHO_FONDO_JUEGO:
            fondo_x = fondo_x + ANCHO_FONDO_JUEGO

    # 3. Dibujar la pantalla del estado actual (si ha habido choque, ya es el menú)
    if estado == "MENU":
        pantalla.blit(fondo_menu, (0, 0))
        # Centrar en horizontal: (ancho de la ventana - ancho del texto) / 2
        pantalla.blit(texto_titulo, ((ANCHO - texto_titulo.get_width()) // 2, Y_TITULO))
        pantalla.blit(texto_empezar, ((ANCHO - texto_empezar.get_width()) // 2, Y_TEXTO_EMPEZAR))

    elif estado == "JUEGO":
        # Dos copias del fondo seguidas, para que no se vea ningún hueco
        pantalla.blit(fondo_juego, (fondo_x, 0))
        pantalla.blit(fondo_juego, (fondo_x + ANCHO_FONDO_JUEGO, 0))
        for rect_asteroide in asteroides:
            pantalla.blit(asteroide, rect_asteroide)
        pantalla.blit(nave, (x, y))

        # El marcador cambia cada fotograma, así que se crea aquí.
        # Sin ":" porque la fuente pixelart no tiene ese símbolo (saldría un cuadradito).
        texto_puntos = fuente_marcador.render("Puntos " + str(puntos), True, BLANCO)
        pantalla.blit(texto_puntos, POSICION_MARCADOR)

    pygame.display.update()
    reloj.tick(FPS)

pygame.quit()
