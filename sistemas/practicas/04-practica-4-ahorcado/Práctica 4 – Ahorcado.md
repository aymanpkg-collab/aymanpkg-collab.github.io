---
tags:
  - python
  - daw
  - sistemas-informaticos
asignatura: Sistemas Informáticos
practica: 4
archivo: ahorcado.py
---

# Práctica 4 – Ahorcado

## Descripción del juego

El ahorcado es un juego de adivinar palabras. El programa elige una palabra secreta al azar y la muestra oculta con guiones bajos (`_`), uno por cada letra. El jugador va escribiendo letras:

- Si la letra está en la palabra, aparece en su sitio.
- Si no está, pierde un intento y el dibujo del ahorcado avanza.

El jugador **gana** si descubre la palabra completa antes de quedarse sin intentos, y **pierde** si los intentos llegan a 0.

> [!info] Cómo ejecutarlo
> Desde la terminal, en la carpeta de la práctica:
> ```bash
> python ahorcado.py
> ```

---

## Explicación del código

### 1. Variables iniciales

Al principio se importa el módulo `random` (sirve para elegir cosas al azar) y se crean las variables que el juego necesita:

```python
import random
palabras = ["python", "ahorcado", "programacion", "codigo", "juego"]
palabra_secreta = random.choice(palabras)
letras_adivinadas = []
letras_intentadas = []
```

