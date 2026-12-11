// Prueba HTTP real (con supertest) de la configuración común: prefijo /api, ValidationPipe
// y filtro de errores. Usa un controller de prueba, así no necesita base de datos.
import { Controller, Get, INestApplication, NotFoundException, Query } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types';
import { configureApp } from '../../app.setup';
import { paginate, PaginationQueryDto } from '../pagination/pagination';
import { RespuestaDeError } from './global-exception.filter';

@Controller('prueba')
class PruebaController {
  @Get('lista')
  lista(@Query() query: PaginationQueryDto) {
    return paginate(['a', 'b'], 30, query);
  }

  @Get('no-existe')
  noExiste() {
    throw new NotFoundException('El plan no existe');
  }

  @Get('explota')
  explota() {
    throw new Error('detalle interno que el cliente NO debe ver');
  }
}

describe('Formato de errores y validación', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const modulo = await Test.createTestingModule({ controllers: [PruebaController] }).compile();
    app = modulo.createNestApplication({ logger: false });
    configureApp(app, 'http://localhost:5173');
    await app.init();
  });

  afterAll(() => app.close());

  it('pagina con los valores por defecto', async () => {
    const res = await request(app.getHttpServer()).get('/api/prueba/lista').expect(200);
    expect(res.body).toEqual({
      data: ['a', 'b'],
      meta: { page: 1, limit: 12, total: 30, totalPages: 3 },
    });
  });

  it('un dato inválido responde 400 con el formato estándar y mensajes en español', async () => {
    const res = await request(app.getHttpServer()).get('/api/prueba/lista?limit=500').expect(400);
    const cuerpo = res.body as RespuestaDeError;
    expect(cuerpo).toEqual({
      statusCode: 400,
      error: 'Bad Request',
      message: ['limit no puede ser mayor que 50'],
      path: '/api/prueba/lista?limit=500',
      timestamp: expect.any(String) as string,
    });
  });

  it('un campo no declarado en el DTO responde 400', async () => {
    const res = await request(app.getHttpServer()).get('/api/prueba/lista?hack=1').expect(400);
    expect((res.body as RespuestaDeError).message).toEqual(['El campo hack no está permitido']);
  });

  it('una excepción de NestJS conserva su código y su mensaje', async () => {
    const res = await request(app.getHttpServer()).get('/api/prueba/no-existe').expect(404);
    const cuerpo = res.body as RespuestaDeError;
    expect(cuerpo.error).toBe('Not Found');
    expect(cuerpo.message).toEqual(['El plan no existe']);
  });

  it('un error inesperado responde 500 sin mostrar detalles internos', async () => {
    const res = await request(app.getHttpServer()).get('/api/prueba/explota').expect(500);
    const cuerpo = res.body as RespuestaDeError;
    expect(cuerpo.error).toBe('Internal Server Error');
    expect(JSON.stringify(cuerpo)).not.toContain('detalle interno');
  });
});
