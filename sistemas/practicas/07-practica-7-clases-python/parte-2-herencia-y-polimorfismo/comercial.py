
from empleado import Empleado

class Comercial(Empleado):
    def __init__(self, nombre, apellidos, dni, email, departamento, antiguedad, valia, puesto, telefono, dias_vacaciones, ventas_realizadas):
        super().__init__(nombre, apellidos, dni, email, departamento, antiguedad, valia, puesto, telefono, dias_vacaciones)
        self.ventas_realizadas = ventas_realizadas

    def realizar_venta(self):
        print(f"{self.nombre} ha realizado {self.ventas_realizadas} ventas")

   
    def calcular_sueldo(self):
        return super().calcular_sueldo() + 10 * self.ventas_realizadas

    def mostrar_informacion(self):
        super().mostrar_informacion()
        print(f"Ventas realizadas: {self.ventas_realizadas}")
