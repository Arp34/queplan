import { beforeEach, describe, expect, it, jest } from '@jest/globals';

import type { UsuarioRepositoryPort } from '../../../usuarios/application/ports/usuario-repository.port';
import type { Usuario } from '../../../usuarios/domain/usuario';

import type { PasswordHasherPort } from '../ports/password-hasher.port';
import type { TokenIssuerPort } from '../ports/token-issuer.port';
import type { RefreshTokenHasherPort } from '../ports/refresh-token-hasher.port';

import { IniciarSesionUseCase } from './iniciar-sesion.use-case';

describe('IniciarSesionUseCase', () => {
  const usuario: Usuario = {
    id: 'user-123',
    nombre: 'Juan Camilo',
    email: 'juan@example.com',
    passwordHash: 'bcrypt-hash',
    rol: 'usuario',
    nivel: 'nuevo-explorador',
    bio: null,
    fotoUrl: null,
    refreshTokenHash: null,
    creadoEn: new Date('2026-12-15T12:00:00.000Z'),
    actualizadoEn: new Date('2026-12-15T12:00:00.000Z'),
  };

  const input = {
    email: ' JUAN@EXAMPLE.COM ',
    password: 'Password123',
  };

  const usuarios: jest.Mocked<UsuarioRepositoryPort> = {
    buscarPorEmail: jest.fn(),
    buscarPorId: jest.fn(),
    crear: jest.fn(),
    actualizarRefreshTokenHash: jest.fn(),
  };

  const passwordHasher: jest.Mocked<PasswordHasherPort> = {
    hash: jest.fn(),
    compare: jest.fn(),
  };

  const tokenIssuer: jest.Mocked<TokenIssuerPort> = {
    generarAccessToken: jest.fn(),
    generarRefreshToken: jest.fn(),
    verificarRefreshToken: jest.fn(),
  };

  const refreshTokenHasher: jest.Mocked<RefreshTokenHasherPort> = {
    hash: jest.fn(),
    coincide: jest.fn(),
  };

  const useCase = new IniciarSesionUseCase(
    usuarios,
    passwordHasher,
    tokenIssuer,
    refreshTokenHasher,
  );

  beforeEach(() => {
    jest.clearAllMocks();

    usuarios.buscarPorEmail.mockResolvedValue(usuario);
    usuarios.actualizarRefreshTokenHash.mockResolvedValue(undefined);

    passwordHasher.compare.mockResolvedValue(true);

    tokenIssuer.generarAccessToken.mockResolvedValue('access-token');
    tokenIssuer.generarRefreshToken.mockResolvedValue('refresh-token');

    refreshTokenHasher.hash.mockReturnValue('refresh-token-hash');
  });

  it('inicia sesión y almacena el hash del refresh token', async () => {
    const resultado = await useCase.execute(input);

    expect(usuarios.buscarPorEmail.mock.calls).toEqual([['juan@example.com']]);

    expect(passwordHasher.compare.mock.calls).toEqual([['Password123', 'bcrypt-hash']]);

    expect(tokenIssuer.generarAccessToken.mock.calls).toEqual([
      [
        {
          sub: usuario.id,
          email: usuario.email,
          rol: usuario.rol,
        },
      ],
    ]);

    expect(tokenIssuer.generarRefreshToken.mock.calls).toEqual([
      [
        {
          sub: usuario.id,
          email: usuario.email,
          rol: usuario.rol,
        },
      ],
    ]);

    expect(refreshTokenHasher.hash.mock.calls).toEqual([['refresh-token']]);

    expect(usuarios.actualizarRefreshTokenHash.mock.calls).toEqual([
      ['user-123', 'refresh-token-hash'],
    ]);

    expect(resultado).toEqual({
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
      usuario: {
        id: 'user-123',
        nombre: 'Juan Camilo',
        email: 'juan@example.com',
        rol: 'usuario',
        nivel: 'nuevo-explorador',
      },
    });

    expect(resultado).not.toHaveProperty('passwordHash');
    expect(resultado).not.toHaveProperty('refreshTokenHash');
  });

  it('rechaza un correo que no está registrado', async () => {
    usuarios.buscarPorEmail.mockResolvedValue(null);

    await expect(useCase.execute(input)).rejects.toThrow('Credenciales inválidas');

    expect(passwordHasher.compare.mock.calls).toHaveLength(0);
    expect(tokenIssuer.generarAccessToken.mock.calls).toHaveLength(0);
    expect(usuarios.actualizarRefreshTokenHash.mock.calls).toHaveLength(0);
  });

  it('rechaza una contraseña incorrecta con el mismo error genérico', async () => {
    passwordHasher.compare.mockResolvedValue(false);

    await expect(useCase.execute(input)).rejects.toThrow('Credenciales inválidas');

    expect(tokenIssuer.generarAccessToken.mock.calls).toHaveLength(0);
    expect(tokenIssuer.generarRefreshToken.mock.calls).toHaveLength(0);
    expect(usuarios.actualizarRefreshTokenHash.mock.calls).toHaveLength(0);
  });
});
