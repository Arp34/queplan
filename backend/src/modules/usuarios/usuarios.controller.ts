// CONTROLLER de perfiles (#19). Los planes del perfil no van aquí: salen del feed,
// con GET /api/planes?autorId=<id>.
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Public } from '../../shared/auth/decorators/public.decorator';
import { UsuarioActual } from '../../shared/auth/decorators/usuario-actual.decorator';
import type { UsuarioAutenticado } from '../../shared/auth/interfaces/usuario-autenticado.interface';
import { EditarPerfilDto } from './dto/editar-perfil.dto';
import { PerfilResponseDto } from './dto/perfil.response.dto';
import { UsuariosService } from './usuarios.service';

// El mensaje por defecto de Nest está en inglés.
const validarId = new ParseUUIDPipe({
  exceptionFactory: () => new BadRequestException('id debe ser un UUID'),
});

@ApiTags('usuarios')
@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuarios: UsuariosService) {}

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Perfil público de un usuario, con su nivel y lo que le falta' })
  @ApiOkResponse({ type: PerfilResponseDto })
  @ApiBadRequestResponse({ description: 'El id no es un UUID' })
  @ApiNotFoundResponse({ description: 'El usuario no existe' })
  perfil(@Param('id', validarId) id: string): Promise<PerfilResponseDto> {
    return this.usuarios.perfil(id);
  }

  @Patch('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Editar el nombre y la biografía propios' })
  @ApiOkResponse({ type: PerfilResponseDto })
  @ApiBadRequestResponse({ description: 'Nombre o biografía inválidos' })
  @ApiUnauthorizedResponse({ description: 'Hace falta iniciar sesión' })
  editar(
    @UsuarioActual() usuario: UsuarioAutenticado,
    @Body() dto: EditarPerfilDto,
  ): Promise<PerfilResponseDto> {
    return this.usuarios.editarPerfil(usuario.id, dto);
  }
}
