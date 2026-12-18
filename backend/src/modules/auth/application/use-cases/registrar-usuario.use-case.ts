import { ConflictException, Inject, Injectable } from '@nestjs/common';

import { USUARIO_REPOSITORY } from '../../../usuarios/application/ports/usuario-repository.port';

import type { UsuarioRepositoryPort } from '../../../usuarios/application/ports/usuario-repository.port';

import { PASSWORD_HASHER } from '../ports/password-hasher.port';

import type { PasswordHasherPort } from '../ports/password-hasher.port';

import type { Usuario } from '../../../usuarios/domain/usuario';

export interface RegistrarUsuarioInput {
  nombre: string;
  email: string;
  password: string;
}

export type UsuarioRegistrado = Pick<
  Usuario,
  'id' | 'nombre' | 'email' | 'rol' | 'nivel' | 'creadoEn'
>;

@Injectable()
export class RegistrarUsuarioUseCase {
  constructor(
    @Inject(USUARIO_REPOSITORY)
    private readonly usuarios: UsuarioRepositoryPort,

    @Inject(PASSWORD_HASHER)
    private readonly passwordHasher: PasswordHasherPort,
  ) {}

  async execute(input: RegistrarUsuarioInput): Promise<UsuarioRegistrado> {
    const nombre = input.nombre.trim();
    const email = input.email.trim().toLowerCase();

    const existente = await this.usuarios.buscarPorEmail(email);

    if (existente) {
      throw new ConflictException('El correo electrónico ya está registrado');
    }

    const passwordHash = await this.passwordHasher.hash(input.password);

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
}
