import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp, setupSwagger } from './app.setup';
import { VariablesDeEntorno } from './shared/config/env.validation';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const config = app.get<ConfigService<VariablesDeEntorno, true>>(ConfigService);

  configureApp(app, config.get('FRONTEND_URL', { infer: true }));
  setupSwagger(app);
  // Cierra bien las conexiones a la base de datos cuando Docker detiene el contenedor.
  app.enableShutdownHooks();

  await app.listen(config.get('PORT', { infer: true }));
}

void bootstrap();
