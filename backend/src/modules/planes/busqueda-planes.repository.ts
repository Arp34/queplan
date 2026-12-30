// REPOSITORY del feed: SQL directo.
// Una sola consulta con joins y agregados: nada de una consulta extra por cada tarjeta (N+1).
// Lee también usuarios, calificaciones y catálogos (como hace el ranking, #17): pedirlos a sus
// services obligaría a juntar y ordenar en JavaScript, y el orden y la paginación van en SQL.
import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import {
  CriteriosBusqueda,
  PaginaDePlanes,
  rangoDeCosto,
  TarjetaPlan,
} from './busqueda-planes.rules';

interface FilaTarjeta {
  id: string;
  titulo: string;
  costo_por_persona: number;
  es_muestra: boolean;
  categoria_slug: string;
  categoria_nombre: string;
  zona_slug: string;
  zona_nombre: string;
  autor_id: string;
  autor_nombre: string;
  autor_nivel: string;
  portada_url: string | null;
  promedio: string | null; // ROUND(AVG) llega como texto (numeric)
  total_calificaciones: number;
  total: string; // COUNT(*) OVER () llega como texto (bigint)
}

// En ILIKE, `%` y `_` son comodines. Se escapan para buscar el texto tal como lo escribió
// la persona: buscar «50%» no debe traer todo lo que empiece por 50.
function escaparLike(texto: string): string {
  return texto.replace(/[\\%_]/g, (c) => `\\${c}`);
}

@Injectable()
export class BusquedaPlanesRepository {
  constructor(@InjectDataSource() private readonly db: DataSource) {}

  // Solo planes publicados, ordenados por puntaje y fecha, ya paginados en SQL.
  async buscar(criterios: CriteriosBusqueda): Promise<PaginaDePlanes> {
    const { where, parametros } = this.filtros(criterios);
    const limite = parametros.push(criterios.limit);
    const desde = parametros.push(criterios.offset);

    // La subconsulta filtra, cuenta, ordena y pagina. Solo después se juntan la portada y el
    // promedio, así esos cálculos se hacen para las 12 tarjetas de la página y no para todas.
    const filas: FilaTarjeta[] = await this.db.query(
      `
      SELECT b.*, f.url AS portada_url,
             cal.promedio, cal.total_calificaciones
      FROM (
        SELECT p.id, p.titulo, p.costo_por_persona, p.es_muestra, p.puntaje, p.publicado_en,
               cat.slug AS categoria_slug, cat.nombre AS categoria_nombre,
               z.slug AS zona_slug, z.nombre AS zona_nombre,
               u.id AS autor_id, u.nombre AS autor_nombre, u.nivel AS autor_nivel,
               COUNT(*) OVER () AS total
        FROM planes p
        JOIN categorias cat ON cat.id = p.categoria_id
        JOIN zonas z ON z.id = p.zona_id
        JOIN usuarios u ON u.id = p.autor_id
        WHERE ${where.join(' AND ')}
        ORDER BY p.puntaje DESC NULLS LAST, p.publicado_en DESC, p.id
        LIMIT $${limite} OFFSET $${desde}
      ) b
      LEFT JOIN fotos f ON f.plan_id = b.id AND f.orden = 1
      LEFT JOIN LATERAL (
        SELECT ROUND(AVG(c.valor), 1) AS promedio, COUNT(*)::int AS total_calificaciones
        FROM calificaciones c
        WHERE c.plan_id = b.id
      ) cal ON true
      ORDER BY b.puntaje DESC NULLS LAST, b.publicado_en DESC, b.id`,
      parametros,
    );

    return {
      tarjetas: filas.map((f) => this.aTarjeta(f)),
      total: await this.total(filas, criterios),
    };
  }

  // El total viene en cada fila. Si la página pedida está vacía (por ejemplo la página 9 de 3),
  // no hay filas de dónde leerlo y se cuenta aparte.
  private async total(filas: FilaTarjeta[], criterios: CriteriosBusqueda): Promise<number> {
    if (filas.length > 0) return Number(filas[0].total);
    if (criterios.offset === 0) return 0;
    const { where, parametros } = this.filtros(criterios);
    const [fila]: { total: string }[] = await this.db.query(
      `SELECT COUNT(*) AS total
       FROM planes p
       JOIN categorias cat ON cat.id = p.categoria_id
       JOIN zonas z ON z.id = p.zona_id
       WHERE ${where.join(' AND ')}`,
      parametros,
    );
    return Number(fila.total);
  }

  // Cada filtro agrega una condición con su parámetro ($1, $2…). Los valores nunca se pegan
  // al texto del SQL: así no hay inyección SQL.
  private filtros(criterios: CriteriosBusqueda): { where: string[]; parametros: unknown[] } {
    const where = ["p.estado = 'publicado'"]; // un plan oculto nunca aparece
    const parametros: unknown[] = [];
    const agregar = (valor: unknown): number => parametros.push(valor);

    if (criterios.categoria) where.push(`cat.slug = $${agregar(criterios.categoria)}`);
    if (criterios.zona) where.push(`z.slug = $${agregar(criterios.zona)}`);
    if (criterios.autorId) where.push(`p.autor_id = $${agregar(criterios.autorId)}`);
    if (criterios.costoMin !== undefined) {
      where.push(`p.costo_por_persona >= $${agregar(criterios.costoMin)}`);
    }
    if (criterios.costoMax !== undefined) {
      where.push(`p.costo_por_persona <= $${agregar(criterios.costoMax)}`);
    }
    if (criterios.idealPara) {
      where.push(`EXISTS (
        SELECT 1 FROM plan_ideal_para pip
        JOIN ideal_para ip ON ip.id = pip.ideal_para_id
        WHERE pip.plan_id = p.id AND ip.slug = $${agregar(criterios.idealPara)})`);
    }
    if (criterios.texto) {
      const n = agregar(`%${escaparLike(criterios.texto)}%`);
      where.push(`(p.titulo ILIKE $${n} OR p.descripcion ILIKE $${n}
        OR EXISTS (SELECT 1 FROM paradas pa WHERE pa.plan_id = p.id AND pa.nombre ILIKE $${n}))`);
    }
    return { where, parametros };
  }

  private aTarjeta(f: FilaTarjeta): TarjetaPlan {
    return {
      id: f.id,
      titulo: f.titulo,
      portadaUrl: f.portada_url,
      categoria: { slug: f.categoria_slug, nombre: f.categoria_nombre },
      zona: { slug: f.zona_slug, nombre: f.zona_nombre },
      costoPorPersona: f.costo_por_persona,
      rango: rangoDeCosto(f.costo_por_persona),
      promedio: f.promedio === null ? null : Number(f.promedio),
      totalCalificaciones: f.total_calificaciones,
      esMuestra: f.es_muestra,
      autor: { id: f.autor_id, nombre: f.autor_nombre, nivel: f.autor_nivel },
    };
  }
}
