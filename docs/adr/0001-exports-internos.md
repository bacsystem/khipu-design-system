# 0001. Qué promete el kit sobre un export marcado `@internal`

- **Estado:** aceptado
- **Fecha:** 2026-12-24
- **Decide:** architect
- **Origen:** revisión de #280 (#120), donde `formularios/entrada-fecha` exporta `EntradaFechaBase` como `@internal`

## Contexto

Cada archivo de `src/components/**` y `src/lib/*.ts` es una subruta pública del paquete (`package.json` `exports`) y la CLI lo copia tal cual. Para compartir código entre componentes sin barrel, a veces hay que exportar algo que no es para los consumidores. Hoy hay siete comentarios `@internal` en `main` (1cb4a62):

- `datos/nace-quieto.ts`;
- `datos/trazo-animado.tsx`, con dos: un reexport de `nace-quieto` para quien ya lo importaba de ahí, y una pieza que comparte `GraficoAnillos`;
- `formularios/rechazo-decimal.ts`, en la cabecera del archivo, así que en rigor no marca ningún export (ver Decisión, punto 1);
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
3. **Dejarlos en el `.d.ts` y declarar la regla.** Un export `@internal` no es API pública: puede cambiar de firma, moverse o desaparecer en cualquier versión, incluida una minor o una patch, sin pasar por deprecación. Lo que sí se promete es avisarlo en el changelog cuando cambia o desaparece (ver Decisión, punto 3).

## Decisión

**Opción 3.** El build no cambia, pero la regla se hace verificable con un guard (punto 5).

1. **El tag va en cada declaración.** `@internal` se escribe en el JSDoc inmediatamente encima de cada `export` interno (función, constante, tipo).
   - Un comentario de cabecera de archivo no cuenta. TypeScript lo asocia a la primera sentencia, que suele ser un `import`, y no marca ningún export. Es lo que pasa hoy en `formularios/rechazo-decimal.ts:3-6`.
   - Un archivo con exports públicos e internos los marca uno a uno.
   - Formato del JSDoc: «`@internal` Lo usa `<quién>`. No es API pública: puede cambiar o desaparecer en cualquier versión, sin deprecación previa (ADR 0001); usa `<el componente público>`». La última parte, solo cuando existe un componente público.
2. **Lo público no depende de lo interno.** Ninguna prop, tipo, parámetro ni retorno de un export público puede nombrar un tipo `@internal`, tampoco a través de `ComponentProps<typeof X>`, `Parameters<…>` u otros tipos derivados.
   - Si un público necesita ese tipo, el tipo es público y no lleva `@internal`.
   - El caso que motivó este ADR lo incumplía: en #280, `EntradaFecha(props: Omit<ComponentProps<typeof EntradaFechaBase>, "contenido">)`. El arreglo es un tipo público `PropsEntradaFecha`, del que sale `EntradaFechaBase`: `PropsEntradaFecha & { contenido?: … }`.
   - **`TextosAvisoDecimal` es público:** lo usan las props públicas de `EntradaDecimal` (`entrada-decimal.tsx:59`) y `EntradaMonto` (`entrada-monto.tsx:14`). No lleva `@internal`. Los demás exports de `rechazo-decimal.ts` se marcan uno a uno (punto 6).
3. **Changelog: un `@internal` que cambia sí se avisa,** aunque no pase por deprecación.
   - Si cambia de firma o de comportamiento, va en `### Changed`, sin negrita.
   - Si desaparece, va en `### Removed`, uno de los tipos válidos de `CONTRIBUTING.md`.
   - En los dos casos, con la mención «(`@internal`, ADR 0001)», para que quien dependa de él lo encuentre.
   - Por eso el JSDoc dice «sin deprecación previa» y no «sin aviso».
4. **Docs y galería:**
   - La galería no muestra un `@internal`.
   - La prosa de `docs/design-system.md` no documenta sus props ni su uso. Puede nombrarlo cuando explica una decisión de diseño de un componente público, marcado «(interno, ADR 0001)».
   - Las listas generadas de archivos (§19) los incluyen porque son subrutas reales, y no se tocan.
5. **Guard (#285, devops):** un test que emita los `.d.ts` de `src/components` y `src/lib` con `--stripInternal` en una carpeta temporal y los compile con `tsc --noEmit`. Falla si un tipo público referencia uno interno.
   - Con el código de #280 tal como estaba en `27612dd`, fallaría por `EntradaFecha`.
   - El build del paquete sigue sin `stripInternal`: el guard solo comprueba.
6. **Transición (#284, va antes que #285):** `main` (1cb4a62) incumple las reglas 1 y 4 en estos puntos, que se adaptan en un issue propio, antes o junto con el guard:
   - los siete comentarios `@internal` pasan al formato del punto 1, en cada declaración;
   - en `rechazo-decimal.ts`, `TextosAvisoDecimal` queda público y el resto se marca;
   - `docs/design-system.md:603` (`rechazo-decimal`) y `:852` (`useNaceQuieto`) se marcan «(interno, ADR 0001)».

   Hasta que ese issue entre, el guard no se activa en CI.
7. **`CONTRIBUTING.md`** recoge la regla en una línea, en la sección de cambios incompatibles, y enlaza este ADR. Lo edita el tech-lead, con la aprobación del dueño del repo.

## Consecuencias

- **Buenas:**
  - Ningún cambio en el build ni en `dist/`.
  - Los tres modos de consumo (CLI, paquete, copia a mano) reciben la misma regla.
  - Se puede refactorizar lo interno sin ciclo de deprecación.
- **Malas:**
  - Los `@internal` siguen en el autocompletado.
  - Un consumidor que no lea el JSDoc puede depender de uno y romperse en una minor.
  - Lo mitiga el JSDoc explícito y el aviso en el changelog cuando cambia o desaparece. No lo elimina.
  - Hasta que entren el guard y la transición (puntos 5 y 6), la regla 2 depende de la revisión.
- **Revisar esta decisión si:**
  - un consumidor reporta una rotura por un `@internal`;
  - o el número de exports `@internal` crece hasta que el autocompletado se vuelva confuso.

  En cualquiera de los dos casos, reconsiderar la opción 2 con su test.
