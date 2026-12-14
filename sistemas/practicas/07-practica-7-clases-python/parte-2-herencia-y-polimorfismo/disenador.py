
from empleado import Empleado

class Disenador(Empleado):
    def __init__(self, nombre, apellidos, dni, email, departamento, antiguedad, valia, puesto, telefono, dias_vacaciones, herramienta):
        super().__init__(nombre, apellidos, dni, email, departamento, antiguedad, valia, puesto, telefono, dias_vacaciones)
        self.herramienta = herramienta

    def disenar(self):
        print(f"{self.nombre} está diseñando con {self.herramienta}")

    
    def calcular_sueldo(self):
        return super().calcular_sueldo() + 100

    def mostrar_informacion(self):
        super().mostrar_informacion()
        print(f"Herramienta de diseño: {self.herramienta}")
