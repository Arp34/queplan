import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { type Nivel, type Rol } from '../../domain/usuario';

// ENTIDAD DE PERSISTENCIA: representa la tabla `usuarios` en PostgreSQL.
// Las modificaciones del esquema se realizan mediante migraciones.

@Entity('usuarios')
@Check('CHK_usuarios_rol', `"rol" IN ('usuario', 'admin')`)
@Check(
  'CHK_usuarios_nivel',
  `"nivel" IN ('nuevo-explorador', 'explorador-activo', 'guia-local', 'referente')`,
)
@Check('CHK_usuarios_email_minusculas', `"email" = lower("email")`)
export class UsuarioEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 60 })
  nombre!: string;

  @Column({ type: 'varchar', length: 254, unique: true })
  email!: string;

  // Solo se almacena el hash de bcrypt, nunca la contraseña original.
  @Column({ type: 'varchar', length: 100 })
  passwordHash!: string;

  @Column({ type: 'varchar', length: 10, default: 'usuario' })
  rol!: Rol;

  @Column({ type: 'varchar', length: 20, default: 'nuevo-explorador' })
  nivel!: Nivel;

  @Column({ type: 'varchar', length: 300, nullable: true })
  bio!: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  fotoUrl!: string | null;

  // Se almacena únicamente el hash del refresh token.
  @Column({ type: 'varchar', length: 255, nullable: true })
  refreshTokenHash!: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  creadoEn!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  actualizadoEn!: Date;
}
