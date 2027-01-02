// REPOSITORY de la reputación: lee y guarda con SQL directo. Misma excepción que el ranking:
// lee planes, calificaciones, comentarios y reportes porque esos módulos (#13, #15, #19)
// todavía no tienen service.
import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { Nivel, UsuarioParaReputacion } from './reputacion.rules';

interface FilaUsuario {
  id: string;
  planes_publicados: number;
  calificaciones_dadas: number;
  promedio_recibido: string | null;
  votos_recibidos: number;
  reportes_confirmados: number;
}

@Injectable()
export class ReputacionRepository {
  constructor(@InjectDataSource() private readonly db: DataSource) {}

  // Las cifras de cada usuario; `desde` = inicio de la ventana de 30 días de los reportes.
  // Los ids que no existen se ignoran.
  async usuarios(ids: string[], desde: Date): Promise<UsuarioParaReputacion[]> {
    // Una subconsulta por cifra: se lee mejor que un JOIN gigante y cada una usa su índice.
    // Las calificaciones recibidas son las de TODOS sus planes; los reportes cuentan si
    // fueron confirmados en la ventana y apuntan a un plan o a un comentario suyo.
    const filas: FilaUsuario[] = await this.db.query(
      `SELECT u.id,
         (SELECT COUNT(*) FROM planes p
           WHERE p.autor_id = u.id AND p.estado = 'publicado')::int AS planes_publicados,
         (SELECT COUNT(*) FROM calificaciones c WHERE c.usuario_id = u.id)::int AS calificaciones_dadas,
         r.promedio AS promedio_recibido,
         r.votos AS votos_recibidos,
         (SELECT COUNT(*) FROM reportes rep
           LEFT JOIN planes rp ON rp.id = rep.plan_id
           LEFT JOIN comentarios rc ON rc.id = rep.comentario_id
           WHERE rep.estado = 'confirmado' AND rep.resuelto_en >= $2
             AND (rp.autor_id = u.id OR rc.autor_id = u.id))::int AS reportes_confirmados
       FROM usuarios u
       CROSS JOIN LATERAL (
         SELECT AVG(c.valor) AS promedio, COUNT(c.id)::int AS votos
         FROM calificaciones c JOIN planes p ON p.id = c.plan_id
         WHERE p.autor_id = u.id
       ) r
       WHERE u.id = ANY($1::uuid[])
       ORDER BY u.id`,
      [ids, desde],
    );
    return filas.map((f) => ({
      id: f.id,
      planesPublicados: f.planes_publicados,
      calificacionesDadas: f.calificaciones_dadas,
      promedioRecibido: f.promedio_recibido === null ? null : Number(f.promedio_recibido),
      votosRecibidos: f.votos_recibidos,
      reportesConfirmados30d: f.reportes_confirmados,
    }));
  }

  // Promedio de TODAS las calificaciones (C); null si no hay ninguna.
  async promedioGlobal(): Promise<number | null> {
    const [fila]: { promedio: string | null }[] = await this.db.query(
      'SELECT AVG(valor) AS promedio FROM calificaciones',
    );
    return fila.promedio === null ? null : Number(fila.promedio);
  }

  async guardarNiveles(niveles: { id: string; nivel: Nivel }[]): Promise<void> {
    if (niveles.length === 0) return;
    await this.db.query(
      `UPDATE usuarios u SET nivel = n.nivel
       FROM unnest($1::uuid[], $2::varchar[]) AS n(id, nivel)
       WHERE u.id = n.id AND u.nivel <> n.nivel`,
      [niveles.map((n) => n.id), niveles.map((n) => n.nivel)],
    );
  }
}
