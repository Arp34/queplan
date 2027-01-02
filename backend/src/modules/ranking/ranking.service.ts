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
  // Nunca hay dos cálculos a la vez: quien llega con uno en curso espera a ese.
  private enCurso: Promise<void> | null = null;
  // Fecha pedida por quien llegó con un cálculo en curso. Ese cálculo pudo leer los planes ANTES
  // de su cambio (una calificación nueva), así que al terminar se hace otra pasada.
  private otraPasada: Date | null = null;

  constructor(
    private readonly datos: RankingRepository,
    private readonly cliente: RankingClient,
    private readonly config: ConfigService<VariablesDeEntorno, true>,
  ) {}

  // Se llama DESPUÉS de guardar el cambio. Al resolverse, el puntaje ya incluye ese cambio.
  recalcular(ahora: Date = new Date()): Promise<void> {
    if (this.enCurso) {
      this.otraPasada = ahora;
      return this.enCurso;
    }
    this.enCurso = this.recalcularHastaTerminar(ahora);
    return this.enCurso;
  }

  // Antes de mostrar el feed: recalcula solo si algún puntaje tiene más de 60 minutos
  // (reglas de negocio, sección 7).
  async asegurarPuntajesFrescos(ahora: Date = new Date()): Promise<void> {
    const limite = new Date(ahora.getTime() - MINUTOS_DE_VIGENCIA * 60_000);
    if (await this.datos.hayPuntajesViejos(limite)) {
      // Leer el feed no cambia datos: si ya hay un cálculo en curso basta con esperarlo.
      await (this.enCurso ?? this.recalcular(ahora));
    }
  }

  // Muchas llamadas durante una pasada se juntan en una sola pasada más.
  private async recalcularHastaTerminar(ahora: Date): Promise<void> {
    try {
      let fecha: Date | null = ahora;
      while (fecha) {
        this.otraPasada = null;
        await this.recalcularTodo(fecha);
        fecha = this.otraPasada;
      }
    } finally {
      // Aquí y no en un `.finally()` externo: así no queda un hueco entre la última
      // comprobación y la limpieza en el que se pierda una llamada.
      this.enCurso = null;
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
