// SERVICE del feed público (#18). También lo usará la búsqueda con IA (#22):
// la IA solo traduce la frase a estos mismos filtros.
import { Injectable, Logger } from '@nestjs/common';
import { paginate, type Paginated } from '../../shared/pagination/pagination';
import { RankingService } from '../ranking/ranking.service';
import { BusquedaPlanesRepository } from './busqueda-planes.repository';
import {
  CriteriosBusqueda,
  FiltrosPlanes,
  limitesDeRango,
  TarjetaPlan,
} from './busqueda-planes.rules';

export interface Paginacion {
  page: number;
  limit: number;
}

@Injectable()
export class BusquedaPlanesService {
  private readonly logger = new Logger(BusquedaPlanesService.name);

  constructor(
    private readonly planes: BusquedaPlanesRepository,
    private readonly ranking: RankingService,
  ) {}

  async buscar(filtros: FiltrosPlanes, paginacion: Paginacion): Promise<Paginated<TarjetaPlan>> {
    // El feed es la página principal: si el recálculo falla, se muestra con los puntajes
    // que ya estaban guardados en vez de responder un error.
    try {
      await this.ranking.asegurarPuntajesFrescos();
    } catch (error) {
      this.logger.warn(`No se pudieron refrescar los puntajes: ${String(error)}`);
    }

    const { tarjetas, total } = await this.planes.buscar(this.criterios(filtros, paginacion));
    return paginate(tarjetas, total, paginacion);
  }

  // Solo se copian los filtros que traen valor, para que el repositorio no reciba
  // `undefined` ni textos vacíos.
  private criterios(filtros: FiltrosPlanes, { page, limit }: Paginacion): CriteriosBusqueda {
    const criterios: CriteriosBusqueda = { offset: (page - 1) * limit, limit };
    const { categoria, zona, idealPara, autorId, rango } = filtros;
    if (categoria) criterios.categoria = categoria;
    if (zona) criterios.zona = zona;
    if (idealPara) criterios.idealPara = idealPara;
    if (autorId) criterios.autorId = autorId;

    const texto = filtros.texto?.trim();
    if (texto) criterios.texto = texto;

    if (rango) {
      const { min, max } = limitesDeRango(rango);
      criterios.costoMin = min;
      if (max !== null) criterios.costoMax = max;
    }
    return criterios;
  }
}
