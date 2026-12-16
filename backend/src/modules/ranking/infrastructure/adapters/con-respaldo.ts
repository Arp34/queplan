// Lógica común de los adaptadores compuestos (ranking y reputación): intenta el servicio C#
// y, si falla o tarda más de 2 s, usa el cálculo local y lo deja en el log. Con
// RANKING_MODE=local va directo al local (por ejemplo, si C# no está desplegado).
import { Logger } from '@nestjs/common';
import { ModoRanking } from '../../../../shared/config/env.validation';

export async function calcularConRespaldo<T>(opciones: {
  modo: ModoRanking;
  que: string; // para el log: «ranking» o «reputación»
  http: () => Promise<T>;
  local: () => Promise<T>;
  logger: Logger;
}): Promise<T> {
  const { modo, que, http, local, logger } = opciones;
  if (modo === ModoRanking.Local) {
    return local();
  }
  try {
    return await http();
  } catch (error) {
    const motivo = error instanceof Error ? error.message : String(error);
    logger.warn(`Servicio C# no disponible para ${que} (${motivo}): se usa el cálculo local`);
    return local();
  }
}
