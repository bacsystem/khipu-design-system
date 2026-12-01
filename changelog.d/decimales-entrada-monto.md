### Added
- **`EntradaMonto`** (`formularios/entrada-monto`): props `decimales` (2 por defecto, hasta 10) y `decimalesMinimos` (2 por defecto). Con `decimales={10}` el campo conserva lo que se teclea hasta 10 decimales (un precio unitario de SUNAT admite `An..12,10`) en vez de redondearlo a 2 en cada pulsación, y sin foco muestra el valor con al menos `decimalesMinimos` decimales sin cortar los demás (118 → «118.00», 118.5 → «118.50», 100.123456 → «100.123456»). Con los valores por defecto, un importe sigue siendo de 2 decimales.
- **`StepperNumerico`** (`formularios/stepper-numerico`): prop `decimales` (10 por defecto, hasta 10, `0` = enteros).
- `lib/decimal`: `textoConDecimales`, `moverValor`, `acotarDecimales` y `MAXIMO_DE_DECIMALES`.

### Changed
- **`EntradaMonto` con foco muestra el mismo número que sin foco, con los mismos ceros** (118.50, no 118.5) y sin separador de miles, para editarlo: antes, al enfocar, `118.00` pasaba a `118` y el campo cambiaba de formato.
- **`StepperNumerico` deja de ser un `NumberField` de base-ui y pasa a ser un campo de texto con rol `spinbutton`** (mismos botones −/+ con `etiquetaDisminuir`/`etiquetaAumentar`, ↑/↓ en el campo, `min`/`max`, misma apariencia). Acepta `,` o `.` como decimal con las mismas reglas que `EntradaDecimal`, y `paso="any"` se conserva (vale 1 en las flechas). Ya no tiene rueda del mouse ni el botón que repite al mantenerlo pulsado, y su campo crece con el texto (hasta 10 rem).

### Fixed
- `StepperNumerico` leía «1,5» como 15 (la coma era el separador de miles del locale `en-US`): la cantidad `1,5` se enviaba como 15 y el subtotal salía diez veces mayor. Ahora «1,5» vale 1.5 y «1.180,50» vale 1180.5, igual que en `EntradaMonto` y `EntradaDecimal`.
- `StepperNumerico` mostraba el valor cortado a 3 decimales (0.123456 se veía «0.123») aunque entregaba el completo, y no acotaba a 10 decimales (que el backend rechaza). Lo que se ve es lo que entrega, con tope de `decimales`.
- `ajustarDecimal` perdía cifras con 12 enteros y 10 decimales (`n * 10^decimales` pasaba de 2^53): ahora deja el número tal cual cuando ya no hay más precisión.
