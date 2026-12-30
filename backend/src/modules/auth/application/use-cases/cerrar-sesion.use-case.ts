import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';

import { USUARIO_REPOSITORY } from '../../../usuarios/application/ports/usuario-repository.port';
import type { UsuarioRepositoryPort } from '../../../usuarios/application/ports/usuario-repository.port';

import { TOKEN_ISSUER } from '../ports/token-issuer.port';
import type { TokenIssuerPort } from '../ports/token-issuer.port';

import { REFRESH_TOKEN_HASHER } from '../ports/refresh-token-hasher.port';
import type { RefreshTokenHasherPort } from '../ports/refresh-token-hasher.port';

@Injectable()
export class CerrarSesionUseCase {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarios: UsuarioRepositoryPort,

    @Inject(TOKEN_ISSUER)
    private readonly tokenIssuer: TokenIssuerPort,

    @Inject(REFRESH_TOKEN_HASHER)
    private readonly refreshTokenHasher: RefreshTokenHasherPort,
  ) {}

  async execute(refreshToken?: string): Promise<void> {
    if (!refreshToken) {
      return;
    }

    let claims;

    try {
      claims = await this.tokenIssuer.verificarRefreshToken(refreshToken);
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        return;
      }

      throw error;
    }

    const usuario = await this.usuarios.buscarPorId(claims.sub);

    if (
      usuario?.refreshTokenHash &&
      this.refreshTokenHasher.coincide(refreshToken, usuario.refreshTokenHash)
    ) {
      await this.usuarios.actualizarRefreshTokenHash(usuario.id, null);
    }
  }
}
