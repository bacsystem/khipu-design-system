### Added
- **`EntradaHora`** (`formularios/entrada-hora`): hora que se teclea o se elige de una lista cada `paso` minutos. Valor `"HH:mm"` (o `"HH:mm:ss"` con `segundos`) en 24 h; `ciclo="12"` la muestra con a. m./p. m. traducibles sin depender del `locale`. Con `min`/`max`, `limpiable`, `nombre`, `textos`, `onInvalido` y el enlace con `Campo`.
- **`EntradaFechaHora`** (`formularios/entrada-fecha-hora`): `EntradaFecha` + `EntradaHora` con un solo valor `"YYYY-MM-DDTHH:mm"` en hora local, sin zona; `""` mientras falte una parte.
