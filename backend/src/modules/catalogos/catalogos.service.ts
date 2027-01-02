// SERVICE: aquí vive la lógica del módulo. El controller lo llama; él usa el repository.
import { Injectable } from '@nestjs/common';
import { CatalogosRepository } from './catalogos.repository';
import { CatalogoItem, TipoCatalogo } from './catalogos.types';

@Injectable()
export class CatalogosService {
  constructor(private readonly catalogos: CatalogosRepository) {}

  listar(tipo: TipoCatalogo): Promise<CatalogoItem[]> {
    return this.catalogos.listar(tipo);
  }
}
