class Empleado:
    def __init__(self, nombre, apellidos, dni, email, departamento, antiguedad, valia, puesto, telefono, dias_vacaciones):
        self.nombre = nombre
        self.apellidos = apellidos
        self.__dni = ""
        self.dni = dni
        self.email = email
        self.departamento = departamento
        self.__antiguedad = 0
        self.antiguedad = antiguedad
        self.__valia = 1
        self.valia = valia
        self.puesto = puesto
        self.telefono = telefono
        self.dias_vacaciones = dias_vacaciones

    @property
    def antiguedad(self):
        return self.__antiguedad

    @antiguedad.setter
    def antiguedad(self, valor):
        if valor >= 0:
            self.__antiguedad = valor
        else:
            print("Error: la antigüedad no puede ser negativa")

    @property
    def valia(self):
        return self.__valia

    @valia.setter
    def valia(self, valor):
        if valor >= 1 and valor <= 10:
            self.__valia = valor
        else:
            print("Error: escribe un numero del 1 al 10")

    @property 
    def dni(self):
        return self.__dni

    @dni.setter
    def dni(self, valor):
        if len(valor) == 9 and valor[:8].isdigit() and valor[-1].isalpha():
            self.__dni = valor
        else:
            print("Error: el DNI debe tener 8 números y una letra al final")

    def calcular_sueldo(self):
        sueldo = 1200 + (50 * self.antiguedad) + self.valia * 100
        return sueldo 

    def mostrar_informacion(self):
        print(f"Nombre: {self.nombre} {self.apellidos}")
        print(f"DNI: {self.dni}")
        print(f"Correo electrónico: {self.email}")
        print(f"Departamento: {self.departamento}")
        print(f"Antigüedad: {self.antiguedad} años")
        print(f"Valía: {self.valia}")
        print(f"Puesto: {self.puesto}")
        print(f"Teléfono: {self.telefono}")
        print(f"Días de vacaciones: {self.dias_vacaciones}")
        print(f"Sueldo mensual: {self.calcular_sueldo()} €")

    def pedir_vacaciones(self, valor):
        if valor <= self.dias_vacaciones:
            self.dias_vacaciones = self.dias_vacaciones - valor
            print(f"Te quedan {self.dias_vacaciones}")
        else:
            print("Error: no te quedan suficientes dias de vacaciones")
        