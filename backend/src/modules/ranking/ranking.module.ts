// MÓDULO de ranking (#17): junta service, repository y cliente de C#; exporta solo el service.
import { Module } from '@nestjs/common';
import { ServicioCalculoModule } from '../../shared/servicio-calculo/servicio-calculo.module';
import { RankingClient } from './clients/ranking.client';
import { RankingRepository } from './ranking.repository';
import { RankingService } from './ranking.service';

@Module({
  imports: [ServicioCalculoModule],
  providers: [RankingService, RankingRepository, RankingClient],
  // Planes (#13) y calificaciones (#15) usarán RankingService.
  exports: [RankingService],
})
export class RankingModule {}
