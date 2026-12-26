### Added

- **`DESHABILITADO`** (`lib/estilos`): la receta de `:disabled` del kit (cursor `not-allowed` y atenuado al 60 %) se exporta para usarla en controles propios; `CAMPO_BASE`, `SELECT_NATIVO` y `BotonCerrar` la usan y se ven igual que antes (#346). No cubre `aria-disabled`. Vuelve a copiar `lib/estilos.ts` y `ui/boton-cerrar.tsx`.
