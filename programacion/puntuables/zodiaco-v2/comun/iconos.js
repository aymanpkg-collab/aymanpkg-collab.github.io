// ============================================================
// ICONOS DE LOS 8 SISTEMAS, dibujados en SVG
// Todos en una cuadrícula de 24 x 24 y con el mismo grosor de trazo,
// para que se vean como una familia (regla de Impeccable: nada de
// caracteres sueltos de fuentes distintas haciendo de iconos).
// Cada uno sale del propio sistema:
// ============================================================

const ICONOS = {
  // Los cuernos del Carnero (Aries), primer signo occidental
  occidental: '<path d="M12 21V11"/><path d="M12 11c0-4.4-2.6-7-5.5-7S2.5 6.2 3 8.7c.4 2 2.4 2.8 4 2.1"/><path d="M12 11c0-4.4 2.6-7 5.5-7s4 2.2 3.5 4.7c-.4 2-2.4 2.8-4 2.1"/>',
  // Estrellas unidas por líneas: una constelación de verdad
  astronomico: '<path d="M4 18l5-7 5 3 6-9"/><circle class="relleno" cx="4" cy="18" r="1.7"/><circle class="relleno" cx="9" cy="11" r="1.7"/><circle class="relleno" cx="14" cy="14" r="1.7"/><circle class="relleno" cx="20" cy="5" r="1.7"/>',
  // La carta cuadrada en rombos del norte de la India
  sideral: '<rect x="3.5" y="3.5" width="17" height="17"/><path d="M3.5 3.5l17 17M20.5 3.5l-17 17"/><path d="M12 3.5l8.5 8.5-8.5 8.5-8.5-8.5z"/>',
  // Un sello rojo chino, cuadrado y con trazos
  chino: '<rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M8 8.5h8M12 8.5v7.5M8 12.2h8M8.5 16h7"/>',
  // El número 8 maya: una barra (5) y tres puntos (3)
  maya: '<rect x="4" y="14.5" width="16" height="3.5" rx="1.75"/><circle class="relleno" cx="7.5" cy="9.5" r="1.8"/><circle class="relleno" cx="12" cy="9.5" r="1.8"/><circle class="relleno" cx="16.5" cy="9.5" r="1.8"/>',
  // Un sol con rayos, como el de la Piedra del Sol
  azteca: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/><circle class="relleno" cx="12" cy="12" r="1.3"/>',
  // Una letra ogham: tallo vertical con tres trazos (Fearn, el aliso)
  celta: '<path d="M12 2.5v19"/><path d="M12 7.5h6.5M12 11h6.5M12 14.5h6.5"/>',
  // Un cartucho egipcio: el óvalo con la línea de la base
  egipcio: '<rect x="7" y="2.5" width="10" height="16" rx="5"/><path d="M5.5 21h13"/><path d="M10 8h4M12 10.5v4.5"/>',
};

// Devuelve el código de un <svg> listo para meter con innerHTML
function iconoSvg(clave, clase) {
  return `<svg class="icono ${clase || ""}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONOS[clave] || ""}</svg>`;
}
