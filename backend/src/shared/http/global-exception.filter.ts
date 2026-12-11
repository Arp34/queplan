// Filtro global: TODA respuesta de error sale con el mismo formato (convenciones, sección 3):
// { statusCode, error, message: string[], path, timestamp }
// Nadie arma errores a mano: en el código se lanza una excepción de NestJS
// (por ejemplo `throw new NotFoundException('El plan no existe')`) y este filtro le da forma.
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { STATUS_CODES } from 'node:http';

export interface RespuestaDeError {
  statusCode: number;
  error: string;
  message: string[];
  path: string;
  timestamp: string;
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    const statusCode =
      exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;

    const cuerpo: RespuestaDeError = {
      statusCode,
      error: STATUS_CODES[statusCode] ?? 'Error',
      message: this.mensajes(exception),
      path: request.url,
      timestamp: new Date().toISOString(),
    };

    if (statusCode >= 500) {
      // El detalle va al log del servidor, nunca al cliente.
      this.logger.error(exception instanceof Error ? exception.stack : exception);
    }

    response.status(statusCode).json(cuerpo);
  }

  private mensajes(exception: unknown): string[] {
    if (!(exception instanceof HttpException)) {
      return ['Ocurrió un error interno. Intenta de nuevo más tarde.'];
    }
    const respuesta = exception.getResponse();
    if (typeof respuesta === 'string') {
      return [respuesta];
    }
    // ValidationPipe devuelve { message: string[] }; las demás excepciones, { message: string }.
    const { message } = respuesta as { message?: string | string[] };
    if (Array.isArray(message)) {
      return message;
    }
    return [message ?? exception.message];
  }
}
