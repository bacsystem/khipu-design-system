### Fixed

- `khipu-ds verificar` numera las líneas de los hallazgos y exenciones en tiempo lineal: en un archivo con muchos hallazgos (o muchos `estilos-ok`) el análisis ya no crece con el cuadrado del tamaño (#303). Las líneas, la salida, el código de salida y la baseline no cambian. Re-copiar: nada (la CLI se ejecuta desde el paquete).
