// Tests con dependencias FALSAS: sin base de datos ni servicio C#, solo la lógica del service.
import { ConfigService } from '@nestjs/config';
import { ModoRanking, VariablesDeEntorno } from '../../shared/config/env.validation';
import { ReputacionClient } from './clients/reputacion.client';
import { ReputacionRepository } from './reputacion.repository';
import {
  calcularReputacion,
  Nivel,
  PeticionReputacion,
  UsuarioParaReputacion,
} from './reputacion.rules';
import { ReputacionService } from './reputacion.service';

const activo: UsuarioParaReputacion = {
  id: 'u1',
  planesPublicados: 3,
  calificacionesDadas: 5,
  promedioRecibido: null,
  votosRecibidos: 0,
  reportesConfirmados30d: 0,
};

function preparar(promedio: number | null) {
  const usuarios = jest.fn<Promise<UsuarioParaReputacion[]>, [string[], Date]>(() =>
    Promise.resolve([activo]),
  );
  const promedioGlobal = jest.fn(() => Promise.resolve(promedio));
  const guardarNiveles = jest.fn<Promise<void>, [{ id: string; nivel: Nivel }[]]>(() =>
    Promise.resolve(),
  );
  // El cliente de C# falso usa las reglas locales de verdad: así el test revisa también lo que se guarda.
  const calcular = jest.fn((p: PeticionReputacion) => Promise.resolve(calcularReputacion(p)));
  const config = { get: () => ModoRanking.Http } as unknown as ConfigService<
    VariablesDeEntorno,
    true
  >;
  const service = new ReputacionService(
    { usuarios, promedioGlobal, guardarNiveles } as unknown as ReputacionRepository,
    { calcular } as unknown as ReputacionClient,
    config,
  );
  return { usuarios, guardarNiveles, calcular, service };
}

describe('ReputacionService.recalcularNiveles', () => {
  const ahora = new Date('2027-01-31T12:00:00Z');

  it('calcula con m = 5 y C global, guarda el nivel y devuelve los faltantes y los contadores', async () => {
    const { calcular, guardarNiveles, service } = preparar(4.1);
    const [resultado] = await service.recalcularNiveles(['u1'], ahora);

    expect(calcular).toHaveBeenCalledWith({ m: 5, c: 4.1, usuarios: [activo] });
    expect(guardarNiveles).toHaveBeenCalledWith([{ id: 'u1', nivel: 'explorador-activo' }]);
    expect(resultado.siguienteNivel).toBe('guia-local');
    expect(resultado).toMatchObject({ planesPublicados: 3, calificacionesDadas: 5 });
  });

  it('cuenta los reportes de los últimos 30 días y quita ids repetidos', async () => {
    const { usuarios, service } = preparar(null);
    await service.recalcularNiveles(['u1', 'u1'], ahora);
    expect(usuarios).toHaveBeenCalledWith(['u1'], new Date('2027-01-01T12:00:00Z'));
  });

  it('sin usuarios no consulta nada', async () => {
    const { usuarios, service } = preparar(null);
    expect(await service.recalcularNiveles([], ahora)).toEqual([]);
    expect(usuarios).not.toHaveBeenCalled();
  });

  it('si C# falla, calcula el nivel en local', async () => {
    const { calcular, guardarNiveles, service } = preparar(4.1);
    calcular.mockRejectedValueOnce(new Error('caído'));
    await service.recalcularNiveles(['u1'], ahora);
    expect(guardarNiveles).toHaveBeenCalledWith([{ id: 'u1', nivel: 'explorador-activo' }]);
  });
});
