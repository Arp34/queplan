// INFRAESTRUCTURA / PERSISTENCIA: tabla `comentarios` (reglas de negocio, sección 4).
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { PlanEntity } from '../../../planes/infrastructure/persistence/plan.entity';
import { UsuarioEntity } from '../../../usuarios/infrastructure/persistence/usuario.entity';

@Entity('comentarios')
export class ComentarioEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  // Índice: el detalle de un plan siempre pide «los comentarios de este plan».
  @Index()
  @Column({ type: 'uuid' })
  planId!: string;

  // CASCADE: borrar un plan borra sus comentarios (sección 3).
  @ManyToOne(() => PlanEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'plan_id' })
  plan!: PlanEntity;

  @Index()
  @Column({ type: 'uuid' })
  autorId!: string;

  @ManyToOne(() => UsuarioEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'autor_id' })
  autor!: UsuarioEntity;

  @Column({ type: 'varchar', length: 500 })
  texto!: string;

  // true después de la primera edición: la app muestra «(editado)».
  @Column({ type: 'boolean', default: false })
  editado!: boolean;

  // true cuando un admin confirma un reporte contra este comentario.
  @Column({ type: 'boolean', default: false })
  oculto!: boolean;

  // Los comentarios de la semilla se marcan como de muestra (sección 10).
  @Column({ type: 'boolean', default: false })
  esMuestra!: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  creadoEn!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  actualizadoEn!: Date;
}
