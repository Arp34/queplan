// MÓDULO: junta las piezas de usuarios y exporta solo el service.
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReputacionModule } from '../reputacion/reputacion.module';
import { UsuarioEntity } from './entities/usuario.entity';
import { UsuariosController } from './usuarios.controller';
import { UsuariosRepository } from './usuarios.repository';
import { UsuariosService } from './usuarios.service';

@Module({
  // ReputacionModule da ReputacionService: el nivel y los faltantes del perfil.
  imports: [TypeOrmModule.forFeature([UsuarioEntity]), ReputacionModule],
  controllers: [UsuariosController],
  providers: [UsuariosService, UsuariosRepository],
  exports: [UsuariosService],
})
export class UsuariosModule {}
