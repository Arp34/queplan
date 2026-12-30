// Tests unitarios de AuthService con dependencias FALSAS (usuarios, contraseñas y tokens):
// no necesitan base de datos ni JWT reales y prueban solo la lógica del service.
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { ConflictException } from '@nestjs/common';

import type { UsuariosService } from '../usuarios/usuarios.service';
import type { Usuario } from '../usuarios/usuarios.types';
import { AuthService } from './auth.service';
import type { PasswordsService } from './passwords.service';
import type { TokensService } from './tokens.service';

// Solo se fingen los métodos públicos que usa AuthService.
type Falso<T> = {
  [K in keyof T]: T[K] extends (...args: never[]) => unknown ? jest.Mock<T[K]> : never;
};

describe('AuthService', () => {
  const usuario: Usuario = {
    id: 'user-123',
    nombre: 'Juan Camilo',
    email: 'juan@example.com',
    passwordHash: 'bcrypt-hash',
    rol: 'usuario',
    nivel: 'nuevo-explorador',
    bio: null,
    fotoUrl: null,
    refreshTokenHash: 'hash-anterior',
    creadoEn: new Date('2026-12-15T12:00:00.000Z'),
    actualizadoEn: new Date('2026-12-15T12:00:00.000Z'),
  };

  const usuarioDeSesion = {
    id: 'user-123',
    nombre: 'Juan Camilo',
    email: 'juan@example.com',
    rol: 'usuario',
    nivel: 'nuevo-explorador',
  };

  const datosToken = { sub: usuario.id, email: usuario.email, rol: usuario.rol };

  const usuarios: Omit<Falso<UsuariosService>, 'perfil' | 'editarPerfil'> = {
    buscarPorEmail: jest.fn(),
    buscarPorId: jest.fn(),
    crear: jest.fn(),
    actualizarRefreshTokenHash: jest.fn(),
  };

  const passwords: Falso<PasswordsService> = {
    hash: jest.fn(),
    compare: jest.fn(),
  };

  const tokens: Falso<TokensService> = {
    generarAccessToken: jest.fn(),
    generarRefreshToken: jest.fn(),
    verificarRefreshToken: jest.fn(),
    hashRefreshToken: jest.fn(),
    coincideRefreshToken: jest.fn(),
  };

  const service = new AuthService(
    usuarios as unknown as UsuariosService,
    passwords as unknown as PasswordsService,
    tokens as unknown as TokensService,
  );

  beforeEach(() => {
    jest.clearAllMocks();

    usuarios.actualizarRefreshTokenHash.mockResolvedValue(undefined);
    tokens.generarAccessToken.mockResolvedValue('access-token');
    tokens.generarRefreshToken.mockResolvedValue('refresh-token');
    tokens.hashRefreshToken.mockReturnValue('refresh-token-hash');
  });

  describe('registrar', () => {
    it('registra un usuario con email normalizado y contraseña protegida', async () => {
      usuarios.buscarPorEmail.mockResolvedValue(null);
      passwords.hash.mockResolvedValue('hash-generado');
      usuarios.crear.mockResolvedValue(usuario);

      const resultado = await service.registrar({
        nombre: ' Juan ',
        email: ' JUAN@EXAMPLE.COM ',
        password: 'Password123',
      });

      expect(usuarios.buscarPorEmail.mock.calls).toEqual([['juan@example.com']]);
      expect(passwords.hash.mock.calls).toEqual([['Password123']]);
      expect(usuarios.crear.mock.calls).toEqual([
        [
          {
            nombre: 'Juan',
            email: 'juan@example.com',
            passwordHash: 'hash-generado',
            rol: 'usuario',
          },
        ],
      ]);
      expect(resultado.rol).toBe('usuario');
      expect(resultado).not.toHaveProperty('passwordHash');
      expect(resultado).not.toHaveProperty('refreshTokenHash');
    });

    it('rechaza un correo que ya está registrado con HTTP 409', async () => {
      usuarios.buscarPorEmail.mockResolvedValue(usuario);

      await expect(
        service.registrar({ nombre: 'Juan', email: 'juan@example.com', password: 'Password123' }),
      ).rejects.toBeInstanceOf(ConflictException);

      expect(passwords.hash.mock.calls).toHaveLength(0);
      expect(usuarios.crear.mock.calls).toHaveLength(0);
    });
  });

  describe('iniciarSesion', () => {
    const input = { email: ' JUAN@EXAMPLE.COM ', password: 'Password123' };

    beforeEach(() => {
      usuarios.buscarPorEmail.mockResolvedValue(usuario);
      passwords.compare.mockResolvedValue(true);
    });

    it('inicia sesión y almacena el hash del refresh token', async () => {
      const resultado = await service.iniciarSesion(input);

      expect(usuarios.buscarPorEmail.mock.calls).toEqual([['juan@example.com']]);
      expect(passwords.compare.mock.calls).toEqual([['Password123', 'bcrypt-hash']]);
      expect(tokens.generarAccessToken.mock.calls).toEqual([[datosToken]]);
      expect(tokens.generarRefreshToken.mock.calls).toEqual([[datosToken]]);
      expect(tokens.hashRefreshToken.mock.calls).toEqual([['refresh-token']]);
      expect(usuarios.actualizarRefreshTokenHash.mock.calls).toEqual([
        ['user-123', 'refresh-token-hash'],
      ]);
      expect(resultado).toEqual({
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
        usuario: usuarioDeSesion,
      });
    });

    it('rechaza un correo que no está registrado', async () => {
      usuarios.buscarPorEmail.mockResolvedValue(null);

      await expect(service.iniciarSesion(input)).rejects.toThrow('Credenciales inválidas');

      expect(passwords.compare.mock.calls).toHaveLength(0);
      expect(tokens.generarAccessToken.mock.calls).toHaveLength(0);
      expect(usuarios.actualizarRefreshTokenHash.mock.calls).toHaveLength(0);
    });

    it('rechaza una contraseña incorrecta con el mismo error genérico', async () => {
      passwords.compare.mockResolvedValue(false);

      await expect(service.iniciarSesion(input)).rejects.toThrow('Credenciales inválidas');

      expect(tokens.generarAccessToken.mock.calls).toHaveLength(0);
      expect(tokens.generarRefreshToken.mock.calls).toHaveLength(0);
      expect(usuarios.actualizarRefreshTokenHash.mock.calls).toHaveLength(0);
    });
  });

  describe('renovarSesion', () => {
    beforeEach(() => {
      usuarios.buscarPorId.mockResolvedValue(usuario);
      tokens.verificarRefreshToken.mockResolvedValue({
        ...datosToken,
        tipo: 'refresh',
        jti: 'jti-anterior',
      });
      tokens.coincideRefreshToken.mockReturnValue(true);
    });

    it('renueva la sesión y reemplaza el hash del refresh token', async () => {
      const resultado = await service.renovarSesion('refresh-token-anterior');

      expect(tokens.verificarRefreshToken.mock.calls).toEqual([['refresh-token-anterior']]);
      expect(usuarios.buscarPorId.mock.calls).toEqual([['user-123']]);
      expect(tokens.coincideRefreshToken.mock.calls).toEqual([
        ['refresh-token-anterior', 'hash-anterior'],
      ]);
      expect(tokens.generarAccessToken.mock.calls).toEqual([[datosToken]]);
      expect(tokens.generarRefreshToken.mock.calls).toEqual([[datosToken]]);
      expect(tokens.hashRefreshToken.mock.calls).toEqual([['refresh-token']]);
      expect(usuarios.actualizarRefreshTokenHash.mock.calls).toEqual([
        ['user-123', 'refresh-token-hash'],
      ]);
      expect(resultado).toEqual({
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
        usuario: usuarioDeSesion,
      });
    });

    it('rechaza un refresh token cuyo hash ya no coincide', async () => {
      tokens.coincideRefreshToken.mockReturnValue(false);

      await expect(service.renovarSesion('refresh-token-antiguo')).rejects.toThrow(
        'Sesión inválida o expirada',
      );

      expect(tokens.generarAccessToken.mock.calls).toHaveLength(0);
      expect(tokens.generarRefreshToken.mock.calls).toHaveLength(0);
      expect(usuarios.actualizarRefreshTokenHash.mock.calls).toHaveLength(0);
    });

    it('rechaza la renovación si el usuario ya no existe', async () => {
      usuarios.buscarPorId.mockResolvedValue(null);

      await expect(service.renovarSesion('refresh-token-antiguo')).rejects.toThrow(
        'Sesión inválida o expirada',
      );

      expect(tokens.coincideRefreshToken.mock.calls).toHaveLength(0);
      expect(usuarios.actualizarRefreshTokenHash.mock.calls).toHaveLength(0);
    });
  });
});
