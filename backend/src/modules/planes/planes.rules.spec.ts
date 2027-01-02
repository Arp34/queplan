import { describe, expect, it } from '@jest/globals';
import { tieneOrdenConsecutivo } from './planes.rules';

describe('tieneOrdenConsecutivo', () => {
  it('acepta una sola parada', () => {
    expect(tieneOrdenConsecutivo([{ orden: 1 }])).toBe(true);
  });

  it('acepta varias paradas consecutivas', () => {
    expect(
      tieneOrdenConsecutivo([
        { orden: 1 },
        { orden: 2 },
        { orden: 3 },
      ]),
    ).toBe(true);
  });

  it('acepta paradas recibidas en diferente orden', () => {
    expect(
      tieneOrdenConsecutivo([
        { orden: 3 },
        { orden: 1 },
        { orden: 2 },
      ]),
    ).toBe(true);
  });

  it('rechaza una lista vacía', () => {
    expect(tieneOrdenConsecutivo([])).toBe(false);
  });

  it('rechaza un orden que no comienza en 1', () => {
    expect(tieneOrdenConsecutivo([{ orden: 2 }])).toBe(false);
  });

  it('rechaza órdenes con saltos', () => {
    expect(
      tieneOrdenConsecutivo([
        { orden: 1 },
        { orden: 3 },
      ]),
    ).toBe(false);
  });

  it('rechaza órdenes repetidos', () => {
    expect(
      tieneOrdenConsecutivo([
        { orden: 1 },
        { orden: 1 },
      ]),
    ).toBe(false);
  });

  it('rechaza más de ocho paradas', () => {
    const paradas = Array.from({ length: 9 }, (_, indice) => ({
      orden: indice + 1,
    }));

    expect(tieneOrdenConsecutivo(paradas)).toBe(false);
  });
});