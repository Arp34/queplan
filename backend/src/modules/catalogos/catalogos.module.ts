// MÓDULO: junta las piezas del módulo (controller, service, repository) y decide qué se comparte.
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogosController } from './catalogos.controller';
import { CatalogosRepository } from './catalogos.repository';
import { CatalogosService } from './catalogos.service';
import { CategoriaEntity, IdealParaEntity, ZonaEntity } from './entities/catalogo.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CategoriaEntity, ZonaEntity, IdealParaEntity])],
  controllers: [CatalogosController],
  providers: [CatalogosService, CatalogosRepository],
  // Otros módulos (planes, búsqueda) usan el service, nunca el repository.
  exports: [CatalogosService],
})
export class CatalogosModule {}
