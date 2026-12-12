// ADAPTADOR: el único lugar del backend que habla HTTP con el servicio C# (ranking y reputación).
// Usa el `fetch` de Node con un límite de 2 segundos: si C# está apagado o lento, falla rápido
// y el adaptador compuesto usa el cálculo local (reglas de negocio, sección 7).
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { VariablesDeEntorno } from '../../../../shared/config/env.validation';
import { ServicioCalculoPort } from '../../application/ports/servicio-calculo.port';

const TIEMPO_MAXIMO_MS = 2000;

@Injectable()
export class ClienteServicioCalculo implements ServicioCalculoPort {
  private readonly url: string;
  private readonly apiKey: string;

  constructor(config: ConfigService<VariablesDeEntorno, true>) {
    // Sin la barra final, para poder escribir `${url}/ranking`.
    this.url = config.get('RANKING_URL', { infer: true }).replace(/\/+$/, '');
    this.apiKey = config.get('RANKING_API_KEY', { infer: true }) ?? '';
  }

  async post<T>(ruta: string, cuerpo: unknown): Promise<T> {
    const respuesta = await fetch(`${this.url}${ruta}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Api-Key': this.apiKey },
      body: JSON.stringify(cuerpo),
      signal: AbortSignal.timeout(TIEMPO_MAXIMO_MS),
    });
    if (!respuesta.ok) {
      throw new Error(`El servicio C# respondió ${respuesta.status} en ${ruta}`);
    }
    return (await respuesta.json()) as T;
  }

  async estaDisponible(): Promise<boolean> {
    try {
      const respuesta = await fetch(`${this.url}/health`, {
        signal: AbortSignal.timeout(TIEMPO_MAXIMO_MS),
      });
      return respuesta.ok;
    } catch {
      return false;
    }
  }
}
