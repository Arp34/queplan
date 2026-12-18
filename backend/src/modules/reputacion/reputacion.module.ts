// MÓDULO de reputación (#17). Usa el cliente compartido del servicio C# (shared/servicio-calculo):
// un solo lugar habla con C#.
import { Module } from '@nestjs/common';
import { ServicioCalculoModule } from '../../shared/servicio-calculo/servicio-calculo.module';
import { ReputacionClient } from './clients/reputacion.client';
import { ReputacionRepository } from './reputacion.repository';
import { ReputacionService } from './reputacion.service';

@Module({
  imports: [ServicioCalculoModule],
  providers: [ReputacionService, ReputacionRepository, ReputacionClient],
  exports: [ReputacionService],
})
export class ReputacionModule {}
