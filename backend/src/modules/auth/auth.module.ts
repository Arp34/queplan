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

@Module({
  imports: [
    UsuariosModule,
    JwtModule.register({}),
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
  ],
})
export class AuthModule {}
