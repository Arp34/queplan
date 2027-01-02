// MÓDULO: junta las piezas de auth y registra los guards globales (JWT y roles).
import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ThrottlerModule } from '@nestjs/throttler';

import { JwtAuthGuard } from '../../shared/auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../shared/auth/guards/roles.guard';
import { UsuariosModule } from '../usuarios/usuarios.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtAccessStrategy } from './jwt-access.strategy';
import { PasswordsService } from './passwords.service';
import { TokensService } from './tokens.service';

@Module({
  imports: [
    UsuariosModule,
    JwtModule.register({}),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    ThrottlerModule.forRoot([
      {
        ttl: 60_000,
        limit: 5,
      },
    ]),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    PasswordsService,
    TokensService,
    JwtAccessStrategy,
    JwtAuthGuard,
    RolesGuard,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    // El orden importa: primero se identifica al usuario (JWT) y después se comprueba su rol.
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
  // PasswordsService lo usa el seed para crear el admin con la misma protección.
  exports: [RolesGuard, PasswordsService],
})
export class AuthModule {}
