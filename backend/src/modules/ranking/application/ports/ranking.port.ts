// PUERTO: calcular el puntaje de los planes. El caso de uso no sabe si lo calcula el servicio C#
// o el adaptador local: solo pide el resultado.
import { PeticionRanking, ResultadoRanking } from '../../domain/ranking';

export const RANKING_PORT = Symbol('RANKING_PORT');

export interface RankingPort {
  calcular(peticion: PeticionRanking): Promise<ResultadoRanking[]>;
}
