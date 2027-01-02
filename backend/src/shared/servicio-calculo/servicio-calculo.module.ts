// MÓDULO compartido del cliente HTTP del servicio C#. Lo importan ranking, reputación y la app
// (para GET /api/health), así hay una sola instancia y una sola configuración.
import { Module } from '@nestjs/common';
import { ServicioCalculoClient } from './servicio-calculo.client';

@Module({
  providers: [ServicioCalculoClient],
  exports: [ServicioCalculoClient],
})
export class ServicioCalculoModule {}
