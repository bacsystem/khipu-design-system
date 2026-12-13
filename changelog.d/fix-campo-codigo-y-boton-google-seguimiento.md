### Changed
- `CampoCodigo` (`formularios/campo-codigo`) toma sus manejadores de teclado, pegado, cambio y foco de `crearControlCodigo` (`lib/codigo-verificacion`), sin React ni DOM, que ahora tienen pruebas propias. El comportamiento no cambia; si usas la CLI, vuelve a copiar `formularios/campo-codigo` junto con `lib/codigo-verificacion` (el componente importa la función nueva).