| Variable | Qué guarda |
|---|---|
| `palabras` | Lista con las palabras posibles del juego. |
| `palabra_secreta` | La palabra elegida al azar con `random.choice()`. Es la que hay que adivinar. |
| `letras_adivinadas` | Lista (empieza vacía) con las letras **acertadas**. |
| `letras_intentadas` | Lista (empieza vacía) con **todas** las letras que ha escrito el jugador, acertadas o falladas. |
| `intentos` | Número de fallos que le quedan al jugador. Su valor depende de la dificultad (ver [[#Extra 1 Elegir dificultad]]). |

> [!note]
> Las palabras no llevan tildes (`programacion`, `codigo`) para que el jugador no tenga que escribir letras acentuadas.

### 2. Bucle principal

Todo el juego ocurre dentro de un bucle `while`, que se repite **mientras queden intentos**:

```python
while intentos > 0:
```

En cada vuelta del bucle el programa:

1. Muestra el dibujo del ahorcado.
2. Construye y muestra la palabra oculta.
3. Muestra las letras usadas.
4. Comprueba si el jugador ha ganado.
5. Pide una letra nueva y la comprueba.

#### Construir la palabra oculta

Cada vuelta, la palabra oculta se crea de nuevo desde cero. Un bucle `for` recorre la palabra secreta carácter a carácter:

```python
palabra_oculta = ""
for caracter in palabra_secreta:
    if caracter in letras_adivinadas:
        palabra_oculta = palabra_oculta + caracter
    else:
        palabra_oculta = palabra_oculta + "_"

print(palabra_oculta)
```

- Si la letra ya se ha adivinado, se añade la letra.
- Si no, se añade un guion bajo `_`.

**Ejemplo:** si la palabra es `juego` y el jugador ha acertado la `e` y la `o`, se muestra `__e_o`.

### 3. Comprobación de letras

El programa pide una letra con `input()` y la pasa a minúsculas con `.lower()`, así da igual si el jugador escribe `A` o `a`:

```python
letra = input("introduce una letra: ").lower()
```

Después decide qué hacer con un `if / elif / else`. Las condiciones se revisan **en orden** y solo se ejecuta la primera que se cumple:

```python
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
```

| Caso | Qué pasa | ¿Resta intento? |
|---|---|---|
| No es exactamente 1 carácter | Aviso: «Escribe solo una letra» | No |
| La letra ya se usó antes | Aviso: «Ya usada» | No |
| La letra está en la palabra | Se guarda en las dos listas y sale «Correcto» | No |
| La letra no está en la palabra | Se guarda en `letras_intentadas` y sale «Fallaste» | **Sí**, resta 1 |

> [!tip] `.append()`
> `.append()` añade un elemento al final de una lista. Por ejemplo, si `letras_intentadas` es `['a']` y hacemos `letras_intentadas.append('e')`, queda `['a', 'e']`.

### 4. Victoria

Dentro del bucle, justo después de mostrar la palabra oculta, se compara con la palabra secreta. Si son iguales, significa que ya no queda ningún `_` y el jugador ha descubierto todas las letras:

```python
if palabra_oculta == palabra_secreta:
    print("has ganado")
    break
```

`break` sirve para **salir del bucle inmediatamente**, aunque todavía queden intentos. Así el juego termina.

### 5. Derrota

Cada fallo resta 1 a `intentos`. Cuando llega a 0, la condición `while intentos > 0` deja de cumplirse y el bucle termina solo. Después del bucle se comprueba si ha sido por quedarse sin intentos:

```python
if intentos == 0:
    print(dibujos[0])
    print("has perdido")
```

Se muestra el dibujo del ahorcado completo (`dibujos[0]`) y el mensaje de derrota.

> [!question] ¿Por qué hace falta el `if` después del bucle?
> El bucle puede terminar de dos formas: con `break` (has ganado) o porque `intentos` llega a 0 (has perdido). El `if intentos == 0` distingue los dos casos, para no decir «has perdido» a alguien que ha ganado.

---

## Extras añadidos

### Extra 1: Elegir dificultad

Antes de empezar, el programa pregunta la dificultad. Según la opción, el jugador tiene más o menos intentos:

```python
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
```

| Opción | Dificultad | Intentos |
|---|---|---|
| `1` | Fácil | 8 |
| `2` | Normal | 6 |
| `3` | Difícil | 4 |
| Cualquier otra cosa | Normal (por defecto) | 6 |

> [!note]
> Se compara con `"1"` (texto, entre comillas) y no con `1` (número), porque `input()` siempre devuelve texto.

### Extra 2: Dibujo del ahorcado

Los dibujos están guardados en una lista llamada `dibujos`. Cada elemento es un dibujo hecho con caracteres. La **posición** de cada dibujo coincide con los intentos que quedan:

| Posición | Dibujo |
|---|---|
| `dibujos[6]` | Horca vacía |
| `dibujos[5]` | Cabeza |
| `dibujos[4]` | Cabeza y cuerpo |
| `dibujos[3]` | + brazo izquierdo |
| `dibujos[2]` | + los dos brazos |
| `dibujos[1]` | + pierna izquierda |
| `dibujos[0]` | Ahorcado completo (derrota) |

Ejemplo de uno de los dibujos (`dibujos[5]`, solo la cabeza):

```python
r"""
  +---+
  |   |
  O   |
      |
      |
      |
========="""
```

- Las **triples comillas** `"""` permiten escribir texto de varias líneas.
- La `r` delante significa *raw* (texto «en bruto»): así Python no interpreta la barra `\` de los brazos y piernas como un carácter especial.

En cada vuelta del bucle se muestra el dibujo que toca:

```python
print(dibujos[min(intentos, 6)])
```

`min(intentos, 6)` devuelve el número más pequeño de los dos. Hace falta porque en dificultad fácil hay 8 intentos, pero la lista solo llega hasta la posición 6. Con 8 o 7 intentos se muestra la horca vacía (`dibujos[6]`) y no da error.

> [!note] Curiosidad
> En dificultad difícil (4 intentos) el juego empieza mostrando `dibujos[4]`, es decir, con la cabeza y el cuerpo ya dibujados.

### Extra 3: Pedir solo una letra

Si el jugador escribe más de un carácter (por ejemplo `abc`) o pulsa Intro sin escribir nada, se le avisa y **no pierde ningún intento**:

```python
if len(letra) != 1:
    print("Escribe solo una letra")
```

`len()` cuenta cuántos caracteres tiene un texto. `!=` significa «distinto de».

### Extra 4: No permitir letras repetidas

Si el jugador escribe una letra que ya había usado, se le avisa y **no pierde ningún intento**:

```python
elif letra in letras_intentadas:
    print("Ya usada")
```

Funciona porque **todas** las letras (acertadas y falladas) se guardan en `letras_intentadas`. El operador `in` comprueba si un elemento está dentro de una lista.

### Extra 5: Mostrar las letras usadas

En cada vuelta se muestra la lista de letras que el jugador ya ha probado:

```python
print("Letras usadas:", letras_intentadas)
```

**Ejemplo de lo que se ve en pantalla:**

```text
Letras usadas: ['a', 'e', 'x']
```

---

## Pruebas

### Victoria

![[ahorcado-prueba-victoria.png]]

La palabra secreta era `ahorcado`. Tras acertar la última letra sale «Correcto», la palabra oculta ya coincide con la secreta y el programa muestra «has ganado» y termina con `break`. Como no hubo ningún fallo, el dibujo sigue siendo la horca vacía.

### Derrota

![[ahorcado-prueba-derrota.png]]

Con el último fallo, `intentos` llega a 0 («Fallaste, intentos restantes: 0»). El bucle `while` termina, el `if intentos == 0` se cumple y se muestra el ahorcado completo (`dibujos[0]`) con el mensaje «has perdido».

### Extras

En las capturas anteriores ya se ven funcionando dos de los extras:

- **Extra 2 (dibujo del ahorcado):** horca vacía en la victoria y ahorcado completo en la derrota.
- **Extra 5 (letras usadas):** en la victoria aparece `Letras usadas: ['a', 'h', 'o', 'c', 'd', 'r']`.


