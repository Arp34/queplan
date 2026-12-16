// MÓDULO de reputación (#17). Reutiliza el cliente HTTP del módulo de ranking: un solo lugar
// habla con el servicio C#.
import { Module } from '@nestjs/common';
import { RankingModule } from '../ranking/ranking.module';
import { DATOS_REPUTACION_PORT } from './application/ports/datos-reputacion.port';
import { REPUTACION_PORT } from './application/ports/reputacion.port';
import { RecalcularNivelesUseCase } from './application/use-cases/recalcular-niveles.use-case';
import {
  HttpReputacionAdapter,
  LocalReputacionAdapter,
  ReputacionConRespaldoAdapter,
} from './infrastructure/adapters/reputacion.adapters';
import { TypeormDatosReputacionRepository } from './infrastructure/persistence/typeorm-datos-reputacion.repository';

@Module({
  imports: [RankingModule],
  providers: [
    HttpReputacionAdapter,
    LocalReputacionAdapter,
    { provide: REPUTACION_PORT, useClass: ReputacionConRespaldoAdapter },
    { provide: DATOS_REPUTACION_PORT, useClass: TypeormDatosReputacionRepository },
    RecalcularNivelesUseCase,
  ],
  exports: [RecalcularNivelesUseCase],
})
export class ReputacionModule {}
