import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsString,
  Length,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { CrearParadaDto } from './crear-parada.dto';

export class CrearPlanDto {
  @ApiProperty({ example: 'Un día de aventura en Barranquilla' })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'El título debe ser un texto' })
  @Length(5, 80, {
    message: 'El título debe tener entre 5 y 80 caracteres',
  })
  titulo!: string;

  @ApiProperty({
    example:
      'Disfruta una experiencia diferente recorriendo lugares especiales de Barranquilla.',
  })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'La descripción debe ser un texto' })
  @Length(20, 1000, {
    message: 'La descripción debe tener entre 20 y 1000 caracteres',
  })
  descripcion!: string;

  @ApiProperty({ example: 'comida' })
  @IsString({ message: 'La categoría debe ser un texto' })
  @IsNotEmpty({ message: 'La categoría es obligatoria' })
  categoria!: string;

  @ApiProperty({ example: 'riomar' })
  @IsString({ message: 'La zona debe ser un texto' })
  @IsNotEmpty({ message: 'La zona es obligatoria' })
  zona!: string;

  @ApiProperty({
    example: ['pareja', 'amigos'],
    type: [String],
  })
  @IsArray({ message: 'Ideal para debe ser una lista' })
  @ArrayMinSize(1, {
    message: 'Debes seleccionar al menos una opción de ideal para',
  })
  @ArrayUnique(undefined, {
    message: 'No puedes repetir opciones de ideal para',
  })
  @IsString({
    each: true,
    message: 'Cada opción de ideal para debe ser un texto',
  })
  @IsNotEmpty({
    each: true,
    message: 'Las opciones de ideal para no pueden estar vacías',
  })
  idealPara!: string[];

  @ApiProperty({ example: 45000, minimum: 0, maximum: 2000000 })
  @IsInt({ message: 'El costo debe ser un número entero' })
  @Min(0, { message: 'El costo mínimo es 0 COP' })
  @Max(2000000, { message: 'El costo máximo es 2.000.000 COP' })
  costoPorPersona!: number;

  @ApiProperty({ example: 180, minimum: 30, maximum: 720 })
  @IsInt({ message: 'La duración debe ser un número entero' })
  @Min(30, { message: 'La duración mínima es de 30 minutos' })
  @Max(720, { message: 'La duración máxima es de 720 minutos' })
  duracionMinutos!: number;

  @ApiProperty({
    type: [CrearParadaDto],
    example: [
      {
        orden: 1,
        nombre: 'Restaurante La Cueva',
        direccion: 'Carrera 38 #59-45, Barranquilla',
        nota: 'Primera parada',
      },
    ],
  })
  @IsArray({ message: 'Las paradas deben enviarse como una lista' })
  @ArrayMinSize(1, {
    message: 'Un plan debe tener al menos una parada',
  })
  @ArrayMaxSize(8, {
    message: 'Un plan no puede tener más de 8 paradas',
  })
  @ArrayUnique((parada: CrearParadaDto) => parada.orden, {
    message: 'El orden de las paradas no puede repetirse',
  })
  @ValidateNested({ each: true })
  @Type(() => CrearParadaDto)
  paradas!: CrearParadaDto[];
}