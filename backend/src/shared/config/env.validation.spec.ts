import { Entorno, validarEntorno } from './env.validation';

describe('validarEntorno', () => {
  const minimas = {
    DATABASE_URL: 'postgres://queplan:clave@localhost:5432/queplan',
    FRONTEND_URL: 'http://localhost:5173',
  };

  it('acepta las variables mínimas y completa los valores por defecto', () => {
    const variables = validarEntorno(minimas);
    expect(variables.PORT).toBe(3000);
    expect(variables.NODE_ENV).toBe(Entorno.Development);
  });

  it('convierte PORT de texto a número', () => {
    expect(validarEntorno({ ...minimas, PORT: '8080' }).PORT).toBe(8080);
  });

  it('no arranca si falta DATABASE_URL y dice cuál falta', () => {
    expect(() => validarEntorno({ FRONTEND_URL: minimas.FRONTEND_URL })).toThrow(/DATABASE_URL/);
  });

  it('rechaza una DATABASE_URL que no es de PostgreSQL', () => {
    expect(() => validarEntorno({ ...minimas, DATABASE_URL: 'mysql://x' })).toThrow(/DATABASE_URL/);
  });
});
