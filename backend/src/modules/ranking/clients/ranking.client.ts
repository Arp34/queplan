// CLIENTE: pide al servicio C# el puntaje de los planes (POST /ranking).
import { Injectable } from '@nestjs/common';
import { ServicioCalculoClient } from '../../../shared/servicio-calculo/servicio-calculo.client';
import { PeticionRanking, ResultadoRanking } from '../ranking.rules';

@Injectable()
export class RankingClient {
  constructor(private readonly servicioCalculo: ServicioCalculoClient) {}

  async calcular({ m, c, ahora, planes }: PeticionRanking): Promise<ResultadoRanking[]> {
    // Fechas en ISO 8601 UTC, como pide el contrato.
    const { resultados } = await this.servicioCalculo.post<{ resultados: ResultadoRanking[] }>(
      '/ranking',
      {
        m,
        c,
        ahora: ahora.toISOString(),
        planes: planes.map((p) => ({ ...p, publicadoEn: p.publicadoEn.toISOString() })),
      },
    );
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
