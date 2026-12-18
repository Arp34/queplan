// REPOSITORY: el único archivo del módulo que habla con la base de datos (TypeORM).
// Devuelve objetos simples, nunca entidades de TypeORM.
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CatalogoItem, TipoCatalogo } from './catalogos.types';
import { CategoriaEntity, IdealParaEntity, ZonaEntity } from './entities/catalogo.entity';

type CatalogoEntity = CategoriaEntity | ZonaEntity | IdealParaEntity;

@Injectable()
export class CatalogosRepository {
  private readonly repositorios: Record<TipoCatalogo, Repository<CatalogoEntity>>;

  constructor(
    @InjectRepository(CategoriaEntity) categorias: Repository<CategoriaEntity>,
    @InjectRepository(ZonaEntity) zonas: Repository<ZonaEntity>,
    @InjectRepository(IdealParaEntity) idealPara: Repository<IdealParaEntity>,
  ) {
    this.repositorios = { categorias, zonas, 'ideal-para': idealPara };
  }

  // Devuelve el catálogo en el orden en que se muestra.
  async listar(tipo: TipoCatalogo): Promise<CatalogoItem[]> {
    const filas = await this.repositorios[tipo].find({ order: { orden: 'ASC' } });
    return filas.map(({ slug, nombre }) => ({ slug, nombre }));
  }
}
