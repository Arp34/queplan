import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { USUARIO_REPOSITORY } from './application/ports/usuario-repository.port';
import { UsuarioEntity } from './infrastructure/persistence/usuario.entity';
import { TypeormUsuarioRepository } from './infrastructure/persistence/typeorm-usuario.repository';

@Module({
  imports: [TypeOrmModule.forFeature([UsuarioEntity])],
  providers: [
    {
      provide: USUARIO_REPOSITORY,
      useClass: TypeormUsuarioRepository,
    },
  ],
  exports: [USUARIO_REPOSITORY],
})
export class UsuariosModule {}
