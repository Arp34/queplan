// SERVICE de reputación (#17): recalcula y guarda el nivel de unos usuarios. Se llamará cuando
// cambie algo que los afecta: publicar un plan (#13), calificar (#15) o confirmar un reporte (#19).
// Devuelve también los «faltantes» y los contadores: los muestra el perfil (#19).
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { VariablesDeEntorno } from '../../shared/config/env.validation';
import { calcularConRespaldo } from '../../shared/servicio-calculo/calcular-con-respaldo';
import { PROMEDIO_SIN_CALIFICACIONES, VOTOS_DE_CONFIANZA } from '../ranking/ranking.rules';
import { ReputacionClient } from './clients/reputacion.client';
import { ReputacionRepository } from './reputacion.repository';
import {
  calcularReputacion,
  PeticionReputacion,
  ReputacionDeUsuario,
  ResultadoReputacion,
} from './reputacion.rules';

export const USUARIOS_POR_LOTE = 1000; // máximo del contrato con C#
export const DIAS_DE_REPORTES = 30;

@Injectable()
export class ReputacionService {
  private readonly logger = new Logger('Reputacion');

  constructor(
    private readonly datos: ReputacionRepository,
    private readonly cliente: ReputacionClient,
    private readonly config: ConfigService<VariablesDeEntorno, true>,
  ) {}

  async recalcularNiveles(
    usuarioIds: string[],
    ahora: Date = new Date(),
  ): Promise<ReputacionDeUsuario[]> {
    const ids = [...new Set(usuarioIds)];
    if (ids.length === 0) return [];

    const desde = new Date(ahora.getTime() - DIAS_DE_REPORTES * 24 * 60 * 60_000);
    const [usuarios, promedio] = await Promise.all([
      this.datos.usuarios(ids, desde),
      this.datos.promedioGlobal(),
    ]);
    const c = promedio ?? PROMEDIO_SIN_CALIFICACIONES;

    const resultados: ReputacionDeUsuario[] = [];
    for (let i = 0; i < usuarios.length; i += USUARIOS_POR_LOTE) {
      const lote = usuarios.slice(i, i + USUARIOS_POR_LOTE);
      const calculados = await this.calcular({ m: VOTOS_DE_CONFIANZA, c, usuarios: lote });
      await this.datos.guardarNiveles(calculados.map(({ id, nivel }) => ({ id, nivel })));
      // Los resultados vienen en el mismo orden que el lote (el cliente de C# lo comprueba).
      resultados.push(
        ...calculados.map((resultado, j) => ({
          ...resultado,
          planesPublicados: lote[j].planesPublicados,
          calificacionesDadas: lote[j].calificacionesDadas,
        })),
      );
    }
    return resultados;
  }

  // Intenta el servicio C# y, si falla o RANKING_MODE=local, usa las mismas reglas en local.
  private calcular(peticion: PeticionReputacion): Promise<ResultadoReputacion[]> {
    return calcularConRespaldo({
      modo: this.config.get('RANKING_MODE', { infer: true }),
      que: 'reputación',
      http: () => this.cliente.calcular(peticion),
      local: () => Promise.resolve(calcularReputacion(peticion)),
      logger: this.logger,
    });
  }
}
