import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import type { Request, Response } from 'express';

import { Entorno } from '../../../../shared/config/env.validation';
import type { VariablesDeEntorno } from '../../../../shared/config/env.validation';
import { Public } from '../../../../shared/auth/decorators/public.decorator';

import { RegistrarUsuarioUseCase } from '../../application/use-cases/registrar-usuario.use-case';
import { IniciarSesionUseCase } from '../../application/use-cases/iniciar-sesion.use-case';
import { RenovarSesionUseCase } from '../../application/use-cases/renovar-sesion.use-case';

import { RegistrarUsuarioDto } from '../dto/registrar-usuario.dto';
import { IniciarSesionDto } from '../dto/iniciar-sesion.dto';

import { UsuarioRegistradoResponseDto } from '../dto/usuario-registrado.response.dto';
import {
  IniciarSesionResponseDto,
  UsuarioSesionResponseDto,
} from '../dto/iniciar-sesion.response.dto';

import { CerrarSesionUseCase } from '../../application/use-cases/cerrar-sesion.use-case';
import { ObtenerUsuarioActualUseCase } from '../../application/use-cases/obtener-usuario-actual.use-case';

import { UsuarioActual } from '../../../../shared/auth/decorators/usuario-actual.decorator';
import type { UsuarioAutenticado } from '../../../../shared/auth/interfaces/usuario-autenticado.interface';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly cerrarSesionUseCase: CerrarSesionUseCase,
    private readonly obtenerUsuarioActualUseCase: ObtenerUsuarioActualUseCase,
    private readonly registrarUsuario: RegistrarUsuarioUseCase,
    private readonly iniciarSesionUseCase: IniciarSesionUseCase,
    private readonly renovarSesionUseCase: RenovarSesionUseCase,
    private readonly config: ConfigService<VariablesDeEntorno, true>,
  ) {}

  @Public()
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('registro')
  @ApiOperation({ summary: 'Registrar un nuevo usuario' })
  @ApiCreatedResponse({
    description: 'Usuario registrado correctamente',
    type: UsuarioRegistradoResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Datos de registro inválidos' })
  @ApiConflictResponse({ description: 'El correo ya está registrado' })
  @ApiTooManyRequestsResponse({ description: 'Demasiados intentos' })
  registrar(@Body() dto: RegistrarUsuarioDto): Promise<UsuarioRegistradoResponseDto> {
    return this.registrarUsuario.execute({
      nombre: dto.nombre,
      email: dto.email,
      password: dto.password,
    });
  }

  @Public()
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Iniciar sesión' })
  @ApiOkResponse({
    description: 'Sesión iniciada correctamente',
    type: IniciarSesionResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Datos de acceso inválidos' })
  @ApiUnauthorizedResponse({ description: 'Credenciales inválidas' })
  @ApiTooManyRequestsResponse({ description: 'Demasiados intentos' })
  async iniciarSesion(
    @Body() dto: IniciarSesionDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<IniciarSesionResponseDto> {
    const sesion = await this.iniciarSesionUseCase.execute({
      email: dto.email,
      password: dto.password,
    });

    this.establecerCookie(response, sesion.refreshToken);

    return {
      accessToken: sesion.accessToken,
      tokenType: 'Bearer',
      expiresIn: 900,
      usuario: sesion.usuario,
    };
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Renovar la sesión' })
  @ApiOkResponse({
    description: 'Sesión renovada correctamente',
    type: IniciarSesionResponseDto,
  })
  @ApiUnauthorizedResponse({ description: 'Sesión inválida o expirada' })
  async renovarSesion(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<IniciarSesionResponseDto> {
    const refreshToken: unknown = request.cookies?.refresh_token;

    if (typeof refreshToken !== 'string' || refreshToken.length === 0) {
      this.limpiarCookie(response);
      throw new UnauthorizedException('Sesión inválida o expirada');
    }

    try {
      const sesion = await this.renovarSesionUseCase.execute(refreshToken);

      this.establecerCookie(response, sesion.refreshToken);

      return {
        accessToken: sesion.accessToken,
        tokenType: 'Bearer',
        expiresIn: 900,
        usuario: sesion.usuario,
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        this.limpiarCookie(response);
      }

      throw error;
    }
  }
  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Cerrar sesión' })
  @ApiNoContentResponse({ description: 'Sesión cerrada correctamente' })
  async cerrarSesion(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    const refreshToken: unknown = request.cookies?.refresh_token;

    await this.cerrarSesionUseCase.execute(
      typeof refreshToken === 'string' ? refreshToken : undefined,
    );

    this.limpiarCookie(response);
  }

  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtener el usuario autenticado' })
  @ApiOkResponse({
    description: 'Información del usuario actual',
    type: UsuarioSesionResponseDto,
  })
  obtenerUsuarioActual(
    @UsuarioActual() usuario: UsuarioAutenticado,
  ): Promise<UsuarioSesionResponseDto> {
    return this.obtenerUsuarioActualUseCase.execute(usuario.id);
  }
  private establecerCookie(response: Response, token: string): void {
    response.cookie('refresh_token', token, {
      httpOnly: true,
      secure: this.esProduccion(),
      sameSite: 'lax',
      path: '/api/auth',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
  }

  private limpiarCookie(response: Response): void {
    response.clearCookie('refresh_token', {
      httpOnly: true,
      secure: this.esProduccion(),
      sameSite: 'lax',
      path: '/api/auth',
    });
  }

  private esProduccion(): boolean {
    return this.config.get('NODE_ENV', { infer: true }) === Entorno.Production;
  }
}
