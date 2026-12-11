// Configuración única de TypeORM. La usan la aplicación (app.module.ts) y la CLI de
// migraciones (data-source.ts), así las dos ven siempre las mismas entidades y migraciones.
import { join } from 'node:path';
import { DataSourceOptions } from 'typeorm';
import { SnakeNamingStrategy } from 'typeorm-naming-strategies';

// Con `npm run start:dev` o la CLI corremos archivos .ts; compilado (dist/) son .js.
const extension = __filename.endsWith('.ts') ? 'ts' : 'js';

export function opcionesTypeorm(databaseUrl: string): DataSourceOptions {
  return {
    type: 'postgres',
    url: databaseUrl,
    // costoPorPersona (código) ↔ costo_por_persona (base de datos), sin escribirlo a mano.
    namingStrategy: new SnakeNamingStrategy(),
    // Usa gen_random_uuid(), que ya viene en PostgreSQL 13+.
    uuidExtension: 'pgcrypto',
    // NUNCA true: el esquema solo cambia con migraciones (convenciones, regla 6).
    synchronize: false,
    migrationsRun: true,
    entities: [join(__dirname, '..', '..', 'modules', '**', `*.entity.${extension}`)],
    migrations: [join(__dirname, 'migrations', `*.${extension}`)],
  };
}
