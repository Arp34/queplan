// INFRAESTRUCTURA / PERSISTENCIA: tabla `paradas` (reglas de negocio, sección 3, «Paradas»).
// El enlace a Google Maps NO se guarda: el frontend lo arma con nombre y dirección.
import {
  Check,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { numericComoNumero } from '../../../../shared/database/numeric.transformer';
import { PlanEntity } from './plan.entity';

@Entity('paradas')
// Dos paradas del mismo plan no pueden tener el mismo orden. Este índice único empieza por
// plan_id, así que también sirve para buscar las paradas de un plan (no hace falta otro índice).
@Unique('UQ_paradas_plan_orden', ['planId', 'orden'])
@Check('CHK_paradas_orden', `"orden" BETWEEN 1 AND 8`)
export class ParadaEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  planId!: string;

  // CASCADE: borrar un plan borra sus paradas (sección 3).
  @ManyToOne(() => PlanEntity, (plan) => plan.paradas, {
    onDelete: 'CASCADE',
    // Al editar un plan, si una parada ya no está en la lista, se borra (no queda huérfana).
    orphanedRowAction: 'delete',
  })
  @JoinColumn({ name: 'plan_id' })
  plan!: PlanEntity;

  @Column({ type: 'smallint' })
  orden!: number;

  @Column({ type: 'varchar', length: 80 })
  nombre!: string;

  @Column({ type: 'varchar', length: 150 })
  direccion!: string;

  @Column({ type: 'varchar', length: 200, nullable: true })
  nota!: string | null;

  // Reservadas para una mejora futura (mapas). 6 decimales ≈ 10 cm de precisión.
  @Column({
    type: 'numeric',
    precision: 9,
    scale: 6,
    nullable: true,
    transformer: numericComoNumero,
  })
  latitud!: number | null;

  @Column({
    type: 'numeric',
    precision: 9,
    scale: 6,
    nullable: true,
    transformer: numericComoNumero,
  })
  longitud!: number | null;
}
