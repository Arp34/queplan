// REPOSITORY del ranking: lee y guarda los datos del cálculo con SQL directo.
// Excepción consciente: lee las tablas de planes y calificaciones porque el módulo de
// planes (#13) todavía no tiene service. Cuando lo tenga, esto pasa a usarlo.
import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { PlanParaRanking, ResultadoRanking } from './ranking.rules';

interface FilaPlan {
  id: string;
  promedio: string | null; // AVG de PostgreSQL llega como texto (numeric)
  votos: number;
  publicado_en: Date;
}

@Injectable()
export class RankingRepository {
  constructor(@InjectDataSource() private readonly db: DataSource) {}

  // Planes publicados con su promedio y su cantidad de calificaciones.
  async planesPublicados(): Promise<PlanParaRanking[]> {
    // LEFT JOIN: un plan sin calificaciones también entra (promedio null, votos 0).
    const filas: FilaPlan[] = await this.db.query(`
      SELECT p.id, AVG(c.valor) AS promedio, COUNT(c.id)::int AS votos, p.publicado_en
      FROM planes p
      LEFT JOIN calificaciones c ON c.plan_id = p.id
      WHERE p.estado = 'publicado'
      GROUP BY p.id
      ORDER BY p.id`);
    return filas.map((f) => ({
      id: f.id,
      promedio: f.promedio === null ? null : Number(f.promedio),
      votos: f.votos,
      publicadoEn: new Date(f.publicado_en),
    }));
  }

  // Promedio de TODAS las calificaciones de la plataforma (C); null si todavía no hay ninguna.
  async promedioGlobal(): Promise<number | null> {
    const [fila]: { promedio: string | null }[] = await this.db.query(
      'SELECT AVG(valor) AS promedio FROM calificaciones',
    );
    return fila.promedio === null ? null : Number(fila.promedio);
  }

  async guardarPuntajes(resultados: ResultadoRanking[], calculadoEn: Date): Promise<void> {
    if (resultados.length === 0) return;
    // Un solo UPDATE para todos los planes: unnest convierte los dos arreglos en filas.
    await this.db.query(
      `UPDATE planes p
       SET puntaje = r.puntaje, puntaje_calculado_en = $3
       FROM unnest($1::uuid[], $2::numeric[]) AS r(id, puntaje)
       WHERE p.id = r.id`,
      [resultados.map((r) => r.id), resultados.map((r) => r.puntaje), calculadoEn],
    );
  }

  // true si algún plan publicado no tiene puntaje o se calculó antes de `limite`.
  async hayPuntajesViejos(limite: Date): Promise<boolean> {
    const [fila]: { hay: boolean }[] = await this.db.query(
      `SELECT EXISTS (
         SELECT 1 FROM planes
         WHERE estado = 'publicado' AND (puntaje IS NULL OR puntaje_calculado_en < $1)
       ) AS hay`,
      [limite],
    );
    return fila.hay;
  }
}
