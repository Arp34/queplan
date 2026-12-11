// Test unitario del caso de uso con un repositorio FALSO: no necesita base de datos,
// corre en milisegundos y prueba solo la lógica de esta capa.
import { CatalogoItem, TipoCatalogo } from '../../domain/catalogo-item';
import { CatalogoRepositoryPort } from '../ports/catalogo-repository.port';
import { ListarCatalogoUseCase } from './listar-catalogo.use-case';

describe('ListarCatalogoUseCase', () => {
  const datos: Record<TipoCatalogo, CatalogoItem[]> = {
    categorias: [
      { slug: 'comida', nombre: 'Comida y bebida' },
      { slug: 'cultura', nombre: 'Cultura y arte' },
    ],
    zonas: [{ slug: 'riomar', nombre: 'Riomar' }],
    'ideal-para': [{ slug: 'pareja', nombre: 'Pareja' }],
  };

  // La función falsa se guarda aparte para revisar con qué se llamó.
  let listar: jest.Mock<Promise<CatalogoItem[]>, [TipoCatalogo]>;
  let useCase: ListarCatalogoUseCase;

  beforeEach(() => {
    listar = jest.fn((tipo: TipoCatalogo) => Promise.resolve(datos[tipo]));
    const repositorio: CatalogoRepositoryPort = { listar };
    useCase = new ListarCatalogoUseCase(repositorio);
  });

  it('devuelve el catálogo pedido en el orden del repositorio', async () => {
    await expect(useCase.execute('categorias')).resolves.toEqual(datos.categorias);
    expect(listar).toHaveBeenCalledWith('categorias');
  });

  it('pide al repositorio el tipo exacto (zonas e ideal-para)', async () => {
    await expect(useCase.execute('zonas')).resolves.toEqual(datos.zonas);
    await expect(useCase.execute('ideal-para')).resolves.toEqual(datos['ideal-para']);
    expect(listar).toHaveBeenNthCalledWith(1, 'zonas');
    expect(listar).toHaveBeenNthCalledWith(2, 'ideal-para');
  });
});
