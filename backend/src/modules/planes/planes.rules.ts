export interface ParadaConOrden {
  orden: number;
}

/**
 * Comprueba que las paradas tengan un orden consecutivo
 * desde 1 hasta N, sin huecos ni números repetidos.
 */
export function tieneOrdenConsecutivo(
  paradas: readonly ParadaConOrden[],
): boolean {
  if (paradas.length < 1 || paradas.length > 8) {
    return false;
  }

  const ordenes = paradas
    .map((parada) => parada.orden)
    .sort((a, b) => a - b);

  return ordenes.every((orden, indice) => orden === indice + 1);
}