import { Body, Controller, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import { RegistrarUsuarioUseCase } from '../../application/use-cases/registrar-usuario.use-case';
import { Public } from '../../../../shared/auth/decorators/public.decorator';
import { RegistrarUsuarioDto } from '../dto/registrar-usuario.dto';
import { UsuarioRegistradoResponseDto } from '../dto/usuario-registrado.response.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly registrarUsuario: RegistrarUsuarioUseCase) {}

  @Public()
  @Post('registro')
  @ApiOperation({ summary: 'Registrar un nuevo usuario' })
  @ApiCreatedResponse({
    description: 'Usuario registrado correctamente',
    type: UsuarioRegistradoResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Datos de registro inválidos' })
  @ApiConflictResponse({ description: 'El correo ya está registrado' })
  registrar(@Body() dto: RegistrarUsuarioDto): Promise<UsuarioRegistradoResponseDto> {
    return this.registrarUsuario.execute({
      nombre: dto.nombre,
      email: dto.email,
      password: dto.password,
    });
  }
}
