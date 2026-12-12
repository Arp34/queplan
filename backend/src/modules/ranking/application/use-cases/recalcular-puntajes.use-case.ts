// CASO DE USO: recalcular el puntaje de todos los planes publicados y guardarlo.
// Lo llaman: calificar o publicar un plan (#13, #15) y el feed cuando los puntajes están viejos.
import { Inject, Injectable } from '@nestjs/common';
import { PROMEDIO_SIN_CALIFICACIONES, VOTOS_DE_CONFIANZA } from '../../domain/formulas';
import { DATOS_RANKING_PORT, type DatosRankingPort } from '../ports/datos-ranking.port';
import { RANKING_PORT, type RankingPort } from '../ports/ranking.port';

// El contrato con C# acepta como máximo 1000 planes por petición.
export const PLANES_POR_LOTE = 1000;

@Injectable()
export class RecalcularPuntajesUseCase {
  // Si llegan dos llamadas a la vez (dos calificaciones seguidas), la segunda espera a la
  // primera en vez de lanzar otro cálculo completo.
  private enCurso: Promise<void> | null = null;

  constructor(
    @Inject(RANKING_PORT) private readonly ranking: RankingPort,
    @Inject(DATOS_RANKING_PORT) private readonly datos: DatosRankingPort,
  ) {}

  ejecutar(ahora: Date = new Date()): Promise<void> {
    this.enCurso ??= this.recalcular(ahora).finally(() => {
      this.enCurso = null;
    });
    return this.enCurso;
  }

  private async recalcular(ahora: Date): Promise<void> {
    const [planes, promedio] = await Promise.all([
      this.datos.planesPublicados(),
      this.datos.promedioGlobal(),
    ]);
    const c = promedio ?? PROMEDIO_SIN_CALIFICACIONES;
    for (let i = 0; i < planes.length; i += PLANES_POR_LOTE) {
      const lote = planes.slice(i, i + PLANES_POR_LOTE);
      const resultados = await this.ranking.calcular({
        m: VOTOS_DE_CONFIANZA,
        c,
        ahora,
        planes: lote,
      });
      await this.datos.guardarPuntajes(resultados, ahora);
    }
  }
}
