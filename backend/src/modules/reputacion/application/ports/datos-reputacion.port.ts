// PUERTO: lo que la reputación lee y guarda en la base de datos.
import { Nivel, UsuarioParaReputacion } from '../../domain/reputacion';

export const DATOS_REPUTACION_PORT = Symbol('DATOS_REPUTACION_PORT');

export interface DatosReputacionPort {
  // Las cifras de cada usuario; `desde` = inicio de la ventana de 30 días de los reportes.
  // Los ids que no existen se ignoran.
  usuarios(ids: string[], desde: Date): Promise<UsuarioParaReputacion[]>;
  // Promedio de TODAS las calificaciones (C); null si no hay ninguna.
  promedioGlobal(): Promise<number | null>;
  guardarNiveles(niveles: { id: string; nivel: Nivel }[]): Promise<void>;
}
