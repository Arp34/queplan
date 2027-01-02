// Casos de referencia U1–U5 de la sección 11 de las reglas de negocio (los mismos del contrato
// y de los tests de C#).
import { calcularReputacion, UsuarioParaReputacion } from './reputacion.rules';

const usuario = (
  id: string,
  planesPublicados: number,
  calificacionesDadas: number,
  promedioRecibido: number | null,
  votosRecibidos: number,
  reportesConfirmados30d: number,
): UsuarioParaReputacion => ({
  id,
  planesPublicados,
  calificacionesDadas,
  promedioRecibido,
  votosRecibidos,
  reportesConfirmados30d,
});

describe('calcularReputacion (casos de referencia U1–U5)', () => {
  const resultados = calcularReputacion({
    m: 5,
    c: 4.0,
    usuarios: [
      usuario('U1', 2, 10, 5, 3, 0),
      usuario('U2', 3, 5, 3.8, 10, 0),
      usuario('U3', 8, 0, 4.5, 20, 0),
      usuario('U4', 20, 3, 4.8, 50, 1),
      usuario('U5', 0, 0, null, 0, 0),
    ],
  });

  it.each([
    ['U1', 'nuevo-explorador', 'explorador-activo', 4.375, ['Publicar 1 plan(es) más']],
    [
      'U2',
      'explorador-activo',
      'guia-local',
      3.8667,
      ['Publicar 5 plan(es) más', 'Subir tu promedio ajustado a 4.00 (actual 3.87)'],
    ],
    ['U3', 'guia-local', 'referente', 4.4, ['Publicar 7 plan(es) más']],
    [
      'U4',
      'guia-local',
      'referente',
      4.7273,
      ['No tener reportes confirmados en los últimos 30 días'],
    ],
    [
      'U5',
      'nuevo-explorador',
      'explorador-activo',
      4.0,
      ['Publicar 3 plan(es) más', 'Dar 5 calificación(es) más'],
    ],
  ])('%s → %s', (id, nivel, siguienteNivel, promedioAjustado, faltantes) => {
    expect(resultados.find((r) => r.id === id)).toEqual({
      id,
      nivel,
      siguienteNivel,
      promedioAjustado,
      faltantes,
    });
  });

  it('un referente no tiene siguiente nivel ni faltantes', () => {
    const [referente] = calcularReputacion({
      m: 5,
      c: 4.0,
      usuarios: [usuario('R', 15, 0, 5, 40, 0)],
    });
    expect(referente).toMatchObject({ nivel: 'referente', siguienteNivel: null, faltantes: [] });
  });

  it('los niveles se evalúan de arriba hacia abajo: guía local sin haber calificado nunca', () => {
    // U3 no cumple «explorador activo» (0 calificaciones dadas) y aun así es guía local.
    expect(resultados.find((r) => r.id === 'U3')?.nivel).toBe('guia-local');
  });
});
