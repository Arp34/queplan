import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

function normalizarCorreo(value: unknown): unknown {
  return typeof value === 'string' ? value.trim().toLowerCase() : value;
}

export class IniciarSesionDto {
  @ApiProperty({
    example: 'juan@example.com',
    description: 'Correo electrónico registrado',
  })
  @Transform(({ value }) => normalizarCorreo(value))
  @IsEmail(
    {},
    {
      message: 'El correo electrónico debe ser válido',
    },
  )
  email!: string;

  @ApiProperty({
    example: 'Password123',
    description: 'Contraseña de la cuenta',
  })
  @IsString({
    message: 'La contraseña debe ser un texto',
  })
  @MinLength(8, {
    message: 'La contraseña debe tener al menos 8 caracteres',
  })
  password!: string;
}
