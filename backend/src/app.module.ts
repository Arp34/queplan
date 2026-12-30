import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogosModule } from './modules/catalogos/catalogos.module';
import { PlanesModule } from './modules/planes/planes.module';
import { RankingModule } from './modules/ranking/ranking.module';
import { ReputacionModule } from './modules/reputacion/reputacion.module';
import { validarEntorno, VariablesDeEntorno } from './shared/config/env.validation';
import { opcionesTypeorm } from './shared/database/typeorm.options';
import { HealthController } from './shared/health/health.controller';
import { ServicioCalculoModule } from './shared/servicio-calculo/servicio-calculo.module';
import { AuthModule } from './modules/auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, cache: true, validate: validarEntorno }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<VariablesDeEntorno, true>) =>
        opcionesTypeorm(config.get('DATABASE_URL', { infer: true })),
    }),
    // Cada módulo nuevo (auth, planes…) se registra aquí.
    AuthModule,
    CatalogosModule,
    PlanesModule,
    RankingModule,
    ReputacionModule,
    // Para GET /api/health (pregunta si el servicio C# está vivo).
    ServicioCalculoModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
