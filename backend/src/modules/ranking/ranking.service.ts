// SERVICE del ranking (#17): recalcula el puntaje de los planes publicados y lo guarda.
// Lo usarán: calificar o publicar un plan (#13, #15) y el feed cuando los puntajes están viejos.
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { VariablesDeEntorno } from '../../shared/config/env.validation';
import { calcularConRespaldo } from '../../shared/servicio-calculo/calcular-con-respaldo';
import { RankingClient } from './clients/ranking.client';
import { RankingRepository } from './ranking.repository';
import {
  calcularRanking,
  PeticionRanking,
  PROMEDIO_SIN_CALIFICACIONES,
  ResultadoRanking,
  VOTOS_DE_CONFIANZA,
} from './ranking.rules';

// El contrato con C# acepta como máximo 1000 planes por petición.
export const PLANES_POR_LOTE = 1000;
// La novedad cambia con el tiempo aunque nadie califique: pasado este tiempo, se recalcula.
export const MINUTOS_DE_VIGENCIA = 60;

@Injectable()
export class RankingService {
  private readonly logger = new Logger('Ranking');
  // Si llegan dos llamadas a la vez (dos calificaciones seguidas), la segunda espera a la
  // primera en vez de lanzar otro cálculo completo.
  private enCurso: Promise<void> | null = null;

  constructor(
    private readonly datos: RankingRepository,
    private readonly cliente: RankingClient,
    private readonly config: ConfigService<VariablesDeEntorno, true>,
  ) {}

  recalcular(ahora: Date = new Date()): Promise<void> {
    this.enCurso ??= this.recalcularTodo(ahora).finally(() => {
      this.enCurso = null;
    });
    return this.enCurso;
  }

  // Antes de mostrar el feed: recalcula solo si algún puntaje tiene más de 60 minutos
  // (reglas de negocio, sección 7).
  async asegurarFrescos(ahora: Date = new Date()): Promise<void> {
    const limite = new Date(ahora.getTime() - MINUTOS_DE_VIGENCIA * 60_000);
    if (await this.datos.hayPuntajesViejos(limite)) {
      await this.recalcular(ahora);
    }
  }

  private async recalcularTodo(ahora: Date): Promise<void> {
    const [planes, promedio] = await Promise.all([
      this.datos.planesPublicados(),
      this.datos.promedioGlobal(),
    ]);
    const c = promedio ?? PROMEDIO_SIN_CALIFICACIONES;
    for (let i = 0; i < planes.length; i += PLANES_POR_LOTE) {
      const lote = planes.slice(i, i + PLANES_POR_LOTE);
      const resultados = await this.calcular({ m: VOTOS_DE_CONFIANZA, c, ahora, planes: lote });
      await this.datos.guardarPuntajes(resultados, ahora);
    }
  }

  // Intenta el servicio C# y, si falla o RANKING_MODE=local, usa las mismas fórmulas en local.
  private calcular(peticion: PeticionRanking): Promise<ResultadoRanking[]> {
    return calcularConRespaldo({
      modo: this.config.get('RANKING_MODE', { infer: true }),
      que: 'ranking',
      http: () => this.cliente.calcular(peticion),
      local: () => Promise.resolve(calcularRanking(peticion)),
      logger: this.logger,
    });
  }
}
