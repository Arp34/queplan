// INFRAESTRUCTURA / PERSISTENCIA: tabla `reportes` (reglas de negocio, sección 6).
// Un reporte apunta a un plan O a un comentario, nunca a los dos ni a ninguno.
// «No reportar contenido propio» depende de otras tablas: lo valida el código.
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
} from 'typeorm';
import { ComentarioEntity } from '../../../comentarios/infrastructure/persistence/comentario.entity';
import { PlanEntity } from '../../../planes/infrastructure/persistence/plan.entity';
import { UsuarioEntity } from '../../../usuarios/infrastructure/persistence/usuario.entity';

export const MOTIVOS_REPORTE = ['spam', 'ofensivo', 'informacion_falsa', 'otro'] as const;
export type MotivoReporte = (typeof MOTIVOS_REPORTE)[number];

export const ESTADOS_REPORTE = ['pendiente', 'confirmado', 'descartado'] as const;
export type EstadoReporte = (typeof ESTADOS_REPORTE)[number];

@Entity('reportes')
// Exactamente uno de los dos: (plan es null) distinto de (comentario es null).
@Check('CHK_reportes_un_objetivo', `("plan_id" IS NULL) <> ("comentario_id" IS NULL)`)
@Check('CHK_reportes_motivo', `"motivo" IN ('spam', 'ofensivo', 'informacion_falsa', 'otro')`)
@Check('CHK_reportes_estado', `"estado" IN ('pendiente', 'confirmado', 'descartado')`)
// Si el motivo es «otro», el detalle es obligatorio.
@Check('CHK_reportes_detalle_otro', `"motivo" <> 'otro' OR "detalle" IS NOT NULL`)
// Un usuario no reporta dos veces lo mismo (la API responde 409). En PostgreSQL los NULL no
// chocan entre sí en un UNIQUE, así que los reportes de comentarios (plan_id null) no se estorban.
@Unique('UQ_reportes_reportante_plan', ['reportanteId', 'planId'])
@Unique('UQ_reportes_reportante_comentario', ['reportanteId', 'comentarioId'])
export class ReporteEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  reportanteId!: string;

  @ManyToOne(() => UsuarioEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'reportante_id' })
  reportante!: UsuarioEntity;

  @Index()
  @Column({ type: 'uuid', nullable: true })
  planId!: string | null;

  // CASCADE: borrar el plan (o el comentario) borra sus reportes (sección 3).
  @ManyToOne(() => PlanEntity, { onDelete: 'CASCADE', nullable: true })
  @JoinColumn({ name: 'plan_id' })
  plan!: PlanEntity | null;

  @Index()
  @Column({ type: 'uuid', nullable: true })
  comentarioId!: string | null;

  @ManyToOne(() => ComentarioEntity, { onDelete: 'CASCADE', nullable: true })
  @JoinColumn({ name: 'comentario_id' })
  comentario!: ComentarioEntity | null;

  @Column({ type: 'varchar', length: 20 })
  motivo!: MotivoReporte;

  @Column({ type: 'varchar', length: 300, nullable: true })
  detalle!: string | null;

  // Índice: la pantalla de moderación lista los reportes pendientes.
  @Index()
  @Column({ type: 'varchar', length: 12, default: 'pendiente' })
  estado!: EstadoReporte;

  // Quién y cuándo lo resolvió. `resueltoEn` sirve para contar los reportes confirmados
  // de los últimos 30 días en la reputación (sección 6).
  @Column({ type: 'uuid', nullable: true })
  resueltoPorId!: string | null;

  @ManyToOne(() => UsuarioEntity, { onDelete: 'RESTRICT', nullable: true })
  @JoinColumn({ name: 'resuelto_por_id' })
  resueltoPor!: UsuarioEntity | null;

  @Column({ type: 'timestamptz', nullable: true })
  resueltoEn!: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  creadoEn!: Date;
}
