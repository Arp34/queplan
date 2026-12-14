// INFRAESTRUCTURA / PERSISTENCIA: tabla `planes` (reglas de negocio, sección 3).
// Las reglas que dependen de una sola fila (rangos de costo y duración, estado) van como CHECK.
// Las que dependen de otras tablas (1 a 8 paradas, no calificar lo propio) las valida el código.
import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import {
  CategoriaEntity,
  ZonaEntity,
} from '../../../catalogos/infrastructure/persistence/catalogo.entity';
import { numericComoNumero } from '../../../../shared/database/numeric.transformer';
import { UsuarioEntity } from '../../../usuarios/infrastructure/persistence/usuario.entity';
import { FotoEntity } from './foto.entity';
import { ParadaEntity } from './parada.entity';
import { PlanIdealParaEntity } from './plan-ideal-para.entity';

export const ESTADOS_PLAN = ['publicado', 'oculto'] as const;
export type EstadoPlan = (typeof ESTADOS_PLAN)[number];

@Entity('planes')
@Check('CHK_planes_estado', `"estado" IN ('publicado', 'oculto')`)
@Check('CHK_planes_costo', `"costo_por_persona" BETWEEN 0 AND 2000000`)
@Check('CHK_planes_duracion', `"duracion_minutos" BETWEEN 30 AND 720`)
// Índice del feed: filtra por estado y ordena por puntaje (mayor primero) y luego por fecha.
// TypeORM no sabe declarar DESC en un índice, así que se crea a mano en la migración;
// `synchronize: false` le dice a TypeORM que no lo compare (si no, querría borrarlo).
@Index('IDX_planes_feed', { synchronize: false })
export class PlanEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 80 })
  titulo!: string;

  @Column({ type: 'varchar', length: 1000 })
  descripcion!: string;

  // Las claves foráneas se indexan: PostgreSQL no lo hace solo y los filtros del feed las usan.
  @Index()
  @Column({ type: 'uuid' })
  categoriaId!: string;

  // RESTRICT: no se puede borrar una categoría que tenga planes.
  @ManyToOne(() => CategoriaEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'categoria_id' })
  categoria!: CategoriaEntity;

  @Index()
  @Column({ type: 'uuid' })
  zonaId!: string;

  @ManyToOne(() => ZonaEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'zona_id' })
  zona!: ZonaEntity;

  // Pesos colombianos enteros: 0 = gratis. INTEGER, nunca decimales (sección 3).
  @Column({ type: 'integer' })
  costoPorPersona!: number;

  @Column({ type: 'smallint' })
  duracionMinutos!: number;

  @Column({ type: 'varchar', length: 10, default: 'publicado' })
  estado!: EstadoPlan;

  // true en los planes de la semilla: la app muestra «Plan de muestra · equipo QuéPlan».
  @Column({ type: 'boolean', default: false })
  esMuestra!: boolean;

  // Lo calcula el servicio C# y se guarda para ordenar el feed sin recalcular en cada visita.
  // Excepción consciente a la 3FN (decisión 7). null = todavía no se ha calculado.
  @Column({
    type: 'numeric',
    precision: 6,
    scale: 4,
    nullable: true,
    transformer: numericComoNumero,
  })
  puntaje!: number | null;

  @Column({ type: 'timestamptz', nullable: true })
  puntajeCalculadoEn!: Date | null;

  // La novedad del ranking se mide desde aquí (sección 7).
  @Column({ type: 'timestamptz', default: () => 'now()' })
  publicadoEn!: Date;

  @Index()
  @Column({ type: 'uuid' })
  autorId!: string;

  // RESTRICT: borrar la cuenta está fuera del MVP; así nadie borra un usuario con planes por error.
  @ManyToOne(() => UsuarioEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'autor_id' })
  autor!: UsuarioEntity;

  // cascade: las paradas y los «ideal para» se crean y se editan junto con el plan, así que
  // `save(plan)` también guarda los de la lista. Sin esto, TypeORM ignora la lista en silencio.
  // Las fotos no: se suben una por una a Cloudinary (issue #14) y se guardan por separado.
  @OneToMany(() => ParadaEntity, (parada) => parada.plan, { cascade: true })
  paradas!: ParadaEntity[];

  @OneToMany(() => FotoEntity, (foto) => foto.plan)
  fotos!: FotoEntity[];

  @OneToMany(() => PlanIdealParaEntity, (ip) => ip.plan, { cascade: true })
  idealPara!: PlanIdealParaEntity[];

  @CreateDateColumn({ type: 'timestamptz' })
  creadoEn!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  actualizadoEn!: Date;
}
