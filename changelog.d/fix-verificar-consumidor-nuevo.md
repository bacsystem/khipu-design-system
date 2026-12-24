### Changed
- **`khipu-ds verificar` ya no cuenta lo que `add` copia sin cambios, y `--estricto` puede fallar tras actualizar:** si tu `--baseline` tiene hallazgos de ese código, ahora sobran y con `--estricto` sale con 1. Pasa una vez `--podar`. Verifica con la misma versión con la que copiaste (`npx github:bacsystem/khipu-design-system#vX.Y.Z verificar`), o vuelve a copiar con `add --force` (pisa tus cambios en esos archivos): si no, las líneas que el kit cambió después se cuentan como tuyas (#219).

### Fixed
- `khipu-ds verificar`: un proyecto recién creado con `add` sale en verde (lo que edites en los archivos copiados se sigue revisando), ya revisa la altura de un control con llaves anidadas antes de `className` (`accionInicio={<SelectCampo value={pais} />}`) y los avisos dicen la altura real del token (32 px, no 34) (#219).
