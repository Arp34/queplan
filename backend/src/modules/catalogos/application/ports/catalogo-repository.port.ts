// PUERTO: el contrato que el caso de uso necesita, sin decir CÓMO se cumple.
// La implementación real (TypeORM) vive en infrastructure/; en los tests se usa una falsa.
import { CatalogoItem, TipoCatalogo } from '../../domain/catalogo-item';

// Token de inyección: las interfaces de TypeScript no existen al ejecutar, por eso
// NestJS necesita un valor (este Symbol) para saber qué inyectar.
export const CATALOGO_REPOSITORY = Symbol('CATALOGO_REPOSITORY');

export interface CatalogoRepositoryPort {
  // Devuelve el catálogo en el orden en que se muestra.
  listar(tipo: TipoCatalogo): Promise<CatalogoItem[]>;
}
