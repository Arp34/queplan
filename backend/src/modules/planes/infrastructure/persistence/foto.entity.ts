// INFRAESTRUCTURA / PERSISTENCIA: tabla `fotos` (reglas de negocio, sección 3, «Fotos»).
// El archivo vive en Cloudinary; aquí solo se guarda dónde está y su crédito.
// «licencia obligatoria si el plan es de muestra» depende de otra tabla: la valida el código.
import {
  Check,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { PlanEntity } from './plan.entity';

@Entity('fotos')
// Máximo 5 fotos por plan: orden de 1 a 5 y sin repetir dentro del mismo plan.
// La foto con orden 1 es la portada.
@Unique('UQ_fotos_plan_orden', ['planId', 'orden'])
@Check('CHK_fotos_orden', `"orden" BETWEEN 1 AND 5`)
export class FotoEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  planId!: string;

  @ManyToOne(() => PlanEntity, (plan) => plan.fotos, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'plan_id' })
  plan!: PlanEntity;

  @Column({ type: 'varchar', length: 500 })
  url!: string;

  // Identificador en Cloudinary: hace falta para borrar la foto de allá.
  @Column({ type: 'varchar', length: 255 })
  publicId!: string;

  @Column({ type: 'smallint' })
  orden!: number;

  // Si va vacío, la app muestra el nombre del autor del plan.
  @Column({ type: 'varchar', length: 120, nullable: true })
  credito!: string | null;

  @Column({ type: 'varchar', length: 60, nullable: true })
  licencia!: string | null;
}
