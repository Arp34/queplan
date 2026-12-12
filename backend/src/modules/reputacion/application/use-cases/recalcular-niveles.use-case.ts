// CASO DE USO: recalcular y guardar el nivel de unos usuarios. Se llama cuando cambia algo que
// los afecta: publicar un plan (#13), calificar (#15) o confirmar un reporte (#19).
// Devuelve el resultado completo para que el perfil (#20) pueda mostrar los «faltantes».
import { Inject, Injectable } from '@nestjs/common';
import { PROMEDIO_SIN_CALIFICACIONES, VOTOS_DE_CONFIANZA } from '../../../ranking/domain/formulas';
import { ResultadoReputacion } from '../../domain/reputacion';
import { DATOS_REPUTACION_PORT, type DatosReputacionPort } from '../ports/datos-reputacion.port';
import { REPUTACION_PORT, type ReputacionPort } from '../ports/reputacion.port';

export const USUARIOS_POR_LOTE = 1000; // máximo del contrato con C#
export const DIAS_DE_REPORTES = 30;

@Injectable()
export class RecalcularNivelesUseCase {
  constructor(
    @Inject(REPUTACION_PORT) private readonly reputacion: ReputacionPort,
    @Inject(DATOS_REPUTACION_PORT) private readonly datos: DatosReputacionPort,
  ) {}

  async ejecutar(usuarioIds: string[], ahora: Date = new Date()): Promise<ResultadoReputacion[]> {
    const ids = [...new Set(usuarioIds)];
    if (ids.length === 0) return [];

    const desde = new Date(ahora.getTime() - DIAS_DE_REPORTES * 24 * 60 * 60_000);
    const [usuarios, promedio] = await Promise.all([
      this.datos.usuarios(ids, desde),
      this.datos.promedioGlobal(),
    ]);
    const c = promedio ?? PROMEDIO_SIN_CALIFICACIONES;

    const resultados: ResultadoReputacion[] = [];
    for (let i = 0; i < usuarios.length; i += USUARIOS_POR_LOTE) {
      const lote = usuarios.slice(i, i + USUARIOS_POR_LOTE);
      const calculados = await this.reputacion.calcular({
        m: VOTOS_DE_CONFIANZA,
        c,
        usuarios: lote,
      });
      await this.datos.guardarNiveles(calculados.map(({ id, nivel }) => ({ id, nivel })));
      resultados.push(...calculados);
    }
    return resultados;
  }
}
