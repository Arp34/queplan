// DTO de entrada: lo único que se puede cambiar del perfil. Cualquier otro campo (email, rol,
// nivel) lo rechaza la validación global con un 400.
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, Length, MaxLength, ValidateIf } from 'class-validator';

const recortar = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.trim() : value;

export class EditarPerfilDto {
  // ValidateIf y no IsOptional: IsOptional también dejaría pasar `null`, y el nombre es obligatorio.
  @ApiPropertyOptional({ example: 'Ana Gómez', minLength: 2, maxLength: 60 })
  @Transform(recortar)
  @ValidateIf((dto: EditarPerfilDto) => dto.nombre !== undefined)
  @IsString({ message: 'nombre debe ser un texto' })
  @Length(2, 60, { message: 'nombre debe tener entre 2 y 60 caracteres' })
  nombre?: string;

  @ApiPropertyOptional({
    type: String,
    nullable: true,
    maxLength: 300,
    example: 'Me gustan los planes al aire libre.',
    description: 'null o vacía = sin biografía',
  })
  @IsOptional()
  @Transform(recortar)
  @IsString({ message: 'bio debe ser un texto' })
  @MaxLength(300, { message: 'bio no puede tener más de 300 caracteres' })
  bio?: string | null;
}
