import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';

import { USUARIO_REPOSITORY } from '../../../usuarios/application/ports/usuario-repository.port';
import type { UsuarioRepositoryPort } from '../../../usuarios/application/ports/usuario-repository.port';
import type { Usuario } from '../../../usuarios/domain/usuario';

import { TOKEN_ISSUER } from '../ports/token-issuer.port';
import type { TokenIssuerPort } from '../ports/token-issuer.port';

import { REFRESH_TOKEN_HASHER } from '../ports/refresh-token-hasher.port';
import type { RefreshTokenHasherPort } from '../ports/refresh-token-hasher.port';

export type UsuarioRenovado = Pick<Usuario, 'id' | 'nombre' | 'email' | 'rol' | 'nivel'>;

export interface SesionRenovada {
  accessToken: string;
  refreshToken: string;
  usuario: UsuarioRenovado;
}

@Injectable()
export class RenovarSesionUseCase {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarios: UsuarioRepositoryPort,

    @Inject(TOKEN_ISSUER)
    private readonly tokenIssuer: TokenIssuerPort,

    @Inject(REFRESH_TOKEN_HASHER)
    private readonly refreshTokenHasher: RefreshTokenHasherPort,
  ) {}

  async execute(refreshToken: string): Promise<SesionRenovada> {
    const claims = await this.tokenIssuer.verificarRefreshToken(refreshToken);

    const usuario = await this.usuarios.buscarPorId(claims.sub);

    if (
      !usuario ||
      !usuario.refreshTokenHash ||
      !this.refreshTokenHasher.coincide(refreshToken, usuario.refreshTokenHash)
    ) {
      throw new UnauthorizedException('Sesión inválida o expirada');
    }

    // Utilizamos los datos actuales de PostgreSQL, no los del token antiguo.
    const datosToken = {
      sub: usuario.id,
      email: usuario.email,
      rol: usuario.rol,
    };

    const [accessToken, nuevoRefreshToken] = await Promise.all([
      this.tokenIssuer.generarAccessToken(datosToken),
      this.tokenIssuer.generarRefreshToken(datosToken),
    ]);

    const nuevoHash = this.refreshTokenHasher.hash(nuevoRefreshToken);

    // La persistencia del nuevo hash invalida el refresh token anterior.
    await this.usuarios.actualizarRefreshTokenHash(usuario.id, nuevoHash);

    return {
      accessToken,
      refreshToken: nuevoRefreshToken,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
        nivel: usuario.nivel,
      },
    };
  }
}
