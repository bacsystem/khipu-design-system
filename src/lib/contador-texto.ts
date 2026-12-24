/** Textos del contador de `AreaTexto`; se traducen pasando solo los que cambian. */
export type TextosContador = {
  /** Lo que se ve bajo el área. */
  contador: (usados: number, maximo: number) => string;
  /** Lo que se lee al entrar en el área. */
  descripcion: (usados: number, maximo: number) => string;
  /** Aviso cerca del límite; `restantes` es negativo si el texto se pasa. */
  restantes: (restantes: number) => string;
};

const caracteres = (n: number) => (n === 1 ? "1 carácter" : `${n} caracteres`);

export const TEXTOS_CONTADOR: TextosContador = {
  contador: (usados, maximo) => `${usados}/${maximo}`,
  descripcion: (usados, maximo) => `${usados} de ${caracteres(maximo)}`,
  restantes: (n) => (n < 0 ? `Sobran ${caracteres(-n)}` : `${n === 1 ? "Queda" : "Quedan"} ${caracteres(n)}`),
};

/** Cerca del límite es el último 10 %. Lejos de él no se anuncia nada. */
export function avisoRestantes(usados: number, maximo: number, texto: TextosContador["restantes"]): string {
  const restantes = maximo - usados;
  return restantes <= Math.ceil(maximo * 0.1) ? texto(restantes) : "";
}
