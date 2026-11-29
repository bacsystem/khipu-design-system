### Fixed
- El `hover:` de las recetas de boton (`BOTON_*`, `ACCION_*`) y de `buttonVariants` solo aplica con el control habilitado (`not-disabled:hover:`): sin `pointer-events-none`, un boton deshabilitado volvia a cambiar de fondo al pasar el mouse. `not-disabled:` y no `enabled:` para que un enlace con `buttonVariants` (que no tiene `:enabled`) conserve su hover.
