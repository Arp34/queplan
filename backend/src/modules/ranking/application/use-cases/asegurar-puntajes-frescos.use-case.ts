// CASO DE USO: antes de mostrar el feed, recalcular si algún puntaje tiene más de 60 minutos
// (la novedad cambia con el tiempo aunque nadie califique). Reglas de negocio, sección 7.
import { Inject, Injectable } from '@nestjs/common';
import { DATOS_RANKING_PORT, type DatosRankingPort } from '../ports/datos-ranking.port';
import { RecalcularPuntajesUseCase } from './recalcular-puntajes.use-case';

export const MINUTOS_DE_VIGENCIA = 60;

@Injectable()
export class AsegurarPuntajesFrescosUseCase {
  constructor(
    @Inject(DATOS_RANKING_PORT) private readonly datos: DatosRankingPort,
    private readonly recalcular: RecalcularPuntajesUseCase,
  ) {}

  async ejecutar(ahora: Date = new Date()): Promise<void> {
    const limite = new Date(ahora.getTime() - MINUTOS_DE_VIGENCIA * 60_000);
    if (await this.datos.hayPuntajesViejos(limite)) {
      await this.recalcular.ejecutar(ahora);
    }
  }
}
