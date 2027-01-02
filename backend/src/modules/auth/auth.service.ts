// SERVICE: la lógica de autenticación (registro, login, renovar y cerrar sesión).
// Usa UsuariosService (lo exporta el módulo usuarios), nunca su repository.
import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';

import { UsuariosService } from '../usuarios/usuarios.service';
import type { Usuario } from '../usuarios/usuarios.types';
import { PasswordsService } from './passwords.service';
import { DatosToken, TokensService } from './tokens.service';

export interface RegistrarUsuarioInput {
  nombre: string;
  email: string;
  password: string;
}

export interface IniciarSesionInput {
  email: string;
  password: string;
}

export type UsuarioRegistrado = Pick<
  Usuario,
  'id' | 'nombre' | 'email' | 'rol' | 'nivel' | 'creadoEn'
>;

export type UsuarioDeSesion = Pick<Usuario, 'id' | 'nombre' | 'email' | 'rol' | 'nivel'>;

export interface Sesion {
  accessToken: string;
  refreshToken: string;
  usuario: UsuarioDeSesion;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usuarios: UsuariosService,
    private readonly passwords: PasswordsService,
    private readonly tokens: TokensService,
  ) {}

  async registrar(input: RegistrarUsuarioInput): Promise<UsuarioRegistrado> {
    const nombre = input.nombre.trim();
    const email = input.email.trim().toLowerCase();

    const existente = await this.usuarios.buscarPorEmail(email);

    if (existente) {
      throw new ConflictException('El correo electrónico ya está registrado');
    }

    const passwordHash = await this.passwords.hash(input.password);

    const usuario = await this.usuarios.crear({
      nombre,
      email,
      passwordHash,
      rol: 'usuario',
    });

    // Nunca devolvemos el hash de contraseña ni el hash del refresh token.
    return {
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol,
      nivel: usuario.nivel,
      creadoEn: usuario.creadoEn,
    };
  }

  async iniciarSesion(input: IniciarSesionInput): Promise<Sesion> {
    const email = input.email.trim().toLowerCase();

    const usuario = await this.usuarios.buscarPorEmail(email);

    // Mismo mensaje si el correo no existe o la contraseña falla: así no se revela
    // qué correos están registrados.
    if (!usuario) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const passwordValida = await this.passwords.compare(input.password, usuario.passwordHash);

    if (!passwordValida) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    return this.abrirSesion(usuario);
  }

  async renovarSesion(refreshToken: string): Promise<Sesion> {
    const claims = await this.tokens.verificarRefreshToken(refreshToken);

    const usuario = await this.usuarios.buscarPorId(claims.sub);

    if (
      !usuario ||
      !usuario.refreshTokenHash ||
      !this.tokens.coincideRefreshToken(refreshToken, usuario.refreshTokenHash)
    ) {
      throw new UnauthorizedException('Sesión inválida o expirada');
    }

    // Utilizamos los datos actuales de PostgreSQL, no los del token antiguo.
    // Guardar el nuevo hash invalida el refresh token anterior.
    return this.abrirSesion(usuario);
  }

  async cerrarSesion(refreshToken?: string): Promise<void> {
    if (!refreshToken) {
      return;
    }

    let claims;

    try {
      claims = await this.tokens.verificarRefreshToken(refreshToken);
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        return;
      }

      throw error;
    }

    const usuario = await this.usuarios.buscarPorId(claims.sub);

    if (
      usuario?.refreshTokenHash &&
      this.tokens.coincideRefreshToken(refreshToken, usuario.refreshTokenHash)
    ) {
      await this.usuarios.actualizarRefreshTokenHash(usuario.id, null);
    }
  }

  async obtenerUsuarioActual(usuarioId: string): Promise<UsuarioDeSesion> {
    const usuario = await this.usuarios.buscarPorId(usuarioId);

    if (!usuario) {
      throw new UnauthorizedException('Sesión inválida o expirada');
    }

    return this.aUsuarioDeSesion(usuario);
  }

  // Emite access + refresh token y guarda el hash del refresh token.
  private async abrirSesion(usuario: Usuario): Promise<Sesion> {
    const datosToken: DatosToken = {
      sub: usuario.id,
      email: usuario.email,
      rol: usuario.rol,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.tokens.generarAccessToken(datosToken),
      this.tokens.generarRefreshToken(datosToken),
    ]);

    const refreshTokenHash = this.tokens.hashRefreshToken(refreshToken);

    await this.usuarios.actualizarRefreshTokenHash(usuario.id, refreshTokenHash);

    return { accessToken, refreshToken, usuario: this.aUsuarioDeSesion(usuario) };
  }

  private aUsuarioDeSesion(usuario: Usuario): UsuarioDeSesion {
    return {
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol,
      nivel: usuario.nivel,
    };
  }
}
