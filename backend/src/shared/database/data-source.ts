// Punto de entrada SOLO para la CLI de TypeORM (npm run migration:*). La aplicación no lo usa.
// Lee DATABASE_URL del archivo backend/.env (si existe) o del entorno.
import { existsSync } from 'node:fs';
import { DataSource } from 'typeorm';
import { opcionesTypeorm } from './typeorm.options';

if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('Falta DATABASE_URL: copia backend/.env.example como backend/.env');
}

export default new DataSource(opcionesTypeorm(databaseUrl));
