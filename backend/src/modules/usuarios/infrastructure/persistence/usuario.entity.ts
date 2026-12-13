// INFRAESTRUCTURA / PERSISTENCIA: tabla `usuarios` (reglas de negocio, secciones 1 y 8).
// Los valores permitidos de `rol` y `nivel` se validan con CHECK en la base de datos:
// así ni un bug en el código ni un INSERT a mano pueden guardar un valor inválido.
import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export const ROLES = ['usuario', 'admin'] as const;
export type Rol = (typeof ROLES)[number];

export const NIVELES = [
  'nuevo-explorador',
  'explorador-activo',
  'guia-local',
  'referente',
] as const;
export type Nivel = (typeof NIVELES)[number];

@Entity('usuarios')
@Check('CHK_usuarios_rol', `"rol" IN ('usuario', 'admin')`)
@Check(
  'CHK_usuarios_nivel',
  `"nivel" IN ('nuevo-explorador', 'explorador-activo', 'guia-local', 'referente')`,
)
// El email se guarda en minúsculas (sección 1): si el código olvida pasarlo a minúsculas,
// la base de datos lo rechaza en vez de permitir dos cuentas con el mismo correo.
@Check('CHK_usuarios_email_minusculas', `"email" = lower("email")`)
export class UsuarioEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 60 })
  nombre!: string;

  // 254 es el largo máximo de un correo válido.
  @Column({ type: 'varchar', length: 254, unique: true })
  email!: string;

  // Hash de bcrypt (60 caracteres). Nunca la contraseña en texto plano.
  @Column({ type: 'varchar', length: 100 })
  passwordHash!: string;

  @Column({ type: 'varchar', length: 10, default: 'usuario' })
  rol!: Rol;

  // Se guarda (no se calcula en cada consulta) para no llamar a C# por cada tarjeta del feed.
  // Es la excepción consciente a la 3FN: ver la decisión 7 en docs/decisiones.md.
  @Column({ type: 'varchar', length: 20, default: 'nuevo-explorador' })
  nivel!: Nivel;

  @Column({ type: 'varchar', length: 300, nullable: true })
  bio!: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  fotoUrl!: string | null;

  // Solo el hash del token de refresco: una sesión activa por usuario; al cerrar sesión es null.
  @Column({ type: 'varchar', length: 255, nullable: true })
  refreshTokenHash!: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  creadoEn!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  actualizadoEn!: Date;
}
