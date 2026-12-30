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

  it('si los datos cambian con un cálculo en curso, hace otra pasada y no se pierde el cambio', async () => {
    const planes = [plan('a')];
    const { calcular, guardarPuntajes, service } = preparar(planes, 4);
    // El primer cálculo se queda esperando hasta que el test llame a `terminar`.
    let terminar = () => {};
    const espera = new Promise<void>((resolve) => (terminar = resolve));
    calcular.mockImplementationOnce(async ({ planes: lote }) => {
      await espera;
      return lote.map((p) => ({ id: p.id, puntaje: 1, bayes: 1, novedad: 0 }));
    });

    const primera = service.recalcular(ahora);
    await new Promise(setImmediate); // el primer cálculo ya leyó los planes (3 votos)
    expect(calcular).toHaveBeenCalledTimes(1);

    planes[0] = { ...plan('a'), votos: 4 }; // llega una calificación nueva…
    const segunda = service.recalcular(ahora); // …y pide recalcular
    terminar();
    await Promise.all([primera, segunda]);

    expect(calcular.mock.calls.map(([p]) => p.planes[0].votos)).toEqual([3, 4]);
    expect(guardarPuntajes).toHaveBeenCalledTimes(2);
  });

  it('muchas llamadas durante un cálculo hacen una sola pasada más', async () => {
    const { planesPublicados, service } = preparar([plan('a')], 4);
    await Promise.all(Array.from({ length: 5 }, () => service.recalcular(ahora)));
    expect(planesPublicados).toHaveBeenCalledTimes(2);
    await service.recalcular(ahora); // ya no hay nada en curso: una pasada normal
    expect(planesPublicados).toHaveBeenCalledTimes(3);
  });

  it('si un cálculo falla, avisa del error y el siguiente funciona', async () => {
    const { planesPublicados, guardarPuntajes, service } = preparar([plan('a')], 4);
    planesPublicados.mockRejectedValueOnce(new Error('base caída'));
    await expect(service.recalcular(ahora)).rejects.toThrow('base caída');
    await service.recalcular(ahora);
    expect(guardarPuntajes).toHaveBeenCalledTimes(1);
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

describe('RankingService.asegurarPuntajesFrescos', () => {
  it('recalcula solo si hay puntajes de hace más de 60 minutos', async () => {
    const { planesPublicados, hayPuntajesViejos, service } = preparar([plan('a')], 4);

    await service.asegurarPuntajesFrescos(ahora);
    expect(planesPublicados).not.toHaveBeenCalled();
    expect(hayPuntajesViejos).toHaveBeenCalledWith(new Date('2027-01-08T11:00:00Z'));

    hayPuntajesViejos.mockResolvedValue(true);
    await service.asegurarPuntajesFrescos(ahora);
    expect(planesPublicados).toHaveBeenCalledTimes(1);
  });

  it('varias lecturas del feed a la vez comparten un solo cálculo', async () => {
    const { planesPublicados, hayPuntajesViejos, service } = preparar([plan('a')], 4);
    hayPuntajesViejos.mockResolvedValue(true);
    await Promise.all(Array.from({ length: 5 }, () => service.asegurarPuntajesFrescos(ahora)));
    expect(planesPublicados).toHaveBeenCalledTimes(1);
  });
});
