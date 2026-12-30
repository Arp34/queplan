// DTO de salida: la tarjeta de un plan en el feed, documentada para Swagger.
import { ApiProperty } from '@nestjs/swagger';
import { CatalogoItemResponseDto } from '../../catalogos/dto/catalogo-item.response.dto';
import { PaginationMetaDto } from '../../../shared/pagination/pagination';
import { type Rango, RANGOS } from '../busqueda-planes.rules';

class AutorTarjetaDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ example: 'Ana Gómez' }) nombre!: string;
  @ApiProperty({ example: 'guia-local' }) nivel!: string;
}

export class TarjetaPlanResponseDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ example: 'Atardecer en el Malecón del Río' }) titulo!: string;

  @ApiProperty({
    type: String,
    nullable: true,
    description: 'foto con orden 1; null = el frontend muestra la ilustración de la categoría',
  })
  portadaUrl!: string | null;

  @ApiProperty({ type: CatalogoItemResponseDto }) categoria!: CatalogoItemResponseDto;
  @ApiProperty({ type: CatalogoItemResponseDto }) zona!: CatalogoItemResponseDto;
  @ApiProperty({ example: 0, description: 'COP enteros; 0 = gratis' }) costoPorPersona!: number;
  @ApiProperty({ enum: RANGOS }) rango!: Rango;

  @ApiProperty({ type: Number, nullable: true, example: 4.5, description: '1 decimal' })
  promedio!: number | null;

  @ApiProperty({ example: 12 }) totalCalificaciones!: number;
  @ApiProperty({ example: false }) esMuestra!: boolean;
  @ApiProperty({ type: AutorTarjetaDto }) autor!: AutorTarjetaDto;
}

export class PaginaTarjetasResponseDto {
  @ApiProperty({ type: TarjetaPlanResponseDto, isArray: true }) data!: TarjetaPlanResponseDto[];
  @ApiProperty({ type: PaginationMetaDto }) meta!: PaginationMetaDto;
}
