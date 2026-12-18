// Crea el administrador inicial con ADMIN_EMAIL y ADMIN_PASSWORD (issue #4, punto 7).
// Es idempotente: si ya existe un usuario con ese correo, no hace nada.
// Local: `npm run seed:admin` · Producción: `docker compose exec backend node dist/seed/admin.js`
// (en producción no hay TypeScript: por eso vive en src/ y se compila con el resto).
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';

import { AppModule } from '../app.module';
import type { VariablesDeEntorno } from '../shared/config/env.validation';
import {
  USUARIO_REPOSITORY,
  type UsuarioRepositoryPort,
} from '../modules/usuarios/application/ports/usuario-repository.port';
import {
  PASSWORD_HASHER,
  type PasswordHasherPort,
} from '../modules/auth/application/ports/password-hasher.port';

const logger = new Logger('SeedAdmin');

async function crearAdmin(): Promise<void> {
  // Contexto de Nest sin servidor HTTP: reutiliza la validación del .env, el repositorio y el hasher.
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn', 'log'],
  });

  try {
    const config = app.get<ConfigService<VariablesDeEntorno, true>>(ConfigService);
    const email = config.get('ADMIN_EMAIL', { infer: true }).trim().toLowerCase();

    const usuarios = app.get<UsuarioRepositoryPort>(USUARIO_REPOSITORY, { strict: false });
    const existente = await usuarios.buscarPorEmail(email);

    if (existente) {
      if (existente.rol !== 'admin') {
        logger.warn(`Ya existe un usuario con ${email}, pero no es admin: no se modifica.`);
      } else {
        logger.log(`El admin ${email} ya existe: no se hace nada.`);
      }
      return;
    }

    const hasher = app.get<PasswordHasherPort>(PASSWORD_HASHER, { strict: false });
    await usuarios.crear({
      nombre: 'Administrador',
      email,
      passwordHash: await hasher.hash(config.get('ADMIN_PASSWORD', { infer: true })),
      rol: 'admin',
    });

    logger.log(`Admin ${email} creado.`);
  } finally {
    await app.close();
  }
}

crearAdmin().catch((error: unknown) => {
  logger.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
