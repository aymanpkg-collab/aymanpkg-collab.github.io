// ============================================================
// CAMPO DE FECHA EN FORMATO ESPAÑOL: día · mes · año
// <input type="date"> enseña la fecha con el formato del idioma del
// navegador (a veces mm/dd/aaaa). Este campo siempre es día, mes, año.
// Por dentro devuelve el texto "AAAA-MM-DD", que es fácil de validar.
//
// Uso:
//   const campo = crearCampoFecha(contenedor, { id: "nacimiento", etiqueta: "Fecha de nacimiento" });
//   campo.poner("1990-03-25");
//   campo.leer();        // "1990-03-25" o "" si está incompleta o no existe
//   campo.error();       // "Abril solo tiene 30 días." o ""
// ============================================================

function crearCampoFecha(contenedor, opciones) {
  const id = opciones.id;
  const meses = NOMBRES_MES.map(function (nombre, i) {
    return `<option value="${i + 1}">${nombre}</option>`;
  }).join("");

  // fieldset + legend: agrupa las tres partes bajo un mismo título (accesible)
  contenedor.innerHTML = `
    <fieldset class="campo-fecha${opciones.compacto ? " campo-fecha--compacto" : ""}">
      <legend>${opciones.etiqueta}</legend>
      <div class="campo-fecha-partes">
        <label class="parte parte-dia"><span>Día</span>
          <input id="${id}-dia" inputmode="numeric" autocomplete="off" maxlength="2" placeholder="dd"></label>
        <label class="parte parte-mes"><span>Mes</span>
          <select id="${id}-mes"><option value="">mes</option>${meses}</select></label>
        <label class="parte parte-anio"><span>Año</span>
          <input id="${id}-anio" inputmode="numeric" autocomplete="off" maxlength="4" placeholder="aaaa"></label>
      </div>
    </fieldset>`;

  const dia = contenedor.querySelector(`#${id}-dia`);
  const mes = contenedor.querySelector(`#${id}-mes`);
  const anio = contenedor.querySelector(`#${id}-anio`);

  // Solo se pueden escribir cifras
  [dia, anio].forEach(function (caja) {
    caja.addEventListener("input", function () { caja.value = caja.value.replace(/\D/g, ""); });
  });
  // Al salir del día, "5" se ve como "05"
  dia.addEventListener("blur", function () { if (dia.value.length === 1) dia.value = "0" + dia.value; });

  if (opciones.alCambiar) {
    [dia, mes, anio].forEach(function (caja) { caja.addEventListener("change", opciones.alCambiar); });
  }

  function numeros() { return [Number(dia.value), Number(mes.value), Number(anio.value)]; }

  return {
    leer: function () {
      const [d, m, a] = numeros();
      if (explicarErrorFecha(d, m, a)) return "";
      return a + "-" + String(m).padStart(2, "0") + "-" + String(d).padStart(2, "0");
    },
    error: function () {
      const [d, m, a] = numeros();
      return explicarErrorFecha(d, m, a);
    },
    poner: function (texto) {
      if (!texto) { dia.value = ""; mes.value = ""; anio.value = ""; return; }
      const partes = texto.split("-");
      anio.value = partes[0];
      mes.value = String(Number(partes[1]));
      dia.value = partes[2];
    },
    enfocar: function () { dia.focus(); },
  };
}
