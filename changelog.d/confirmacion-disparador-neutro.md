### Changed
- **`ConfirmacionEnLinea`** (`patrones/confirmacion-en-linea`): el disparador («Revocar») deja de ser texto rojo suelto y pasa a ser el mismo botón neutro que las demás acciones de una fila (`ACCION_SECUNDARIA`, `h-control`, con su ícono). El rojo queda solo en el botón que confirma («Sí, revocar», `BOTON_DESTRUCTIVO`), y «Cancelar» es neutro (`ACCION_SECUNDARIA`). La API no cambia: mismas props. Los tres botones usan ahora las recetas del kit (píldora, `not-disabled:hover:`, sin `pointer-events-none`) en vez de una clase local.

### Fixed
- `docs/design-system.md`, «Botón deshabilitado + hover»: la regla decía que toda receta debía llevar `disabled:pointer-events-none`; desde #83 y #84 es al revés (`not-disabled:hover:`, sin `pointer-events-none`).
