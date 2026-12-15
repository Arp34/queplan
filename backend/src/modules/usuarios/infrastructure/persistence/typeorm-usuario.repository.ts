import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { CrearUsuario, Usuario } from '../../domain/usuario';
import type { UsuarioRepositoryPort } from '../../application/ports/usuario-repository.port';
import { UsuarioEntity } from './usuario.entity';

@Injectable()
export class TypeormUsuarioRepository implements UsuarioRepositoryPort {
  constructor(
    @InjectRepository(UsuarioEntity)
    private readonly usuarios: Repository<UsuarioEntity>,
  ) {}

  async buscarPorEmail(email: string): Promise<Usuario | null> {
    const usuario = await this.usuarios.findOne({
      where: { email },
    });

    return usuario ? this.aDominio(usuario) : null;
  }

  async buscarPorId(id: string): Promise<Usuario | null> {
    const usuario = await this.usuarios.findOne({
      where: { id },
    });

    return usuario ? this.aDominio(usuario) : null;
  }

  async crear(datos: CrearUsuario): Promise<Usuario> {
    const nuevoUsuario = this.usuarios.create({
      nombre: datos.nombre,
      email: datos.email,
      passwordHash: datos.passwordHash,
      rol: datos.rol,
      nivel: 'nuevo-explorador',
      bio: null,
      fotoUrl: null,
      refreshTokenHash: null,
    });

    const usuarioGuardado = await this.usuarios.save(nuevoUsuario);

    return this.aDominio(usuarioGuardado);
  }

  async actualizarRefreshTokenHash(
    usuarioId: string,
    refreshTokenHash: string | null,
  ): Promise<void> {
    await this.usuarios.update({ id: usuarioId }, { refreshTokenHash });
  }

  private aDominio(usuario: UsuarioEntity): Usuario {
    return {
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email,
      passwordHash: usuario.passwordHash,
      rol: usuario.rol,
      nivel: usuario.nivel,
      bio: usuario.bio,
      fotoUrl: usuario.fotoUrl,
      refreshTokenHash: usuario.refreshTokenHash,
      creadoEn: usuario.creadoEn,
      actualizadoEn: usuario.actualizadoEn,
    };
  }
}
