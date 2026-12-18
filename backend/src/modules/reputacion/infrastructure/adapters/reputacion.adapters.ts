// ADAPTADORES del puerto de reputación: el que llama a C#, el local y el compuesto (el que se inyecta).
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { VariablesDeEntorno } from '../../../../shared/config/env.validation';
import { ClienteServicioCalculo } from '../../../ranking/infrastructure/adapters/cliente-servicio-calculo';
import { calcularConRespaldo } from '../../../ranking/infrastructure/adapters/con-respaldo';
import { ReputacionPort } from '../../application/ports/reputacion.port';
import {
  calcularReputacion,
  PeticionReputacion,
  ResultadoReputacion,
} from '../../domain/reputacion';

@Injectable()
export class HttpReputacionAdapter implements ReputacionPort {
  constructor(private readonly cliente: ClienteServicioCalculo) {}

  async calcular(peticion: PeticionReputacion): Promise<ResultadoReputacion[]> {
    const { resultados } = await this.cliente.post<{ resultados: ResultadoReputacion[] }>(
      '/reputacion',
      peticion,
    );
    const mismosUsuarios =
      Array.isArray(resultados) &&
      resultados.length === peticion.usuarios.length &&
      resultados.every((r, i) => r.id === peticion.usuarios[i].id && typeof r.nivel === 'string');
    if (!mismosUsuarios) {
      throw new Error('respuesta de /reputacion que no coincide con los usuarios enviados');
    }
    return resultados;
  }
}

@Injectable()
export class LocalReputacionAdapter implements ReputacionPort {
  calcular(peticion: PeticionReputacion): Promise<ResultadoReputacion[]> {
    return Promise.resolve(calcularReputacion(peticion));
  }
}

@Injectable()
export class ReputacionConRespaldoAdapter implements ReputacionPort {
  private readonly logger = new Logger('Reputacion');

  constructor(
    private readonly http: HttpReputacionAdapter,
    private readonly local: LocalReputacionAdapter,
    private readonly config: ConfigService<VariablesDeEntorno, true>,
  ) {}

  calcular(peticion: PeticionReputacion): Promise<ResultadoReputacion[]> {
    return calcularConRespaldo({
      modo: this.config.get('RANKING_MODE', { infer: true }),
      que: 'reputación',
      http: () => this.http.calcular(peticion),
      local: () => this.local.calcular(peticion),
      logger: this.logger,
    });
  }
}
