import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';

import { USUARIO_REPOSITORY } from '../../../usuarios/application/ports/usuario-repository.port';
import type { UsuarioRepositoryPort } from '../../../usuarios/application/ports/usuario-repository.port';
import type { Usuario } from '../../../usuarios/domain/usuario';

import { PASSWORD_HASHER } from '../ports/password-hasher.port';
import type { PasswordHasherPort } from '../ports/password-hasher.port';

import { TOKEN_ISSUER } from '../ports/token-issuer.port';
import type { TokenIssuerPort } from '../ports/token-issuer.port';

import { REFRESH_TOKEN_HASHER } from '../ports/refresh-token-hasher.port';
import type { RefreshTokenHasherPort } from '../ports/refresh-token-hasher.port';

export interface IniciarSesionInput {
  email: string;
  password: string;
}

export type UsuarioDeSesion = Pick<Usuario, 'id' | 'nombre' | 'email' | 'rol' | 'nivel'>;

export interface SesionIniciada {
  accessToken: string;
  refreshToken: string;
  usuario: UsuarioDeSesion;
}

@Injectable()
export class IniciarSesionUseCase {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarios: UsuarioRepositoryPort,

    @Inject(PASSWORD_HASHER)
    private readonly passwordHasher: PasswordHasherPort,

    @Inject(TOKEN_ISSUER)
    private readonly tokenIssuer: TokenIssuerPort,

    @Inject(REFRESH_TOKEN_HASHER)
    private readonly refreshTokenHasher: RefreshTokenHasherPort,
  ) {}

  async execute(input: IniciarSesionInput): Promise<SesionIniciada> {
    const email = input.email.trim().toLowerCase();

    const usuario = await this.usuarios.buscarPorEmail(email);

    if (!usuario) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const passwordValida = await this.passwordHasher.compare(input.password, usuario.passwordHash);

    if (!passwordValida) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const datosToken = {
      sub: usuario.id,
      email: usuario.email,
      rol: usuario.rol,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.tokenIssuer.generarAccessToken(datosToken),
      this.tokenIssuer.generarRefreshToken(datosToken),
    ]);

    const refreshTokenHash = this.refreshTokenHasher.hash(refreshToken);

    await this.usuarios.actualizarRefreshTokenHash(usuario.id, refreshTokenHash);

    return {
      accessToken,
      refreshToken,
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
