### Fixed
- **`styles.css`**: la regla que detiene `shimmer` con «reducir movimiento» va ahora también dentro de `@utility shimmer` (shadcn 4.24.1), así que la heredan sus variantes (`hover:shimmer`, `md:shimmer`…). La clase `shimmer` sin variante ya se detenía.
