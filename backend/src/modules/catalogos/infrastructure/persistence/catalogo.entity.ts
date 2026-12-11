// INFRAESTRUCTURA / PERSISTENCIA: cómo se guardan los datos (TypeORM + PostgreSQL).
// Las entidades describen las tablas; los cambios de tabla se hacen SIEMPRE con una migración.
// Los tres catálogos tienen la misma forma, por eso comparten una clase base.
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

abstract class CatalogoEntityBase {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 40, unique: true })
  slug!: string;

  @Column({ type: 'varchar', length: 60 })
  nombre!: string;

  // Orden en que se muestran (el de las reglas de negocio, no el alfabético).
  @Column({ type: 'smallint' })
  orden!: number;
}

@Entity('categorias')
export class CategoriaEntity extends CatalogoEntityBase {}

@Entity('zonas')
export class ZonaEntity extends CatalogoEntityBase {}

@Entity('ideal_para')
export class IdealParaEntity extends CatalogoEntityBase {}
