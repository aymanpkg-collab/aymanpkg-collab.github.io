
from empleado import Empleado

class Desarrollador(Empleado):
    def __init__(self, nombre, apellidos, dni, email, departamento, antiguedad, valia, puesto, telefono, dias_vacaciones, lenguaje_programacion):
       
        super().__init__(nombre, apellidos, dni, email, departamento, antiguedad, valia, puesto, telefono, dias_vacaciones)
        
        self.lenguaje_programacion = lenguaje_programacion

    def programar(self):
        print(f"{self.nombre} está programando en {self.lenguaje_programacion}")

    def calcular_sueldo(self):
        return super().calcular_sueldo() + 200

    def mostrar_informacion(self):
        super().mostrar_informacion()
        print(f"Lenguaje de programación: {self.lenguaje_programacion}")
