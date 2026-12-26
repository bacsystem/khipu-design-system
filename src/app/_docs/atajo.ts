/** Un diálogo, cajón o popover abierto. Los avisos (toast) también son `dialog`, pero no llevan `data-open`. */
export const DIALOGO_ABIERTO = "[role=dialog][data-open], [role=alertdialog][data-open]";

/**
 * ⌘K / Ctrl+K abre y cierra el buscador de la documentación. Con otro diálogo abierto no lo abre: quedarían dos apilados.
 * Se atiende en captura y no se deja seguir: la galería y las muestras montan su propia paleta, que también escucha el atajo.
 * Devuelve la función que deja de escuchar.
 */
export function escucharAtajoBuscador(ventana: Window, documento: Document, cambiar: (siguiente: (abierto: boolean) => boolean) => void): () => void {
  function atajo(e: KeyboardEvent) {
    if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "k") return;
    e.preventDefault();
    e.stopPropagation();
    // Se mira ahora, no dentro de la actualización del estado, que React puede ejecutar más tarde.
    const hayDialogo = documento.querySelector(DIALOGO_ABIERTO) !== null;
    cambiar((abierto) => !abierto && !hayDialogo);
  }
  ventana.addEventListener("keydown", atajo, { capture: true });
  return () => ventana.removeEventListener("keydown", atajo, { capture: true });
}
