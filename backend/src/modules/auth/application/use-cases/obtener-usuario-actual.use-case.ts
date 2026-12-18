import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';

import { USUARIO_REPOSITORY } from '../../../usuarios/application/ports/usuario-repository.port';
import type { UsuarioRepositoryPort } from '../../../usuarios/application/ports/usuario-repository.port';
import type { Usuario } from '../../../usuarios/domain/usuario';

export type UsuarioActual = Pick<Usuario, 'id' | 'nombre' | 'email' | 'rol' | 'nivel'>;

@Injectable()
export class ObtenerUsuarioActualUseCase {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarios: UsuarioRepositoryPort,
  ) {}

  async execute(usuarioId: string): Promise<UsuarioActual> {
    const usuario = await this.usuarios.buscarPorId(usuarioId);

    if (!usuario) {
      throw new UnauthorizedException('Sesión inválida o expirada');
    }

    return {
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol,
      nivel: usuario.nivel,
    };
  }
}
