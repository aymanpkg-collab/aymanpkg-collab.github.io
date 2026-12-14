
from desarrollador import Desarrollador
from disenador import Disenador
from comercial import Comercial


empleados = [
    Desarrollador("Carlos", "Martín López", "23456789D", "carlos.martin@empresa.com", "Informática", 3, 7, "desarrollador", "545 111 222", 25, "Python"),
    Desarrollador("Sara", "Núñez Gil", "45678901G", "sara.nunez@empresa.com", "Informática", 1, 6, "desarrolladora", "545 222 333", 22, "JavaScript"),
    Disenador("Laura", "Gómez Ruiz", "12345678Z", "laura.gomez@empresa.com", "Diseño", 5, 8, "diseñadora", "545 323 453", 30, "Figma"),
    Disenador("Javier", "Ramos Soto", "56789012B", "javier.ramos@empresa.com", "Diseño", 2, 5, "diseñador", "545 444 555", 23, "Photoshop"),
    Comercial("Pedro", "Sanz Molina", "67890123B", "pedro.sanz@empresa.com", "Ventas", 4, 6, "comercial", "545 553 666", 28, 15),
    Comercial("Ana", "Torres Vega", "34567890V", "ana.torres@empresa.com", "Ventas", 10, 9, "comercial", "545 332 444", 28, 40),
]


for empleado in empleados:
    print("--------------------------------")
    empleado.mostrar_informacion()
    print(f">> Sueldo calculado con calcular_sueldo(): {empleado.calcular_sueldo()} €")


print("--------------------------------")
print("--- Métodos propios de cada tipo ---")
empleados[0].programar()
empleados[2].disenar()
empleados[4].realizar_venta()
