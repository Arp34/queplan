// REGLAS del feed: rangos de presupuesto, filtros y la tarjeta que se muestra de cada plan.
// Sin NestJS ni TypeORM: son tipos y funciones puras, fáciles de probar.

import { CatalogoItem } from '../catalogos/catalogos.types';

// Rangos de presupuesto (reglas de negocio, sección 3). Los usan el feed y la búsqueda con IA.
export const RANGOS = ['gratis', 'economico', 'moderado', 'alto'] as const;
export type Rango = (typeof RANGOS)[number];

// Límites de costo por persona (COP) de cada rango. `max: null` = sin tope.
const LIMITES: Record<Rango, { min: number; max: number | null }> = {
  gratis: { min: 0, max: 0 },
  economico: { min: 1, max: 30_000 },
  moderado: { min: 30_001, max: 80_000 },
  alto: { min: 80_001, max: null },
};

export function limitesDeRango(rango: Rango): { min: number; max: number | null } {
  return LIMITES[rango];
}

// El camino inverso: a qué rango pertenece un costo. Lo usa la tarjeta.
export function rangoDeCosto(costo: number): Rango {
  if (costo === 0) return 'gratis';
  if (costo <= 30_000) return 'economico';
  if (costo <= 80_000) return 'moderado';
  return 'alto';
}

// Lo que pide quien busca. Todo es opcional y los catálogos van por `slug`.
export interface FiltrosPlanes {
  categoria?: string;
  zona?: string;
  rango?: Rango;
  idealPara?: string;
  texto?: string;
  autorId?: string;
}

// Lo que recibe el repositorio: el rango ya convertido a costos.
export interface CriteriosBusqueda {
  categoria?: string;
  zona?: string;
  idealPara?: string;
  texto?: string;
  autorId?: string;
  costoMin?: number;
  costoMax?: number;
  offset: number;
  limit: number;
}

export interface TarjetaPlan {
  id: string;
  titulo: string;
  portadaUrl: string | null; // null: el frontend muestra la ilustración de la categoría
  categoria: CatalogoItem;
  zona: CatalogoItem;
  costoPorPersona: number;
  rango: Rango;
  promedio: number | null; // 1 decimal; null si nadie lo ha calificado
  totalCalificaciones: number;
  esMuestra: boolean;
  autor: { id: string; nombre: string; nivel: string };
}

export interface PaginaDePlanes {
  tarjetas: TarjetaPlan[];
  total: number; // planes que cumplen los filtros, sin paginar
}
