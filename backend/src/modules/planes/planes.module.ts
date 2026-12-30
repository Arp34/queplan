// MÓDULO de planes (incluye paradas y fotos). Por ahora solo trae el feed (#18);
// crear, ver y editar planes los agrega el issue #13 aquí mismo.
import { Module } from '@nestjs/common';
import { RankingModule } from '../ranking/ranking.module';
import { BusquedaPlanesController } from './busqueda-planes.controller';
import { BusquedaPlanesRepository } from './busqueda-planes.repository';
import { BusquedaPlanesService } from './busqueda-planes.service';

@Module({
  imports: [RankingModule], // da RankingService
  controllers: [BusquedaPlanesController],
  providers: [BusquedaPlanesService, BusquedaPlanesRepository],
  // La búsqueda con IA (#22) reutiliza el mismo service con los filtros que traduce la IA.
  exports: [BusquedaPlanesService],
})
export class PlanesModule {}
