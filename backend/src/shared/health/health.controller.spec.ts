import { ConfigService } from '@nestjs/config';
import { ModoRanking, VariablesDeEntorno } from '../config/env.validation';
import { HealthController } from './health.controller';

function controlador(modo: ModoRanking, disponible: boolean) {
  const servicio = { estaDisponible: jest.fn().mockResolvedValue(disponible) };
  const config = { get: () => modo } as unknown as ConfigService<VariablesDeEntorno, true>;
  return { servicio, health: new HealthController(servicio, config) };
}

describe('HealthController', () => {
  it('informa si el servicio C# responde', async () => {
    expect(await controlador(ModoRanking.Http, true).health.check()).toEqual({
      status: 'ok',
      ranking: 'ok',
    });
    expect(await controlador(ModoRanking.Http, false).health.check()).toEqual({
      status: 'ok',
      ranking: 'caido',
    });
  });

  it('en modo local no llama a C#', async () => {
    const { servicio, health } = controlador(ModoRanking.Local, true);
    expect(await health.check()).toEqual({ status: 'ok', ranking: 'local' });
    expect(servicio.estaDisponible).not.toHaveBeenCalled();
  });
});
