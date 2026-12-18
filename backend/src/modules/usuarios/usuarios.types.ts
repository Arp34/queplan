// TIPOS del módulo: roles, niveles y la forma de un usuario que comparten los demás archivos.

export const ROLES = ['usuario', 'admin'] as const;
export type Rol = (typeof ROLES)[number];

export const NIVELES = [
  'nuevo-explorador',
  'explorador-activo',
  'guia-local',
  'referente',
] as const;

export type Nivel = (typeof NIVELES)[number];

export interface Usuario {
  id: string;
  nombre: string;
  email: string;
  passwordHash: string;
  rol: Rol;
  nivel: Nivel;
  bio: string | null;
  fotoUrl: string | null;
  refreshTokenHash: string | null;
  creadoEn: Date;
  actualizadoEn: Date;
}

export interface CrearUsuario {
  nombre: string;
  email: string;
  passwordHash: string;
  rol: Rol;
}
