### Fixed
- Con «reducir movimiento», `Sparkline`, `GraficoLineas` (trazo y área) y `GraficoDona` daban un error de hidratación: el servidor y el primer render del cliente no pintaban los mismos atributos. Ahora coinciden y la preferencia solo quita la animación. Para tenerlo con la CLI, re-copia `datos/trazo-animado` y `datos/grafico`.
