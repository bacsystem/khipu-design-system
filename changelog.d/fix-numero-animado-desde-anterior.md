### Fixed
- `NumeroAnimado` volvía a contar desde 0 cada vez que cambiaba `valor`: ahora cuenta desde el número que se está mostrando. Al montarse sigue contando desde 0, y con «reducir movimiento» salta al valor. Para tenerlo con la CLI, re-copia `patrones/numero-animado`.
