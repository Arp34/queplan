// MÓDULO de ranking (#17): conecta cada puerto con su implementación.
import { Module } from '@nestjs/common';
import { DATOS_RANKING_PORT } from './application/ports/datos-ranking.port';
import { RANKING_PORT } from './application/ports/ranking.port';
import { SERVICIO_CALCULO_PORT } from './application/ports/servicio-calculo.port';
import { AsegurarPuntajesFrescosUseCase } from './application/use-cases/asegurar-puntajes-frescos.use-case';
import { RecalcularPuntajesUseCase } from './application/use-cases/recalcular-puntajes.use-case';
import { ClienteServicioCalculo } from './infrastructure/adapters/cliente-servicio-calculo';
import {
  HttpRankingAdapter,
  LocalRankingAdapter,
  RankingConRespaldoAdapter,
} from './infrastructure/adapters/ranking.adapters';
import { TypeormDatosRankingRepository } from './infrastructure/persistence/typeorm-datos-ranking.repository';

@Module({
  providers: [
    ClienteServicioCalculo,
    HttpRankingAdapter,
    LocalRankingAdapter,
    // El que se inyecta es el compuesto: intenta C# y, si falla, el local.
    { provide: RANKING_PORT, useClass: RankingConRespaldoAdapter },
    { provide: DATOS_RANKING_PORT, useClass: TypeormDatosRankingRepository },
    { provide: SERVICIO_CALCULO_PORT, useExisting: ClienteServicioCalculo },
    RecalcularPuntajesUseCase,
    AsegurarPuntajesFrescosUseCase,
  ],
  // Planes (#13) y calificaciones (#15) usan los casos de uso; reputación reutiliza el cliente
  // HTTP; health pregunta si C# está vivo.
  exports: [
    RecalcularPuntajesUseCase,
    AsegurarPuntajesFrescosUseCase,
    ClienteServicioCalculo,
    SERVICIO_CALCULO_PORT,
  ],
})
export class RankingModule {}
