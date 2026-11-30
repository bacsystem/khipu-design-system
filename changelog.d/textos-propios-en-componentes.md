### Added
- Los textos en castellano que seis componentes escribían a mano llegan ahora por una prop opcional, con el castellano como valor por defecto (sin pasarla no cambia nada; una app en otro idioma la traduce):
  - **`ConfirmacionEnLinea`**: `textoCancelar` (por defecto «Cancelar»).
  - **`BotonCopiar`**: `textoCopiado` (por defecto «Copiado»); con `etiqueta`, el texto visible es `titulo` y no un «Copiar» fijo.
  - **`Spinner`**: `etiqueta` (por defecto «Cargando»), el `aria-label` del indicador.
  - **`Banner`**: `etiquetaCerrar` (por defecto «Cerrar aviso»).
  - **`PopoverHeader`**: `etiquetaCerrar` (por defecto «Cerrar»).
  - **`EntradaMonto`**: `etiquetaMoneda` (por defecto «Moneda»), el nombre del selector de moneda.
