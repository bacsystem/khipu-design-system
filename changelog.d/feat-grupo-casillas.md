### Added
- **`Casilla indeterminado`** (`formularios/casilla`): guion y `aria-checked="mixed"`, el mismo dibujo que la casilla de `TablaDatos`. También `value`, lo que envía un `<form>` nativo. Sin las props nuevas no cambia.
- **`GrupoCasillas`** (`formularios/grupo-casillas`): leyenda, valor `string[]`, `seleccionarTodos` (padre indeterminado con selección parcial), `ayuda`/`error` y envío nativo con `nombre`.
- **`GrupoCampos`** (`formularios/grupo-campos`): `fieldset` + `legend` con el estilo de sección, para dividir un `Formulario` largo.
