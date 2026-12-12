// PUERTO: saber si el servicio C# está vivo. Lo usa GET /api/health.
export const SERVICIO_CALCULO_PORT = Symbol('SERVICIO_CALCULO_PORT');

export interface ServicioCalculoPort {
  estaDisponible(): Promise<boolean>;
}
