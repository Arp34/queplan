import { Entorno, ModoRanking, validarEntorno } from './env.validation';

describe('validarEntorno', () => {
  const minimas = {
    DATABASE_URL: 'postgres://queplan:clave@localhost:5432/queplan',
    FRONTEND_URL: 'http://localhost:5173',
    RANKING_API_KEY: 'clave-de-prueba',
  };
  // Como si RANKING_API_KEY no estuviera en el .env.
  const sinClave = { ...minimas, RANKING_API_KEY: undefined };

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

  it('por defecto llama a C# en localhost:8080 (modo http)', () => {
    const variables = validarEntorno(minimas);
    expect(variables.RANKING_MODE).toBe(ModoRanking.Http);
    expect(variables.RANKING_URL).toBe('http://localhost:8080');
  });

  it('en modo http no arranca sin RANKING_API_KEY', () => {
    expect(() => validarEntorno(sinClave)).toThrow(/RANKING_API_KEY/);
  });

  it('en modo local no pide RANKING_API_KEY', () => {
    expect(validarEntorno({ ...sinClave, RANKING_MODE: 'local' }).RANKING_MODE).toBe(
      ModoRanking.Local,
    );
  });

  it('rechaza un RANKING_MODE desconocido', () => {
    expect(() => validarEntorno({ ...minimas, RANKING_MODE: 'remoto' })).toThrow(/RANKING_MODE/);
  });

  it('rechaza una DATABASE_URL que no es de PostgreSQL', () => {
    expect(() => validarEntorno({ ...minimas, DATABASE_URL: 'mysql://x' })).toThrow(/DATABASE_URL/);
  });
});
