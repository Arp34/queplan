import type { CrearUsuario, Usuario } from '../../domain/usuario';

export const USUARIO_REPOSITORY = Symbol('USUARIO_REPOSITORY');

export interface UsuarioRepositoryPort {
  buscarPorEmail(email: string): Promise<Usuario | null>;

  buscarPorId(id: string): Promise<Usuario | null>;

  crear(datos: CrearUsuario): Promise<Usuario>;

  actualizarRefreshTokenHash(usuarioId: string, refreshTokenHash: string | null): Promise<void>;
}
