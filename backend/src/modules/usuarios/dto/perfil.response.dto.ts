// DTO de salida: el perfil que ve cualquiera. No incluye el email ni el rol.
import { ApiProperty } from '@nestjs/swagger';
import { NIVELES, type Nivel } from '../usuarios.types';

export class PerfilResponseDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ example: 'Ana Gómez' }) nombre!: string;
  @ApiProperty({ type: String, nullable: true }) bio!: string | null;
  @ApiProperty({ type: String, nullable: true }) fotoUrl!: string | null;
  @ApiProperty({ enum: NIVELES }) nivel!: Nivel;

  @ApiProperty({ enum: NIVELES, nullable: true, description: 'null si ya es referente' })
  siguienteNivel!: Nivel | null;

  @ApiProperty({ type: String, isArray: true, example: ['Publicar 2 plan(es) más'] })
  faltantes!: string[];

  @ApiProperty({ example: 1 }) planesPublicados!: number;
  @ApiProperty({ example: 5, description: 'calificaciones que ha dado' })
  calificacionesDadas!: number;
}
