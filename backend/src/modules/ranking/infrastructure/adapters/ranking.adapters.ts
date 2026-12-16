// ADAPTADORES del puerto de ranking: el que llama a C#, el local y el compuesto (el que se inyecta).
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { VariablesDeEntorno } from '../../../../shared/config/env.validation';
import { RankingPort } from '../../application/ports/ranking.port';
import { calcularRanking, PeticionRanking, ResultadoRanking } from '../../domain/ranking';
import { ClienteServicioCalculo } from './cliente-servicio-calculo';
import { calcularConRespaldo } from './con-respaldo';

@Injectable()
export class HttpRankingAdapter implements RankingPort {
  constructor(private readonly cliente: ClienteServicioCalculo) {}

  async calcular({ m, c, ahora, planes }: PeticionRanking): Promise<ResultadoRanking[]> {
    // Fechas en ISO 8601 UTC, como pide el contrato.
    const { resultados } = await this.cliente.post<{ resultados: ResultadoRanking[] }>('/ranking', {
      m,
      c,
      ahora: ahora.toISOString(),
      planes: planes.map((p) => ({ ...p, publicadoEn: p.publicadoEn.toISOString() })),
    });
    // Si C# devuelve algo que no cuadra con lo enviado, no se guarda: se usa el local.
    const mismosPlanes =
      Array.isArray(resultados) &&
      resultados.length === planes.length &&
      resultados.every((r, i) => r.id === planes[i].id && typeof r.puntaje === 'number');
    if (!mismosPlanes) {
      throw new Error('respuesta de /ranking que no coincide con los planes enviados');
    }
    return resultados;
  }
}

@Injectable()
export class LocalRankingAdapter implements RankingPort {
  calcular(peticion: PeticionRanking): Promise<ResultadoRanking[]> {
    return Promise.resolve(calcularRanking(peticion));
  }
}

@Injectable()
export class RankingConRespaldoAdapter implements RankingPort {
  private readonly logger = new Logger('Ranking');

  constructor(
    private readonly http: HttpRankingAdapter,
    private readonly local: LocalRankingAdapter,
    private readonly config: ConfigService<VariablesDeEntorno, true>,
  ) {}

  calcular(peticion: PeticionRanking): Promise<ResultadoRanking[]> {
    return calcularConRespaldo({
      modo: this.config.get('RANKING_MODE', { infer: true }),
      que: 'ranking',
      http: () => this.http.calcular(peticion),
      local: () => this.local.calcular(peticion),
      logger: this.logger,
    });
  }
}
