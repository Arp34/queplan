// PRESENTACIÓN / DTO: la forma de los datos que entran y salen por HTTP.
// Los DTO de entrada llevan class-validator; todos llevan decoradores de Swagger para documentarse solos.
import { ApiProperty } from '@nestjs/swagger';

export class CatalogoItemResponseDto {
  @ApiProperty({ example: 'comida' })
  slug!: string;

  @ApiProperty({ example: 'Comida y bebida' })
  nombre!: string;
}
