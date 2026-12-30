import { limitesDeRango, RANGOS, rangoDeCosto } from './busqueda-planes.rules';

describe('rangos de presupuesto', () => {
  it.each([
    [0, 'gratis'],
    [1, 'economico'],
    [30_000, 'economico'],
    [30_001, 'moderado'],
    [80_000, 'moderado'],
    [80_001, 'alto'],
    [2_000_000, 'alto'],
  ])('un costo de %i es %s', (costo, rango) => {
    expect(rangoDeCosto(costo)).toBe(rango);
  });

  // Los dos caminos tienen que decir lo mismo: si un costo cae en un rango,
  // ese costo está dentro de los límites del rango.
  it.each(RANGOS)('los límites de %s coinciden con rangoDeCosto', (rango) => {
    const { min, max } = limitesDeRango(rango);
    expect(rangoDeCosto(min)).toBe(rango);
    if (max !== null) expect(rangoDeCosto(max)).toBe(rango);
  });
});
