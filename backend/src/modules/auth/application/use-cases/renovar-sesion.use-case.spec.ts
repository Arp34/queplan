import { beforeEach, describe, expect, it, jest } from '@jest/globals';

import type { UsuarioRepositoryPort } from '../../../usuarios/application/ports/usuario-repository.port';
import type { Usuario } from '../../../usuarios/domain/usuario';

import type { TokenIssuerPort } from '../ports/token-issuer.port';
import type { RefreshTokenHasherPort } from '../ports/refresh-token-hasher.port';

import { RenovarSesionUseCase } from './renovar-sesion.use-case';

describe('RenovarSesionUseCase', () => {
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

  const claims = {
    sub: 'user-123',
    email: 'juan@example.com',
    rol: 'usuario' as const,
    tipo: 'refresh' as const,
    jti: 'jti-anterior',
  };

  const usuarios: jest.Mocked<UsuarioRepositoryPort> = {
    buscarPorEmail: jest.fn(),
    buscarPorId: jest.fn(),
    crear: jest.fn(),
    actualizarRefreshTokenHash: jest.fn(),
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

  const useCase = new RenovarSesionUseCase(usuarios, tokenIssuer, refreshTokenHasher);

  beforeEach(() => {
    jest.clearAllMocks();

    usuarios.buscarPorId.mockResolvedValue(usuario);
    usuarios.actualizarRefreshTokenHash.mockResolvedValue(undefined);

    tokenIssuer.verificarRefreshToken.mockResolvedValue(claims);
    tokenIssuer.generarAccessToken.mockResolvedValue('nuevo-access-token');
    tokenIssuer.generarRefreshToken.mockResolvedValue('nuevo-refresh-token');

    refreshTokenHasher.coincide.mockReturnValue(true);
    refreshTokenHasher.hash.mockReturnValue('nuevo-refresh-hash');
  });

  it('renueva la sesión y reemplaza el hash del refresh token', async () => {
    const resultado = await useCase.execute('refresh-token-anterior');

    expect(tokenIssuer.verificarRefreshToken.mock.calls).toEqual([['refresh-token-anterior']]);

    expect(usuarios.buscarPorId.mock.calls).toEqual([['user-123']]);

    expect(refreshTokenHasher.coincide.mock.calls).toEqual([
      ['refresh-token-anterior', 'hash-anterior'],
    ]);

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

    expect(refreshTokenHasher.hash.mock.calls).toEqual([['nuevo-refresh-token']]);

    expect(usuarios.actualizarRefreshTokenHash.mock.calls).toEqual([
      ['user-123', 'nuevo-refresh-hash'],
    ]);

    expect(resultado).toEqual({
      accessToken: 'nuevo-access-token',
      refreshToken: 'nuevo-refresh-token',
      usuario: {
        id: 'user-123',
        nombre: 'Juan Camilo',
        email: 'juan@example.com',
        rol: 'usuario',
        nivel: 'nuevo-explorador',
      },
    });
  });

  it('rechaza un refresh token cuyo hash ya no coincide', async () => {
    refreshTokenHasher.coincide.mockReturnValue(false);

    await expect(useCase.execute('refresh-token-antiguo')).rejects.toThrow(
      'Sesión inválida o expirada',
    );

    expect(tokenIssuer.generarAccessToken.mock.calls).toHaveLength(0);
    expect(tokenIssuer.generarRefreshToken.mock.calls).toHaveLength(0);
    expect(usuarios.actualizarRefreshTokenHash.mock.calls).toHaveLength(0);
  });

  it('rechaza la renovación si el usuario ya no existe', async () => {
    usuarios.buscarPorId.mockResolvedValue(null);

    await expect(useCase.execute('refresh-token-antiguo')).rejects.toThrow(
      'Sesión inválida o expirada',
    );

    expect(refreshTokenHasher.coincide.mock.calls).toHaveLength(0);
    expect(usuarios.actualizarRefreshTokenHash.mock.calls).toHaveLength(0);
  });
});
