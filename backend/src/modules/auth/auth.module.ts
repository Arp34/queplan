import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerModule } from '@nestjs/throttler';

import { UsuariosModule } from '../usuarios/usuarios.module';

import { PASSWORD_HASHER } from './application/ports/password-hasher.port';
import { TOKEN_ISSUER } from './application/ports/token-issuer.port';
import { REFRESH_TOKEN_HASHER } from './application/ports/refresh-token-hasher.port';

import { RegistrarUsuarioUseCase } from './application/use-cases/registrar-usuario.use-case';
import { IniciarSesionUseCase } from './application/use-cases/iniciar-sesion.use-case';

import { BcryptPasswordHasherAdapter } from './infrastructure/adapters/bcrypt-password-hasher.adapter';
import { JwtTokenIssuerAdapter } from './infrastructure/adapters/jwt-token-issuer.adapter';
import { Sha256RefreshTokenHasherAdapter } from './infrastructure/adapters/sha256-refresh-token-hasher.adapter';

import { AuthController } from './presentation/controllers/auth.controller';
import { RenovarSesionUseCase } from './application/use-cases/renovar-sesion.use-case';

import { APP_GUARD } from '@nestjs/core';
import { PassportModule } from '@nestjs/passport';

import { CerrarSesionUseCase } from './application/use-cases/cerrar-sesion.use-case';
import { ObtenerUsuarioActualUseCase } from './application/use-cases/obtener-usuario-actual.use-case';

import { JwtAccessStrategy } from './infrastructure/strategies/jwt-access.strategy';
import { JwtAuthGuard } from '../../shared/auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../shared/auth/guards/roles.guard';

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
    RegistrarUsuarioUseCase,
    IniciarSesionUseCase,
    RenovarSesionUseCase,
    CerrarSesionUseCase,
    ObtenerUsuarioActualUseCase,
    JwtAccessStrategy,
    JwtAuthGuard,
    RolesGuard,
    {
      provide: PASSWORD_HASHER,
      useClass: BcryptPasswordHasherAdapter,
    },
    {
      provide: TOKEN_ISSUER,
      useClass: JwtTokenIssuerAdapter,
    },
    {
      provide: REFRESH_TOKEN_HASHER,
      useClass: Sha256RefreshTokenHasherAdapter,
    },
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

  exports: [RolesGuard],
})
export class AuthModule {}
