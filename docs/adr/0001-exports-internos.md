# 0001. Qué promete el kit sobre un export marcado `@internal`

- **Estado:** aceptado
- **Fecha:** 2026-12-24
- **Decide:** architect
- **Origen:** revisión de #280 (#120), donde `formularios/entrada-fecha` exporta `EntradaFechaBase` como `@internal`

## Contexto

Cada archivo de `src/components/**` y `src/lib/*.ts` es una subruta pública del paquete (`package.json` `exports`) y la CLI lo copia tal cual. Para compartir código entre componentes sin barrel, a veces hay que exportar algo que no es para los consumidores. Hoy hay siete exports marcados `@internal` en `main` (1cb4a62):

- `datos/nace-quieto.ts`;
- `datos/trazo-animado.tsx`, con dos: un reexport de `nace-quieto` para quien ya lo importaba de ahí, y una pieza que comparte `GraficoAnillos`;
- `formularios/rechazo-decimal.ts`;
- `navegacion/menu-acciones.tsx`;
- `ui/boton-cerrar.tsx`;
- `ui/grupo-botones.tsx`.

`#280` añade `EntradaFechaBase`.

`@internal` es solo un comentario. `scripts/build-paquete.mjs` compila con `tsc -p tsconfig.paquete.json` sin `stripInternal`, así que esos símbolos salen en el `.d.ts` de `dist/` y aparecen en el autocompletado del consumidor. Faltaba decir qué promete el kit sobre ellos.

## Opciones

1. **No prometer nada y dejarlo así.** Un consumidor que importe un `@internal` no tiene forma de saber si puede depender de él. Descartada.
2. **Excluirlos del `.d.ts` con `stripInternal`.**
   - A favor: desaparecen del autocompletado.
   - En contra:
     - Cambia el build, un flujo crítico.
     - `tsc` deja un `.d.ts` que no compila si otra declaración pública referencia un tipo `@internal`. Habría que revisar cada caso, y cada `@internal` nuevo puede romper el paquete.
     - Le quita los tipos a quien ya los importa. `trazo-animado` mantiene a propósito un reexport `@internal` «para quien ya lo importaba de aquí». Para esos consumidores, quitar el tipo es un cambio que rompe.
     - La CLI copia la fuente: quien consume así ve el símbolo igual.
     - Las dos últimas en contra son justamente lo que la opción quiere evitar.
3. **Dejarlos en el `.d.ts` y declarar la regla.** Un export `@internal` no es API pública: puede cambiar de firma, moverse o desaparecer en cualquier versión, incluida una minor o una patch, sin pasar por deprecación. Lo que sí se promete es avisarlo en el changelog cuando cambia.

## Decisión

**Opción 3.** No se cambia el build.

- **El JSDoc** de todo export `@internal` empieza con `@internal`, dice quién lo usa y termina con «No es API pública: puede cambiar sin aviso; usa `<el componente público>`», cuando hay uno.
- **Docs y galería:** un `@internal` no aparece en la prosa de `docs/design-system.md` ni en la galería, y solo aparece en el changelog cuando cambia o desaparece. En ese caso va en `### Changed`, sin negrita, porque no rompe API pública. Ejemplo: «`EntradaFechaBase` (`@internal`) cambia de firma».
- **Lo público no depende de lo interno:** ninguna prop ni tipo público puede tener un tipo `@internal` en su firma. Si un público lo necesita, ese tipo deja de ser `@internal`.
- **`CONTRIBUTING.md`** recoge la regla en una línea, en la sección de cambios incompatibles, y enlaza este ADR. Lo edita el tech-lead, con la aprobación del dueño del repo.
- **Si el kit cambia de opinión:** que la opción 2 sea viable exige primero un test que compile `dist/**/*.d.ts` con `stripInternal` y falle si un tipo público referencia uno interno. Ese es el issue que habría que abrir para devops; hoy no hace falta.

## Consecuencias

- **Buenas:**
  - Ningún cambio en el build ni en `dist/`.
  - Los tres modos de consumo (CLI, paquete, copia a mano) reciben la misma regla.
  - Se puede refactorizar lo interno sin ciclo de deprecación.
- **Malas:**
  - Los `@internal` siguen en el autocompletado.
  - Un consumidor que no lea el JSDoc puede depender de uno y romperse en una minor.
  - Lo mitiga el JSDoc explícito y el aviso en el changelog cuando cambia. No lo elimina.
- **Revisar esta decisión si:**
  - un consumidor reporta una rotura por un `@internal`;
  - o el número de exports `@internal` crece hasta que el autocompletado se vuelva confuso.

  En cualquiera de los dos casos, reconsiderar la opción 2 con su test.
