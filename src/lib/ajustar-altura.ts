/**
 * Respaldo de `field-sizing: content` (Firefox, Safari anteriores a 26.2): pone en el textarea la altura de su contenido.
 * Con `field-sizing` no hace nada: el navegador mide solo.
 */
export function ajustarAltura(area: HTMLTextAreaElement) {
  if (typeof CSS !== "undefined" && CSS.supports("field-sizing", "content")) return;
  // `height: auto` encoge la página un instante y el navegador recorta el scroll sin devolverlo: se guarda y se restaura.
  const desplazados: [Element, number, number][] = [];
  for (let el: Element | null = area; el; el = el.parentElement) {
    if (el.scrollTop || el.scrollLeft) desplazados.push([el, el.scrollLeft, el.scrollTop]);
  }
  area.style.height = "auto";
  // `scrollHeight` no cuenta el borde; los topes los ponen `min-height` y `max-height`.
  area.style.height = `${area.scrollHeight + area.offsetHeight - area.clientHeight}px`;
  // `instant`: con `scroll-behavior: smooth` la restauración se vería.
  for (const [el, left, top] of desplazados) el.scrollTo({ left, top, behavior: "instant" });
}
