import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { randomUUID } from 'node:crypto';

import type {
  DatosToken,
  RefreshTokenClaims,
  TokenIssuerPort,
} from '../../application/ports/token-issuer.port';

import { ROLES, type Rol } from '../../../usuarios/domain/usuario';
import type { VariablesDeEntorno } from '../../../../shared/config/env.validation';

function esRefreshTokenClaims(value: unknown): value is RefreshTokenClaims {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const claims = value as Record<string, unknown>;

  return (
    claims.tipo === 'refresh' &&
    typeof claims.sub === 'string' &&
    claims.sub.length > 0 &&
    typeof claims.email === 'string' &&
    ROLES.includes(claims.rol as Rol) &&
    typeof claims.jti === 'string' &&
    claims.jti.length > 0
  );
}

@Injectable()
export class JwtTokenIssuerAdapter implements TokenIssuerPort {
  constructor(
    private readonly jwtService: JwtService,
    private readonly config: ConfigService<VariablesDeEntorno, true>,
  ) {}

  generarAccessToken(datos: DatosToken): Promise<string> {
    return this.jwtService.signAsync(
      { ...datos, tipo: 'access' },
      {
        secret: this.config.get('JWT_ACCESS_SECRET', { infer: true }),
        expiresIn: '15m',
        algorithm: 'HS256',
      },
    );
  }

  generarRefreshToken(datos: DatosToken): Promise<string> {
    return this.jwtService.signAsync(
      {
        ...datos,
        tipo: 'refresh',
        jti: randomUUID(),
      },
      {
        secret: this.config.get('JWT_REFRESH_SECRET', { infer: true }),
        expiresIn: '7d',
        algorithm: 'HS256',
      },
    );
  }

  async verificarRefreshToken(token: string): Promise<RefreshTokenClaims> {
    try {
      const claims = await this.jwtService.verifyAsync<Record<string, unknown>>(token, {
        secret: this.config.get('JWT_REFRESH_SECRET', { infer: true }),
        algorithms: ['HS256'],
      });

      if (!esRefreshTokenClaims(claims)) {
        throw new UnauthorizedException('Sesión inválida o expirada');
      }

      return claims;
    } catch {
      throw new UnauthorizedException('Sesión inválida o expirada');
    }
  }
}
