import { ApiProperty } from '@nestjs/swagger';
import { NIVELES, type Nivel, type Rol } from '../../../usuarios/domain/usuario';

export class UsuarioRegistradoResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'Juan Camilo' })
  nombre!: string;

  @ApiProperty({ example: 'juan@example.com' })
  email!: string;

  @ApiProperty({ enum: ['usuario', 'admin'], example: 'usuario' })
  rol!: Rol;

  @ApiProperty({
    enum: NIVELES,
    example: 'nuevo-explorador',
  })
  nivel!: Nivel;

  @ApiProperty({ type: String, format: 'date-time' })
  creadoEn!: Date;
}
