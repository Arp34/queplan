// Test unitario con dobles: ni base de datos ni servicio C#.
import { Logger } from '@nestjs/common';
import { RankingService } from '../ranking/ranking.service';
import { BusquedaPlanesRepository } from './busqueda-planes.repository';
import { CriteriosBusqueda, PaginaDePlanes, TarjetaPlan } from './busqueda-planes.rules';
import { BusquedaPlanesService } from './busqueda-planes.service';

const tarjeta: TarjetaPlan = {
  id: 'p1',
  titulo: 'Atardecer en el Malecón',
  portadaUrl: null,
  categoria: { slug: 'naturaleza', nombre: 'Naturaleza' },
  zona: { slug: 'riomar', nombre: 'Riomar' },
  costoPorPersona: 0,
  rango: 'gratis',
  promedio: 4.5,
  totalCalificaciones: 2,
  esMuestra: true,
  autor: { id: 'u1', nombre: 'Ana', nivel: 'guia-local' },
};

describe('BusquedaPlanesService', () => {
  let buscar: jest.Mock<Promise<PaginaDePlanes>, [CriteriosBusqueda]>;
  let asegurar: jest.Mock<Promise<void>, []>;
  let service: BusquedaPlanesService;
  const orden: string[] = [];

  beforeEach(() => {
    orden.length = 0;
    buscar = jest.fn<Promise<PaginaDePlanes>, [CriteriosBusqueda]>(() => {
      orden.push('buscar');
      return Promise.resolve({ tarjetas: [tarjeta], total: 25 });
    });
    asegurar = jest.fn<Promise<void>, []>(() => {
      orden.push('asegurar');
      return Promise.resolve();
    });
    const planes = { buscar } as unknown as BusquedaPlanesRepository;
    const ranking = { asegurarPuntajesFrescos: asegurar } as unknown as RankingService;
    service = new BusquedaPlanesService(planes, ranking);
  });

  it('refresca los puntajes antes de consultar', async () => {
    await service.buscar({}, { page: 1, limit: 12 });
    expect(orden).toEqual(['asegurar', 'buscar']);
  });

  it('convierte el rango en costos y la página en offset', async () => {
    await service.buscar(
      { categoria: 'comida', rango: 'economico', idealPara: 'pareja' },
      { page: 3, limit: 10 },
    );
    expect(buscar).toHaveBeenCalledWith({
      categoria: 'comida',
      idealPara: 'pareja',
      costoMin: 1,
      costoMax: 30_000,
      offset: 20,
      limit: 10,
    });
  });

  it('el rango alto no tiene tope de costo', async () => {
    await service.buscar({ rango: 'alto' }, { page: 1, limit: 12 });
    const criterios = buscar.mock.calls[0][0];
    expect(criterios.costoMin).toBe(80_001);
    expect(criterios).not.toHaveProperty('costoMax');
  });

  it('sin filtros no manda criterios vacíos', async () => {
    await service.buscar({ texto: '   ' }, { page: 1, limit: 12 });
    expect(buscar).toHaveBeenCalledWith({ offset: 0, limit: 12 });
  });

  it('quita los espacios del texto', async () => {
    await service.buscar({ texto: '  playa  ' }, { page: 1, limit: 12 });
    expect(buscar.mock.calls[0][0].texto).toBe('playa');
  });

  it('devuelve la respuesta paginada estándar', async () => {
    await expect(service.buscar({}, { page: 2, limit: 12 })).resolves.toEqual({
      data: [tarjeta],
      meta: { page: 2, limit: 12, total: 25, totalPages: 3 },
    });
  });

  // El feed es la página principal: si el recálculo falla, se muestra con los puntajes guardados.
  it('si el recálculo falla, igual devuelve los planes', async () => {
    const aviso = jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
    asegurar.mockRejectedValueOnce(new Error('base ocupada'));
    const respuesta = await service.buscar({}, { page: 1, limit: 12 });
    expect(respuesta.data).toEqual([tarjeta]);
    expect(aviso).toHaveBeenCalled();
    aviso.mockRestore();
  });
});
