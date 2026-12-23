### Added
- **`GrupoEntrada`** (`formularios/grupo-entrada`): una `Entrada` con `prefijo`, `sufijo`, `accionInicio` y `accionFin` (botón o `SelectCampo`) en una sola caja de `h-control`, con un solo anillo de foco y enlazada con `Campo`. Con `useGrupoEntrada` y las recetas `GRUPO_CAMPO`/`CAMPO_EN_GRUPO`.
- `SelectTrigger` gana `size="grupo"`.
- Para usarlo con copias hechas con la CLI, vuelve a copiar `entrada.tsx` y `select-campo.tsx` (además de `ui/select` y `lib/estilos`); con las anteriores se ve un borde doble. Fuera del grupo no cambian.
