// ESTRATEGIA de Passport: valida el access token de cada petición y carga al usuario actual.
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

import { UsuariosService } from '../usuarios/usuarios.service';

import { ROLES, type Rol } from '../usuarios/usuarios.types';
import type { VariablesDeEntorno } from '../../shared/config/env.validation';
import type { UsuarioAutenticado } from '../../shared/auth/interfaces/usuario-autenticado.interface';

@Injectable()
export class JwtAccessStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    config: ConfigService<VariablesDeEntorno, true>,
    private readonly usuarios: UsuariosService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get('JWT_ACCESS_SECRET', { infer: true }),
      algorithms: ['HS256'],
    });
  }

  async validate(payload: unknown): Promise<UsuarioAutenticado> {
    if (typeof payload !== 'object' || payload === null) {
      throw new UnauthorizedException('Token inválido');
    }

    const claims = payload as Record<string, unknown>;

    if (
      claims.tipo !== 'access' ||
      typeof claims.sub !== 'string' ||
      !claims.sub ||
      typeof claims.rol !== 'string' ||
      !ROLES.includes(claims.rol as Rol)
    ) {
      throw new UnauthorizedException('Token inválido');
    }

    const usuario = await this.usuarios.buscarPorId(claims.sub);

    if (!usuario) {
      throw new UnauthorizedException('Usuario no encontrado');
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
