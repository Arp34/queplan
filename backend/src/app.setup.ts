// Configuración HTTP común. La usan main.ts y los tests, para que los tests prueben
// exactamente lo mismo que corre en producción (prefijo, validación, errores, seguridad).
import {
  BadRequestException,
  INestApplication,
  ValidationError,
  ValidationPipe,
} from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { GlobalExceptionFilter } from './shared/http/global-exception.filter';
import cookieParser from 'cookie-parser';

export function configureApp(app: INestApplication, frontendUrl: string): void {
  app.setGlobalPrefix('api');
  app.use(helmet());
  app.use(cookieParser());
  // Solo el frontend puede llamar a la API desde el navegador; `credentials` permite la cookie de sesión.
  app.enableCors({ origin: frontendUrl, credentials: true });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // quita los campos que el DTO no declara
      forbidNonWhitelisted: true, // …y responde 400 si llegan
      transform: true, // convierte el body y la query en instancias del DTO (con sus tipos)
      exceptionFactory: (errores) => new BadRequestException(errores.flatMap(mensajesDe)),
    }),
  );
  app.useGlobalFilters(new GlobalExceptionFilter());
}

// Junta los mensajes de un error de validación (y de sus objetos anidados) en un arreglo plano.
// El de «campo no permitido» lo trae class-validator en inglés: aquí se traduce.
function mensajesDe(error: ValidationError): string[] {
  const propios = Object.entries(error.constraints ?? {}).map(([regla, mensaje]) =>
    regla === 'whitelistValidation' ? `El campo ${error.property} no está permitido` : mensaje,
  );
  return [...propios, ...(error.children ?? []).flatMap(mensajesDe)];
}

export function setupSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('QuéPlan API')
    .setDescription('API de QuéPlan: planes y experiencias en Barranquilla')
    .setVersion('0.1.0')
    .build();
  SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, config));
}
