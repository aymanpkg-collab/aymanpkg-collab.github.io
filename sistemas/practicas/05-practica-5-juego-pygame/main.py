import pygame
import random
pygame.init()

ventana = pygame.display.set_mode((800, 600))
pygame.display.set_caption("Cazador de Estrellas")
reloj = pygame.time.Clock()

estado = "menu"

fondo_menu = pygame.image.load("assets/imagenes/fondo_menu.png")
fondo_juego = pygame.image.load("assets/imagenes/fondo_juego.png")
nave = pygame.image.load("assets/imagenes/nave.png")
estrella = pygame.image.load("assets/imagenes/estrella.png")

nave_rect = nave.get_rect()
nave_rect.center = (400, 300)
velocidad = 5

estrella_rect = estrella.get_rect()
estrella_rect.x = random.randint(0, 800 - estrella_rect.width)
estrella_rect.y = random.randint(0, 600 - estrella_rect.height)

puntos = 0

pygame.mixer.music.load("assets/sonidos/musica_menu.ogg")
pygame.mixer.music.play(-1)

sonido_motor = pygame.mixer.Sound("assets/sonidos/motor.wav")
sonido_motor.set_volume(0.4)

fuente_titulo = pygame.font.Font("assets/fuentes/titulo.ttf", 64)
fuente_texto = pygame.font.Font("assets/fuentes/titulo.ttf", 28)

titulo = fuente_titulo.render("CAZADOR DE ESTRELLAS", True, (255, 210, 60))
texto = fuente_texto.render("Pulsa ESPACIO para empezar", True, (255, 255, 255))

x_titulo = 400 - titulo.get_width() // 2
y_titulo = 170
x_texto = 400 - texto.get_width() // 2
y_texto = 320

ejecutando = True

while ejecutando:
    for evento in pygame.event.get():
        if evento.type == pygame.QUIT:
            ejecutando = False

        if evento.type == pygame.KEYDOWN and evento.key == pygame.K_SPACE and estado == "menu":
            estado = "juego"
            pygame.mixer.music.load("assets/sonidos/musica_juego.ogg")
            pygame.mixer.music.play(-1)

        if evento.type == pygame.KEYDOWN and estado == "juego":
            if evento.key in (pygame.K_LEFT, pygame.K_RIGHT, pygame.K_UP, pygame.K_DOWN):
                sonido_motor.play()

    if estado == "menu":
        ventana.blit(fondo_menu, (0, 0))
        ventana.blit(titulo, (x_titulo, y_titulo))
        ventana.blit(texto, (x_texto, y_texto))

    elif estado == "juego":
        teclas = pygame.key.get_pressed()
        if teclas[pygame.K_LEFT]:
            nave_rect.x -= velocidad
        if teclas[pygame.K_RIGHT]:
            nave_rect.x += velocidad
        if teclas[pygame.K_UP]:
            nave_rect.y -= velocidad
        if teclas[pygame.K_DOWN]:
            nave_rect.y += velocidad

        if nave_rect.left < 0:
            nave_rect.left = 0
        if nave_rect.right > 800:
            nave_rect.right = 800
        if nave_rect.top < 0:
            nave_rect.top = 0
        if nave_rect.bottom > 600:
            nave_rect.bottom = 600

        if nave_rect.colliderect(estrella_rect):
            puntos += 1
            estrella_rect.x = random.randint(0, 800 - estrella_rect.width)
            estrella_rect.y = random.randint(0, 600 - estrella_rect.height)

        ventana.blit(fondo_juego, (0, 0))
        ventana.blit(estrella, estrella_rect)
        ventana.blit(nave, nave_rect)

        marcador = fuente_texto.render("Puntos: " + str(puntos), True, (255, 255, 255))
        ventana.blit(marcador, (15, 10))

    pygame.display.flip()
    reloj.tick(60)

pygame.quit()