import { ApiProperty } from '@nestjs/swagger';

export class UsuarioSesionResponseDto {
  @ApiProperty({ example: 'a4c4a0f0-1111-4444-8888-123456789abc' })
  id!: string;

  @ApiProperty({ example: 'Juan Camilo' })
  nombre!: string;

  @ApiProperty({ example: 'juan@example.com' })
  email!: string;

  @ApiProperty({ example: 'usuario', enum: ['usuario', 'admin'] })
  rol!: string;

  @ApiProperty({
    example: 'nuevo-explorador',
    enum: ['nuevo-explorador', 'explorador-activo', 'guia-local', 'referente'],
  })
  nivel!: string;
}

export class IniciarSesionResponseDto {
  @ApiProperty({ description: 'JWT de acceso' })
  accessToken!: string;

  @ApiProperty({ example: 'Bearer' })
  tokenType!: string;

  @ApiProperty({ example: 900, description: 'Duración del token en segundos' })
  expiresIn!: number;

  @ApiProperty({ type: UsuarioSesionResponseDto })
  usuario!: UsuarioSesionResponseDto;
}
