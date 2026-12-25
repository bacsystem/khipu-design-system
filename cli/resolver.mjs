// Resolución de los nombres que recibe `add`. Un nombre corto puede estar en más de un item (`calendario` es un componente y
// también su lógica en lib/): si uno de ellos ya trae como dependencia a todos los demás, copiarlo los copia todos y se elige;
// si no, no hay forma de saber cuál se quería (`components/movimiento` y `lib/movimiento` no se conocen) y es ambiguo (#135).

/** Claves que se copian con `clave`: ella y sus dependencias, directas e indirectas. */
function alcanzables(items, clave, vistas = new Set()) {
  if (vistas.has(clave) || !items[clave]) return vistas;
  vistas.add(clave);
  for (const dependencia of items[clave].registryDependencies) alcanzables(items, dependencia, vistas);
  return vistas;
}

/** `{ clave }` del item pedido (por clave completa o nombre corto), `{ ambiguas }` si hay que elegir, o `{}` si no existe. */
export function porNombre(items, nombre) {
  if (Object.hasOwn(items, nombre)) return { clave: nombre };
  const claves = Object.keys(items).filter((c) => items[c].name === nombre);
  if (claves.length <= 1) return { clave: claves[0] };
  const clave = claves.find((c) => {
    const copia = alcanzables(items, c);
    return claves.every((otra) => copia.has(otra));
  });
  return clave ? { clave } : { ambiguas: claves.sort() };
}
