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

// Lo que ve cualquiera, con o sin sesión. Nunca lleva email, rol ni hashes.
export interface PerfilPublico {
  id: string;
  nombre: string;
  bio: string | null;
  fotoUrl: string | null;
  nivel: Nivel;
  siguienteNivel: Nivel | null; // null si ya es referente
  faltantes: string[]; // lo que falta para el siguiente nivel
  planesPublicados: number;
  calificacionesDadas: number;
}

// Un campo ausente no se toca; `bio: null` borra la biografía.
export interface CambiosPerfil {
  nombre?: string;
  bio?: string | null;
}

export interface CrearUsuario {
  nombre: string;
  email: string;
  passwordHash: string;
  rol: Rol;
}
