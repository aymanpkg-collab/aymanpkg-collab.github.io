from empleado import Empleado

empleado1 = Empleado("Laura", "Gómez Ruiz", "12345678Z", "laura.gomez@empresa.com", "Informática", 5, 8, "desarrolladora", "545 323 453", 30)
empleado2 = Empleado("Carlos", "Martín López", "23456789D", "carlos.martin@empresa.com", "Ventas", 2, 6, "comercial", "545 111 222", 25)
empleado3 = Empleado("Ana", "Torres Vega", "34567890V", "ana.torres@empresa.com", "Contabilidad", 10, 9, "contable", "545 333 444", 28)

print("--- Empleado 1 ---")
empleado1.mostrar_informacion()
print("--- Empleado 2 ---")
empleado2.mostrar_informacion()
print("--- Empleado 3 ---")
empleado3.mostrar_informacion()

empleado1.antiguedad = 6
empleado2.valia = 7
empleado3.dni = "87654321X"

print("--- Pruebas de errores ---")
empleado1.antiguedad = -3
empleado2.valia = 25
empleado3.dni = "1234A678Z"

print("--- Vacaciones ---")
empleado1.pedir_vacaciones(10)
empleado1.pedir_vacaciones(50)

print("--- Empleado 1 después de los cambios ---")
empleado1.mostrar_informacion()
print("--- Empleado 2 después de los cambios ---")
empleado2.mostrar_informacion()
print("--- Empleado 3 después de los cambios ---")
empleado3.mostrar_informacion()
