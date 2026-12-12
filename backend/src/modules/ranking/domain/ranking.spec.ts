// Casos de referencia de la sección 11 de las reglas de negocio. El servicio C# tiene los mismos
// tests: si los dos pasan, NestJS y C# calculan exactamente igual.
import { redondear } from './formulas';
import { calcularRanking } from './ranking';

describe('calcularRanking (casos de referencia A–E)', () => {
  const ahora = new Date('2026-12-20T12:00:00Z');
  const resultados = calcularRanking({
    m: 5,
    c: 4.0,
    ahora,
    planes: [
      { id: 'A', promedio: 5, votos: 1, publicadoEn: new Date('2026-11-20T12:00:00Z') },
      { id: 'B', promedio: 4.6, votos: 40, publicadoEn: new Date('2026-11-20T12:00:00Z') },
      { id: 'C', promedio: null, votos: 0, publicadoEn: new Date('2026-12-20T12:00:00Z') },
      { id: 'D', promedio: 3, votos: 10, publicadoEn: new Date('2026-12-13T12:00:00Z') },
      { id: 'E', promedio: 4, votos: 2, publicadoEn: new Date('2026-11-30T12:00:00Z') },
    ],
  });

  it.each([
    ['A', 4.1667, 4.1667, 0],
    ['B', 4.5333, 4.5333, 0],
    ['C', 4.5, 4.0, 0.5],
    ['D', 3.5833, 3.3333, 0.25],
    ['E', 4.0, 4.0, 0],
  ])('plan %s → puntaje %d (bayes %d, novedad %d)', (id, puntaje, valorBayes, valorNovedad) => {
    expect(resultados.find((r) => r.id === id)).toEqual({
      id,
      puntaje,
      bayes: valorBayes,
      novedad: valorNovedad,
    });
  });

  it('devuelve los resultados en el mismo orden que los planes', () => {
    expect(resultados.map((r) => r.id)).toEqual(['A', 'B', 'C', 'D', 'E']);
  });

  it('ordenado por puntaje da el orden esperado del feed: B, C, A, E, D', () => {
    const orden = [...resultados].sort((x, y) => y.puntaje - x.puntaje).map((r) => r.id);
    expect(orden).toEqual(['B', 'C', 'A', 'E', 'D']);
  });
});

describe('redondear (punto medio alejándose de cero, como C#)', () => {
  it.each([
    [1.00005, 1.0001], // con Math.round(x * 10000) / 10000 daría 1
    [2.34565, 2.3457],
    [-2.34565, -2.3457],
    [3.86666666, 3.8667],
    [4, 4],
    [5.551115123125783e-17, 0], // restos de coma flotante (la novedad cerca de los 14 días)
    [1e21, 1e21],
  ])('%d → %d', (valor, esperado) => {
    expect(redondear(valor, 4)).toBe(esperado);
  });

  it('redondea también a 2 decimales (lo usa la reputación)', () => {
    expect(redondear(3.866666, 2)).toBe(3.87);
    expect(redondear(0.125, 2)).toBe(0.13);
  });
});
