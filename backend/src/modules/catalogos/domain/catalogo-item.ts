// DOMINIO: los conceptos y reglas puras del negocio. Sin NestJS, sin TypeORM, sin HTTP.
// Si mañana cambiamos de base de datos o de framework, esta carpeta no se toca.

// Los tres catálogos fijos de la plataforma (reglas de negocio, sección 2).
export const TIPOS_CATALOGO = ['categorias', 'zonas', 'ideal-para'] as const;
export type TipoCatalogo = (typeof TIPOS_CATALOGO)[number];

// Un elemento de catálogo: el `slug` es lo que se guarda y se filtra (`comida`, `riomar`);
// el `nombre` es lo que se muestra.
export interface CatalogoItem {
  slug: string;
  nombre: string;
}
