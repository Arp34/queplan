import {
  calcularReputacion,
  Nivel,
  PeticionReputacion,
  UsuarioParaReputacion,
} from '../../domain/reputacion';
import { RecalcularNivelesUseCase } from './recalcular-niveles.use-case';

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
  // El cálculo falso usa el local de verdad: así el test revisa también lo que se guarda.
  const calcular = jest.fn((p: PeticionReputacion) => Promise.resolve(calcularReputacion(p)));
  const casoDeUso = new RecalcularNivelesUseCase(
    { calcular },
    { usuarios, promedioGlobal, guardarNiveles },
  );
  return { usuarios, guardarNiveles, calcular, casoDeUso };
}

describe('RecalcularNivelesUseCase', () => {
  const ahora = new Date('2027-01-31T12:00:00Z');

  it('calcula con m = 5 y C global, guarda el nivel y devuelve los faltantes', async () => {
    const { calcular, guardarNiveles, casoDeUso } = preparar(4.1);
    const [resultado] = await casoDeUso.ejecutar(['u1'], ahora);

    expect(calcular).toHaveBeenCalledWith({ m: 5, c: 4.1, usuarios: [activo] });
    expect(guardarNiveles).toHaveBeenCalledWith([{ id: 'u1', nivel: 'explorador-activo' }]);
    expect(resultado.siguienteNivel).toBe('guia-local');
  });

  it('cuenta los reportes de los últimos 30 días y quita ids repetidos', async () => {
    const { usuarios, casoDeUso } = preparar(null);
    await casoDeUso.ejecutar(['u1', 'u1'], ahora);
    expect(usuarios).toHaveBeenCalledWith(['u1'], new Date('2027-01-01T12:00:00Z'));
  });

  it('sin usuarios no consulta nada', async () => {
    const { usuarios, casoDeUso } = preparar(null);
    expect(await casoDeUso.ejecutar([], ahora)).toEqual([]);
    expect(usuarios).not.toHaveBeenCalled();
  });
});
