// Tests con dependencias FALSAS: sin base de datos ni servicio C#, solo la lógica del service.
import { ConfigService } from '@nestjs/config';
import { ModoRanking, VariablesDeEntorno } from '../../shared/config/env.validation';
import { RankingClient } from './clients/ranking.client';
import { RankingRepository } from './ranking.repository';
import { PeticionRanking, PlanParaRanking, ResultadoRanking } from './ranking.rules';
import { PLANES_POR_LOTE, RankingService } from './ranking.service';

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
  // El cliente de C# falso responde siempre: así se ve qué petición le llega.
  const calcular = jest.fn(({ planes: lote }: PeticionRanking) =>
    Promise.resolve(lote.map((p) => ({ id: p.id, puntaje: 1, bayes: 1, novedad: 0 }))),
  );
  const datos = { planesPublicados, promedioGlobal, guardarPuntajes, hayPuntajesViejos };
  const config = { get: () => ModoRanking.Http } as unknown as ConfigService<
    VariablesDeEntorno,
    true
  >;
  const service = new RankingService(
    datos as unknown as RankingRepository,
    { calcular } as unknown as RankingClient,
    config,
  );
  return { planesPublicados, guardarPuntajes, hayPuntajesViejos, calcular, service };
}

describe('RankingService.recalcular', () => {
  it('usa m = 5 y el promedio global como C, y guarda con la hora del cálculo', async () => {
    const { calcular, guardarPuntajes, service } = preparar([plan('a')], 4.2);
    await service.recalcular(ahora);
    expect(calcular).toHaveBeenCalledWith({ m: 5, c: 4.2, ahora, planes: [plan('a')] });
    expect(guardarPuntajes).toHaveBeenCalledWith(
      [{ id: 'a', puntaje: 1, bayes: 1, novedad: 0 }],
      ahora,
    );
  });

  it('sin calificaciones en la plataforma usa C = 3.5', async () => {
    const { calcular, service } = preparar([plan('a')], null);
    await service.recalcular(ahora);
    expect(calcular.mock.calls[0][0].c).toBe(3.5);
  });

  it('manda los planes en lotes de 1000 como máximo (límite del contrato)', async () => {
    const planes = Array.from({ length: PLANES_POR_LOTE + 1 }, (_, i) => plan(`p${i}`));
    const { calcular, guardarPuntajes, service } = preparar(planes, 4);
    await service.recalcular(ahora);
    expect(calcular.mock.calls.map(([p]) => p.planes.length)).toEqual([1000, 1]);
    expect(guardarPuntajes).toHaveBeenCalledTimes(2);
  });

  it('sin planes publicados no llama al cálculo', async () => {
    const { calcular, service } = preparar([], null);
    await service.recalcular(ahora);
    expect(calcular).not.toHaveBeenCalled();
  });

  it('dos llamadas a la vez hacen un solo cálculo', async () => {
    const { planesPublicados, service } = preparar([plan('a')], 4);
    await Promise.all([service.recalcular(ahora), service.recalcular(ahora)]);
    expect(planesPublicados).toHaveBeenCalledTimes(1);
    await service.recalcular(ahora); // terminada la primera, la siguiente sí calcula
    expect(planesPublicados).toHaveBeenCalledTimes(2);
  });

  it('si C# falla, calcula en local con las mismas fórmulas', async () => {
    const { calcular, guardarPuntajes, service } = preparar([plan('a')], 4);
    calcular.mockRejectedValueOnce(new Error('caído'));
    await service.recalcular(ahora);
    const [[resultados]] = guardarPuntajes.mock.calls;
    // Bayes de 3 votos de 4 con C = 4 es 4; publicado ahora, la novedad es 0.5.
    expect(resultados).toEqual([{ id: 'a', puntaje: 4.5, bayes: 4, novedad: 0.5 }]);
  });
});

describe('RankingService.asegurarFrescos', () => {
  it('recalcula solo si hay puntajes de hace más de 60 minutos', async () => {
    const { planesPublicados, hayPuntajesViejos, service } = preparar([plan('a')], 4);

    await service.asegurarFrescos(ahora);
    expect(planesPublicados).not.toHaveBeenCalled();
    expect(hayPuntajesViejos).toHaveBeenCalledWith(new Date('2027-01-08T11:00:00Z'));

    hayPuntajesViejos.mockResolvedValue(true);
    await service.asegurarFrescos(ahora);
    expect(planesPublicados).toHaveBeenCalledTimes(1);
  });
});
