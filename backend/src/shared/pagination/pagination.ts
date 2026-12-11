// Paginación estándar de las listas (convenciones, sección 3):
// petición  ?page=1&limit=12  (limit por defecto 12, máximo 50)
// respuesta { data: [...], meta: { page, limit, total, totalPages } }
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';

export const LIMITE_POR_DEFECTO = 12;
export const LIMITE_MAXIMO = 50;

// Úsalo en el controller: `listar(@Query() query: PaginationQueryDto)`.
// Si un endpoint necesita más filtros, crea un DTO que extienda este.
export class PaginationQueryDto {
  @ApiPropertyOptional({ default: 1, minimum: 1 })
  @Type(() => Number)
  @IsInt({ message: 'page debe ser un número entero' })
  @Min(1, { message: 'page debe ser mayor o igual a 1' })
  page: number = 1;

  @ApiPropertyOptional({ default: LIMITE_POR_DEFECTO, minimum: 1, maximum: LIMITE_MAXIMO })
  @Type(() => Number)
  @IsInt({ message: 'limit debe ser un número entero' })
  @Min(1, { message: 'limit debe ser mayor o igual a 1' })
  @Max(LIMITE_MAXIMO, { message: `limit no puede ser mayor que ${LIMITE_MAXIMO}` })
  limit: number = LIMITE_POR_DEFECTO;
}

export class PaginationMetaDto {
  @ApiProperty({ example: 1 }) page!: number;
  @ApiProperty({ example: 12 }) limit!: number;
  @ApiProperty({ example: 30 }) total!: number;
  @ApiProperty({ example: 3 }) totalPages!: number;
}

export interface Paginated<T> {
  data: T[];
  meta: PaginationMetaDto;
}

// Arma la respuesta paginada. `total` es el número de filas SIN paginar
// (lo da, por ejemplo, `findAndCount` de TypeORM).
export function paginate<T>(data: T[], total: number, query: PaginationQueryDto): Paginated<T> {
  return {
    data,
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  };
}
