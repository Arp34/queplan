// Test unitario del service con un repository FALSO: no necesita base de datos,
// corre en milisegundos y prueba solo la lógica del service.
import { CatalogosRepository } from './catalogos.repository';
import { CatalogosService } from './catalogos.service';
import { CatalogoItem, TipoCatalogo } from './catalogos.types';

describe('CatalogosService', () => {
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
  let service: CatalogosService;

  beforeEach(() => {
    listar = jest.fn((tipo: TipoCatalogo) => Promise.resolve(datos[tipo]));
    // Solo hace falta el método que usa el service; el cast evita fingir el resto.
    const repositorio = { listar } as unknown as CatalogosRepository;
    service = new CatalogosService(repositorio);
  });

  it('devuelve el catálogo pedido en el orden del repository', async () => {
    await expect(service.listar('categorias')).resolves.toEqual(datos.categorias);
    expect(listar).toHaveBeenCalledWith('categorias');
  });

  it('pide al repository el tipo exacto (zonas e ideal-para)', async () => {
    await expect(service.listar('zonas')).resolves.toEqual(datos.zonas);
    await expect(service.listar('ideal-para')).resolves.toEqual(datos['ideal-para']);
    expect(listar).toHaveBeenNthCalledWith(1, 'zonas');
    expect(listar).toHaveBeenNthCalledWith(2, 'ideal-para');
  });
});
