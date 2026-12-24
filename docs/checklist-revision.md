# Errores conocidos: qué comprobar antes de abrir un PR

La revisión (`/pr-review`) busca estas clases en todos los PRs, y cada una que se escapa cuesta una ronda entera. Cada entrada nombra el PR o el issue donde apareció; un PR o issue que aún está abierto es del lote siguiente. Las retros de `docs/retros/` añaden las nuevas.

## Changelog

- **Un cambio de comportamiento visible va en `### Changed`, en negrita, con los archivos que hay que volver a copiar**: un valor por defecto que cambia, una prop renombrada o quitada, un cambio de ARIA o de layout que el consumidor ve. Nunca en `### Fixed`. (#202, #207, #217)
- **Todo lo que el cuerpo del PR dice que cambió para el consumidor está en el fragmento.** El fragmento es la nota que leen las apps al subir de versión, no el cuerpo del PR. (#217, #246)

## Tests

- **El test clave falla con el defecto.** Rompe a mano lo que protege y míralo en rojo. Una guarda que recorre `src/` buscando un patrón se prueba con una mutación por cada forma que promete cubrir: cada prefijo (`focus:`, `focus-visible:`, `focus-within:`), cada variante y cada opacidad. (#232, #272)

## Documentación

- **Un componente tiene un solo valor en todo el documento.** Si una sección nueva da una altura, una regla o un nombre, busca el mismo componente en las otras secciones (`grep`) y en los patrones que lo usan. (#268)

## Accesibilidad

- **Una prop que da el nombre accesible no pasa a opcional sin un respaldo**: que tome el nombre de `Campo`, o un aviso en desarrollo si no lo tiene. (#236)
- **El foco se escribe con `FOCO`, `FOCO_INTERIOR` o `FOCO_INVERTIDO`**, nunca con `ring-*` solo, Al pasar un control de `ring` a `outline`, busca las recetas vecinas que retocaban la propiedad vieja (`ring-offset-0`, `ring-*` en un selector descendiente) y actualízalas: siguen ahí y ya no hacen lo que dicen. (#267, #270)

## Compatibilidad

- **Nada de APIs más nuevas que lo que soportan los navegadores y Next 15.5 del contrato**: una opción de `Intl` de ES2023 lanza `RangeError` en un motor que no la conoce, no se ignora. Una clave de `next.config` que Next 15 no conoce da un aviso. (#235, #208)

## Rendimiento y layout

- **Nada de leer el layout después de escribirlo en cada render** (`height = "auto"` y después `scrollHeight`, en un efecto sin dependencias). (#239)
- **Un `max-height` va con su `overflow` en los mismos anchos.** (#220)

## Antes de pedir la revisión

- **La rama no está en conflicto con `main`**: `gh pr view N --json mergeable`. (#261)
