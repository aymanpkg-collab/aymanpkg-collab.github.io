import random
palabras = ["python", "ahorcado", "programacion", "codigo", "juego"]
palabra_secreta = random.choice(palabras)
letras_adivinadas = []
letras_intentadas = []
dificultad = input("Elige dificultad(1 = facil, 2 = normal, 3 = dificil): ")
if dificultad == "1":
    intentos = 8
elif dificultad == "2":
    intentos = 6
elif dificultad == "3":
    intentos = 4
else:
    print("Opcion no valida, se jugara en normal")
    intentos = 6
dibujos = [
r"""
  +---+
  |   |
  O   |
 /|\  |
 / \  |
      |
=========""",
r"""
  +---+
  |   |
  O   |
 /|\  |
 /    |
      |
=========""",
r"""
  +---+
  |   |
  O   |
 /|\  |
      |
      |
=========""",
r"""
  +---+
  |   |
  O   |
 /|   |
      |
      |
=========""",
r"""
  +---+
  |   |
  O   |
  |   |
      |
      |
=========""",
r"""
  +---+
  |   |
  O   |
      |
      |
      |
=========""",
r"""
  +---+
  |   |
      |
      |
      |
      |
========="""
]

while intentos > 0:
    print(dibujos[min(intentos, 6)])
    palabra_oculta = ""
    for caracter in palabra_secreta:
        if caracter in letras_adivinadas:
            palabra_oculta = palabra_oculta + caracter
        else:
            palabra_oculta = palabra_oculta + "_"

    print(palabra_oculta)
    print("Letras usadas:", letras_intentadas)
    if palabra_oculta == palabra_secreta:
        print("has ganado")
        break

    letra = input("introduce una letra: ").lower()
    if len(letra) != 1:
        print("Escribe solo una letra")
    elif letra in letras_intentadas:
        print("Ya usada")
    elif letra in palabra_secreta:
        letras_adivinadas.append(letra)
        letras_intentadas.append(letra)
        print("Correcto")
    else:
        intentos = intentos -1
        letras_intentadas.append(letra)
        print("Fallaste, intentos restantes:", intentos)

if intentos == 0:
    print(dibujos[0])
    print("has perdido")
