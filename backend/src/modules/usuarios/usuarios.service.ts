// SERVICE: lo que otros módulos (auth, seed) pueden pedirle a usuarios.
// Ellos usan este service; el repository es interno del módulo.
import { Injectable } from '@nestjs/common';
import { UsuariosRepository } from './usuarios.repository';
import { CrearUsuario, Usuario } from './usuarios.types';

@Injectable()
export class UsuariosService {
  constructor(private readonly usuarios: UsuariosRepository) {}

  buscarPorEmail(email: string): Promise<Usuario | null> {
    return this.usuarios.buscarPorEmail(email);
  }

  buscarPorId(id: string): Promise<Usuario | null> {
    return this.usuarios.buscarPorId(id);
  }

  crear(datos: CrearUsuario): Promise<Usuario> {
    return this.usuarios.crear(datos);
  }

  actualizarRefreshTokenHash(usuarioId: string, refreshTokenHash: string | null): Promise<void> {
    return this.usuarios.actualizarRefreshTokenHash(usuarioId, refreshTokenHash);
  }
}
