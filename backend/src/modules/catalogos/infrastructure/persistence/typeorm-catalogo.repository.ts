// Implementación REAL del puerto con TypeORM. Es el único archivo del módulo que sabe
// que existe una base de datos. Devuelve objetos del dominio, nunca entidades de TypeORM.
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CatalogoItem, TipoCatalogo } from '../../domain/catalogo-item';
import { CatalogoRepositoryPort } from '../../application/ports/catalogo-repository.port';
import { CategoriaEntity, IdealParaEntity, ZonaEntity } from './catalogo.entity';

type CatalogoEntity = CategoriaEntity | ZonaEntity | IdealParaEntity;

@Injectable()
export class TypeormCatalogoRepository implements CatalogoRepositoryPort {
  private readonly repositorios: Record<TipoCatalogo, Repository<CatalogoEntity>>;

  constructor(
    @InjectRepository(CategoriaEntity) categorias: Repository<CategoriaEntity>,
    @InjectRepository(ZonaEntity) zonas: Repository<ZonaEntity>,
    @InjectRepository(IdealParaEntity) idealPara: Repository<IdealParaEntity>,
  ) {
    this.repositorios = { categorias, zonas, 'ideal-para': idealPara };
  }

  async listar(tipo: TipoCatalogo): Promise<CatalogoItem[]> {
    const filas = await this.repositorios[tipo].find({ order: { orden: 'ASC' } });
    return filas.map(({ slug, nombre }) => ({ slug, nombre }));
  }
}
