import { describe, expect, it, jest, beforeEach } from '@jest/globals';
import { ConflictException } from '@nestjs/common';

import type { UsuarioRepositoryPort } from '../../../usuarios/application/ports/usuario-repository.port';
import type { PasswordHasherPort } from '../ports/password-hasher.port';
import type { Usuario } from '../../../usuarios/domain/usuario';
import { RegistrarUsuarioUseCase } from './registrar-usuario.use-case';

describe('RegistrarUsuarioUseCase', () => {
  const usuarioExistente: Usuario = {
    id: 'usuario-123',
    nombre: 'Juan',
    email: 'juan@example.com',
    passwordHash: 'hash-existente',
    rol: 'usuario',
    nivel: 'nuevo-explorador',
    bio: null,
    fotoUrl: null,
    refreshTokenHash: null,
    creadoEn: new Date(),
    actualizadoEn: new Date(),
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

  let useCase: RegistrarUsuarioUseCase;

  beforeEach(() => {
    jest.clearAllMocks();

    useCase = new RegistrarUsuarioUseCase(usuarios, passwordHasher);
  });

  it('registra un usuario con email normalizado y contraseña protegida', async () => {
    usuarios.buscarPorEmail.mockResolvedValue(null);
    passwordHasher.hash.mockResolvedValue('hash-generado');
    usuarios.crear.mockResolvedValue(usuarioExistente);

    const resultado = await useCase.execute({
      nombre: ' Juan ',
      email: ' JUAN@EXAMPLE.COM ',
      password: 'Password123',
    });

    expect(usuarios.buscarPorEmail.mock.calls).toEqual([['juan@example.com']]);

    expect(passwordHasher.hash.mock.calls).toEqual([['Password123']]);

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
    usuarios.buscarPorEmail.mockResolvedValue(usuarioExistente);

    await expect(
      useCase.execute({
        nombre: 'Juan',
        email: 'juan@example.com',
        password: 'Password123',
      }),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(passwordHasher.hash.mock.calls).toHaveLength(0);
    expect(usuarios.crear.mock.calls).toHaveLength(0);
  });
});
