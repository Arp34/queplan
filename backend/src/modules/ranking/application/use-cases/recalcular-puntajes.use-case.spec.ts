// Tests con puertos FALSOS: sin base de datos ni servicio C#, solo la lógica del caso de uso.
import { PeticionRanking, PlanParaRanking, ResultadoRanking } from '../../domain/ranking';
import { AsegurarPuntajesFrescosUseCase } from './asegurar-puntajes-frescos.use-case';
import { PLANES_POR_LOTE, RecalcularPuntajesUseCase } from './recalcular-puntajes.use-case';

const ahora = new Date('2027-01-08T12:00:00Z');

function plan(id: string): PlanParaRanking {
  return { id, promedio: 4, votos: 3, publicadoEn: ahora };
}

// Las funciones falsas se guardan aparte para revisar con qué se llamaron.
function preparar(planes: PlanParaRanking[], promedio: number | null) {
  const planesPublicados = jest.fn(() => Promise.resolve(planes));
  const promedioGlobal = jest.fn(() => Promise.resolve(promedio));
  const guardarPuntajes = jest.fn<Promise<void>, [ResultadoRanking[], Date]>(() =>
    Promise.resolve(),
  );
  const hayPuntajesViejos = jest.fn<Promise<boolean>, [Date]>(() => Promise.resolve(false));
  const calcular = jest.fn(({ planes: lote }: PeticionRanking) =>
    Promise.resolve(lote.map((p) => ({ id: p.id, puntaje: 1, bayes: 1, novedad: 0 }))),
  );
  const datos = { planesPublicados, promedioGlobal, guardarPuntajes, hayPuntajesViejos };
  const casoDeUso = new RecalcularPuntajesUseCase({ calcular }, datos);
  return { planesPublicados, guardarPuntajes, hayPuntajesViejos, calcular, datos, casoDeUso };
}

describe('RecalcularPuntajesUseCase', () => {
  it('usa m = 5 y el promedio global como C, y guarda con la hora del cálculo', async () => {
    const { calcular, guardarPuntajes, casoDeUso } = preparar([plan('a')], 4.2);
    await casoDeUso.ejecutar(ahora);
    expect(calcular).toHaveBeenCalledWith({ m: 5, c: 4.2, ahora, planes: [plan('a')] });
    expect(guardarPuntajes).toHaveBeenCalledWith(
      [{ id: 'a', puntaje: 1, bayes: 1, novedad: 0 }],
      ahora,
    );
  });

  it('sin calificaciones en la plataforma usa C = 3.5', async () => {
    const { calcular, casoDeUso } = preparar([plan('a')], null);
    await casoDeUso.ejecutar(ahora);
    expect(calcular.mock.calls[0][0].c).toBe(3.5);
  });

  it('manda los planes en lotes de 1000 como máximo (límite del contrato)', async () => {
    const planes = Array.from({ length: PLANES_POR_LOTE + 1 }, (_, i) => plan(`p${i}`));
    const { calcular, guardarPuntajes, casoDeUso } = preparar(planes, 4);
    await casoDeUso.ejecutar(ahora);
    expect(calcular.mock.calls.map(([p]) => p.planes.length)).toEqual([1000, 1]);
    expect(guardarPuntajes).toHaveBeenCalledTimes(2);
  });

  it('sin planes publicados no llama al cálculo', async () => {
    const { calcular, casoDeUso } = preparar([], null);
    await casoDeUso.ejecutar(ahora);
    expect(calcular).not.toHaveBeenCalled();
  });

  it('dos llamadas a la vez hacen un solo cálculo', async () => {
    const { planesPublicados, casoDeUso } = preparar([plan('a')], 4);
    await Promise.all([casoDeUso.ejecutar(ahora), casoDeUso.ejecutar(ahora)]);
    expect(planesPublicados).toHaveBeenCalledTimes(1);
    await casoDeUso.ejecutar(ahora); // terminada la primera, la siguiente sí calcula
    expect(planesPublicados).toHaveBeenCalledTimes(2);
  });
});

describe('AsegurarPuntajesFrescosUseCase', () => {
  it('recalcula solo si hay puntajes de hace más de 60 minutos', async () => {
    const { planesPublicados, hayPuntajesViejos, datos, casoDeUso } = preparar([plan('a')], 4);
    const asegurar = new AsegurarPuntajesFrescosUseCase(datos, casoDeUso);

    await asegurar.ejecutar(ahora);
    expect(planesPublicados).not.toHaveBeenCalled();
    expect(hayPuntajesViejos).toHaveBeenCalledWith(new Date('2027-01-08T11:00:00Z'));

    hayPuntajesViejos.mockResolvedValue(true);
    await asegurar.ejecutar(ahora);
    expect(planesPublicados).toHaveBeenCalledTimes(1);
  });
});
