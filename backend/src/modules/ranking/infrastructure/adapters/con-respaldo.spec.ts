import { Logger } from '@nestjs/common';
import { ModoRanking } from '../../../../shared/config/env.validation';
import { calcularConRespaldo } from './con-respaldo';

describe('calcularConRespaldo', () => {
  const warn = jest.fn();
  const logger = { warn } as unknown as Logger;
  beforeEach(() => jest.clearAllMocks());

  it('si C# responde, usa su resultado y no toca el local', async () => {
    const local = jest.fn();
    const resultado = await calcularConRespaldo({
      modo: ModoRanking.Http,
      que: 'ranking',
      http: () => Promise.resolve('de C#'),
      local,
      logger,
    });
    expect(resultado).toBe('de C#');
    expect(local).not.toHaveBeenCalled();
  });

  it('si C# falla (caído o más de 2 s), usa el local y avisa en el log', async () => {
    const resultado = await calcularConRespaldo({
      modo: ModoRanking.Http,
      que: 'ranking',
      http: () => Promise.reject(new Error('The operation was aborted due to timeout')),
      local: () => Promise.resolve('local'),
      logger,
    });
    expect(resultado).toBe('local');
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('se usa el cálculo local'));
  });

  it('en modo local ni siquiera intenta llamar a C#', async () => {
    const http = jest.fn();
    const resultado = await calcularConRespaldo({
      modo: ModoRanking.Local,
      que: 'ranking',
      http,
      local: () => Promise.resolve('local'),
      logger,
    });
    expect(resultado).toBe('local');
    expect(http).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
  });
});
