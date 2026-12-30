import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, Length, Matches } from 'class-validator';

function normalizarTexto(value: unknown): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

function normalizarCorreo(value: unknown): unknown {
  const texto = normalizarTexto(value);
  return typeof texto === 'string' ? texto.toLowerCase() : texto;
}

export class RegistrarUsuarioDto {
  @ApiProperty({
    example: 'Juan Camilo',
    description: 'Nombre del usuario (2 a 60 caracteres)',
  })
  @Transform(({ value }) => normalizarTexto(value))
  @IsString()
  @Length(2, 60)
  nombre!: string;

  @ApiProperty({
    example: 'juan@example.com',
    description: 'Correo electrónico válido',
  })
  @Transform(({ value }) => normalizarCorreo(value))
  @IsEmail()
  email!: string;

  @ApiProperty({
    example: 'Password123',
    description: 'Mínimo 8 caracteres, una letra y un número',
  })
  @IsString()
  @Matches(/^(?=.*[A-Za-z])(?=.*\d).{8,}$/, {
    message: 'La contraseña debe tener al menos 8 caracteres, una letra y un número',
  })
  password!: string;
}
