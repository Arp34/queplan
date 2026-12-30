// DTO de entrada: los filtros del feed por query string.
// Extiende la paginación estándar (page y limit) y valida cada filtro.
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsIn, IsOptional, IsString, IsUUID, Matches, MaxLength } from 'class-validator';
import { PaginationQueryDto } from '../../../shared/pagination/pagination';
import { type Rango, RANGOS } from '../busqueda-planes.rules';

// Un slug de catálogo: minúsculas, números y guiones (por ejemplo `centro-historico`).
// Si el slug no existe en el catálogo no es un error: simplemente no hay planes que mostrar.
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const recortar = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.trim() : value;

export class BuscarPlanesQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ example: 'comida', description: 'slug de la categoría' })
  @IsOptional()
  @Matches(SLUG, { message: 'categoria debe ser un slug válido' })
  categoria?: string;

  @ApiPropertyOptional({ example: 'riomar', description: 'slug de la zona' })
  @IsOptional()
  @Matches(SLUG, { message: 'zona debe ser un slug válido' })
  zona?: string;

  @ApiPropertyOptional({ enum: RANGOS, description: 'rango de presupuesto por persona' })
  @IsOptional()
  @IsIn(RANGOS, { message: `rango debe ser uno de: ${RANGOS.join(', ')}` })
  rango?: Rango;

  @ApiPropertyOptional({ example: 'pareja', description: 'slug de «ideal para»' })
  @IsOptional()
  @Matches(SLUG, { message: 'idealPara debe ser un slug válido' })
  idealPara?: string;

  @ApiPropertyOptional({
    example: 'atardecer',
    description: 'busca en el título, la descripción y los nombres de las paradas',
  })
  @IsOptional()
  @Transform(recortar)
  @IsString({ message: 'texto debe ser un texto' })
  @MaxLength(100, { message: 'texto no puede tener más de 100 caracteres' })
  texto?: string;

  @ApiPropertyOptional({ format: 'uuid', description: 'solo los planes de este autor (perfil)' })
  @IsOptional()
  @IsUUID('all', { message: 'autorId debe ser un UUID' })
  autorId?: string;
}
