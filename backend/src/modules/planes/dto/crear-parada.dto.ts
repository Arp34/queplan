import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CrearParadaDto {
  @ApiProperty({ example: 1, minimum: 1, maximum: 8 })
  @IsInt({ message: 'El orden debe ser un número entero' })
  @Min(1, { message: 'El orden mínimo de una parada es 1' })
  @Max(8, { message: 'El orden máximo de una parada es 8' })
  orden!: number;

  @ApiProperty({ example: 'Restaurante La Cueva' })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'El nombre de la parada debe ser un texto' })
  @Length(3, 80, {
    message: 'El nombre de la parada debe tener entre 3 y 80 caracteres',
  })
  nombre!: string;

  @ApiProperty({ example: 'Carrera 38 #59-45, Barranquilla' })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'La dirección debe ser un texto' })
  @Length(5, 150, {
    message: 'La dirección debe tener entre 5 y 150 caracteres',
  })
  direccion!: string;

  @ApiPropertyOptional({ example: 'Ideal para almorzar' })
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'La nota debe ser un texto' })
  @MaxLength(200, {
    message: 'La nota no puede superar los 200 caracteres',
  })
  nota?: string | null;

  @ApiPropertyOptional({ example: 10.9878 })
  @IsOptional()
  @IsNumber({}, { message: 'La latitud debe ser un número' })
  latitud?: number | null;

  @ApiPropertyOptional({ example: -74.7889 })
  @IsOptional()
  @IsNumber({}, { message: 'La longitud debe ser un número' })
  longitud?: number | null;
}