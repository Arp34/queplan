// CLIENTE: pide al servicio C# el nivel de reputación de unos usuarios (POST /reputacion).
import { Injectable } from '@nestjs/common';
import { ServicioCalculoClient } from '../../../shared/servicio-calculo/servicio-calculo.client';
import { PeticionReputacion, ResultadoReputacion } from '../reputacion.rules';

@Injectable()
export class ReputacionClient {
  constructor(private readonly servicioCalculo: ServicioCalculoClient) {}

  async calcular(peticion: PeticionReputacion): Promise<ResultadoReputacion[]> {
    const { resultados } = await this.servicioCalculo.post<{ resultados: ResultadoReputacion[] }>(
      '/reputacion',
      peticion,
    );
    // Si C# devuelve algo que no cuadra con lo enviado, no se guarda: se usa el local.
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
