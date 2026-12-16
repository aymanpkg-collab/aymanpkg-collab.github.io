// Contador de la portada: tiempo programando desde el primer día de clase (15/09/2026).
// Cada segundo recalcula el tiempo y, si un número cambia, la hoja de arriba gira
// hacia abajo y deja ver el nuevo, como en los relojes de tarjetas.
(function () {
  const inicio = new Date('2026-09-15T00:00:00+02:00'); // medianoche en España, se vea desde donde se vea
  const tarjetas = {};

  // Cada tarjeta tiene 4 piezas: mitad de arriba, mitad de abajo y una hoja con dos caras
  document.querySelectorAll('.flip').forEach(function (el) {
    el.innerHTML = '<div class="mitad arriba"><span></span></div><div class="mitad abajo"><span></span></div>' +
      '<div class="hoja"><div class="mitad delante"><span></span></div><div class="mitad detras"><span></span></div></div>';
    tarjetas[el.dataset.u] = { el: el, valor: null };
  });

  function poner(t, nuevo) {
    if (t.valor === nuevo) return;
    const q = function (s) { return t.el.querySelector(s); };
    const viejo = t.valor === null ? nuevo : t.valor;
    q('.arriba span').textContent = nuevo;   // debajo de la hoja ya está el número nuevo
    q('.abajo span').textContent = viejo;
    q('.delante span').textContent = viejo;  // la hoja empieza enseñando el número viejo...
    q('.detras span').textContent = nuevo;   // ...y al girar enseña el nuevo por detrás
    const hoja = q('.hoja');
    hoja.classList.remove('gira');
    void hoja.offsetWidth;                   // obliga al navegador a «olvidar» el giro anterior
    hoja.classList.add('gira');
    setTimeout(function () { q('.abajo span').textContent = nuevo; }, 600);
    t.valor = nuevo;
  }

  function dosCifras(n) { return String(n).padStart(2, '0'); }

  function actualizar() {
    let seg = Math.max(0, Math.floor((Date.now() - inicio) / 1000));
    const d = Math.floor(seg / 86400); seg %= 86400;  // 86 400 segundos = 1 día
    const h = Math.floor(seg / 3600);  seg %= 3600;
    const m = Math.floor(seg / 60);    seg %= 60;
    poner(tarjetas.d, String(d));
    poner(tarjetas.h, dosCifras(h));
    poner(tarjetas.m, dosCifras(m));
    poner(tarjetas.s, dosCifras(seg));
  }

  if (!tarjetas.s) return;  // por si la página no tiene contador
  actualizar();
  setInterval(actualizar, 1000);
})();
