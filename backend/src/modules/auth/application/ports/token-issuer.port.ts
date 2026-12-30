import type { Rol } from '../../../usuarios/domain/usuario';

export const TOKEN_ISSUER = Symbol('TOKEN_ISSUER');

export interface DatosToken {
  sub: string;
  email: string;
  rol: Rol;
}

export interface RefreshTokenClaims extends DatosToken {
  tipo: 'refresh';
  jti: string;
}

export interface TokenIssuerPort {
  generarAccessToken(datos: DatosToken): Promise<string>;

  generarRefreshToken(datos: DatosToken): Promise<string>;

  verificarRefreshToken(token: string): Promise<RefreshTokenClaims>;
}
