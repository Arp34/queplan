// INFRAESTRUCTURA / PERSISTENCIA: tabla puente `plan_ideal_para`.
// Un plan es ideal para uno o más grupos (pareja, amigos…) y cada grupo tiene muchos planes:
// es una relación muchos a muchos. Guardarla como lista dentro de `planes` rompería la 1FN.
// La clave primaria es la pareja (plan_id, ideal_para_id): impide repetir el mismo valor.
import { Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { IdealParaEntity } from '../../../catalogos/infrastructure/persistence/catalogo.entity';
import { PlanEntity } from './plan.entity';

@Entity('plan_ideal_para')
export class PlanIdealParaEntity {
  @PrimaryColumn({ type: 'uuid' })
  planId!: string;

  // Para filtrar «planes ideales para pareja» sin recorrer toda la tabla.
  @Index()
  @PrimaryColumn({ type: 'uuid' })
  idealParaId!: string;

  @ManyToOne(() => PlanEntity, (plan) => plan.idealPara, {
    onDelete: 'CASCADE',
    // Al editar un plan, si un valor de «ideal para» ya no está en la lista, se borra (no queda huérfano).
    orphanedRowAction: 'delete',
  })
  @JoinColumn({ name: 'plan_id' })
  plan!: PlanEntity;

  @ManyToOne(() => IdealParaEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'ideal_para_id' })
  idealPara!: IdealParaEntity;
}
