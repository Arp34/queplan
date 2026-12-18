// INFRAESTRUCTURA / PERSISTENCIA: tabla `calificaciones` (reglas de negocio, sección 5).
// El promedio de un plan NO se guarda: se calcula con SQL (AVG) cuando se necesita.
// «No calificar un plan propio» depende de la tabla `planes`: lo valida el código.
import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { PlanEntity } from '../../../planes/infrastructure/persistence/plan.entity';
import { UsuarioEntity } from '../../../usuarios/infrastructure/persistence/usuario.entity';

@Entity('calificaciones')
// Una calificación por usuario y plan. Si el código intenta insertar una segunda, la base
// de datos la rechaza (aunque lleguen dos peticiones a la vez): por eso va aquí y no solo en el código.
@Unique('UQ_calificaciones_plan_usuario', ['planId', 'usuarioId'])
@Check('CHK_calificaciones_valor', `"valor" BETWEEN 1 AND 5`)
export class CalificacionEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  planId!: string;

  @ManyToOne(() => PlanEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'plan_id' })
  plan!: PlanEntity;

  // Índice: la reputación cuenta «calificaciones dadas por este usuario».
  @Index()
  @Column({ type: 'uuid' })
  usuarioId!: string;

  @ManyToOne(() => UsuarioEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'usuario_id' })
  usuario!: UsuarioEntity;

  @Column({ type: 'smallint' })
  valor!: number;

  @Column({ type: 'boolean', default: false })
  esMuestra!: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  creadoEn!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  actualizadoEn!: Date;
}
