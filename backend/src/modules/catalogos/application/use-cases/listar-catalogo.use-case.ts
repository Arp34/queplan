// CASO DE USO: una acción del sistema, en un solo archivo. Orquesta el dominio y los puertos.
// No importa TypeORM ni Axios: recibe el puerto por inyección (convenciones, regla 2).
import { Inject, Injectable } from '@nestjs/common';
import { CatalogoItem, TipoCatalogo } from '../../domain/catalogo-item';
import {
  CATALOGO_REPOSITORY,
  type CatalogoRepositoryPort,
} from '../ports/catalogo-repository.port';

@Injectable()
export class ListarCatalogoUseCase {
  constructor(
    @Inject(CATALOGO_REPOSITORY)
    private readonly catalogos: CatalogoRepositoryPort,
  ) {}

  execute(tipo: TipoCatalogo): Promise<CatalogoItem[]> {
    return this.catalogos.listar(tipo);
  }
}
