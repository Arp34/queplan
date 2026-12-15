import { Module } from '@nestjs/common';

import { UsuariosModule } from '../usuarios/usuarios.module';
import { PASSWORD_HASHER } from './application/ports/password-hasher.port';
import { RegistrarUsuarioUseCase } from './application/use-cases/registrar-usuario.use-case';
import { BcryptPasswordHasherAdapter } from './infrastructure/adapters/bcrypt-password-hasher.adapter';
import { AuthController } from './presentation/controllers/auth.controller';

@Module({
  imports: [UsuariosModule],
  controllers: [AuthController],
  providers: [
    RegistrarUsuarioUseCase,
    {
      provide: PASSWORD_HASHER,
      useClass: BcryptPasswordHasherAdapter,
    },
  ],
})
export class AuthModule {}
