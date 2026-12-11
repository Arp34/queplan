// MÓDULO: conecta las piezas. Aquí, y solo aquí, se dice qué implementación cumple cada puerto.
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CATALOGO_REPOSITORY } from './application/ports/catalogo-repository.port';
import { ListarCatalogoUseCase } from './application/use-cases/listar-catalogo.use-case';
import {
  CategoriaEntity,
  IdealParaEntity,
  ZonaEntity,
} from './infrastructure/persistence/catalogo.entity';
import { TypeormCatalogoRepository } from './infrastructure/persistence/typeorm-catalogo.repository';
import { CatalogosController } from './presentation/controllers/catalogos.controller';

@Module({
  imports: [TypeOrmModule.forFeature([CategoriaEntity, ZonaEntity, IdealParaEntity])],
  controllers: [CatalogosController],
  providers: [
    ListarCatalogoUseCase,
    { provide: CATALOGO_REPOSITORY, useClass: TypeormCatalogoRepository },
  ],
  // Otros módulos (planes, búsqueda) usan el caso de uso, nunca el repositorio (regla 3).
  exports: [ListarCatalogoUseCase],
})
export class CatalogosModule {}
