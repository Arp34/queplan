// PUERTO: los datos que el ranking lee y guarda en la base de datos.
import { PlanParaRanking, ResultadoRanking } from '../../domain/ranking';

export const DATOS_RANKING_PORT = Symbol('DATOS_RANKING_PORT');

export interface DatosRankingPort {
  // Planes publicados con su promedio y su cantidad de calificaciones.
  planesPublicados(): Promise<PlanParaRanking[]>;
  // Promedio de TODAS las calificaciones de la plataforma (C); null si todavía no hay ninguna.
  promedioGlobal(): Promise<number | null>;
  guardarPuntajes(resultados: ResultadoRanking[], calculadoEn: Date): Promise<void>;
  // true si algún plan publicado no tiene puntaje o se calculó antes de `limite`.
  hayPuntajesViejos(limite: Date): Promise<boolean>;
}
