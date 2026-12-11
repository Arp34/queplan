// Valida las variables de entorno al arrancar: si falta una o tiene un valor inválido,
// la aplicación NO arranca y el error dice cuál es. Así no se descubre en producción.
// Cada issue que necesite una variable nueva la agrega aquí y en el .env.example.
import { plainToInstance } from 'class-transformer';
import { IsEnum, IsInt, IsUrl, Matches, Max, Min, validateSync } from 'class-validator';

export enum Entorno {
  Development = 'development',
  Production = 'production',
  Test = 'test',
}

export class VariablesDeEntorno {
  @IsEnum(Entorno)
  NODE_ENV: Entorno = Entorno.Development;

  @IsInt()
  @Min(1)
  @Max(65535)
  PORT: number = 3000;

  @Matches(/^postgres(ql)?:\/\/.+/, {
    message:
      'DATABASE_URL debe ser una URL de PostgreSQL (postgres://usuario:clave@host:puerto/base)',
  })
  DATABASE_URL!: string;

  @IsUrl({ require_tld: false, protocols: ['http', 'https'], require_protocol: true })
  FRONTEND_URL!: string;
}

export function validarEntorno(config: Record<string, unknown>): VariablesDeEntorno {
  const variables = plainToInstance(VariablesDeEntorno, config, {
    enableImplicitConversion: true,
  });
  const errores = validateSync(variables, { skipMissingProperties: false });

  if (errores.length > 0) {
    const detalle = errores
      .map((e) => `- ${e.property}: ${Object.values(e.constraints ?? {}).join(', ')}`)
      .join('\n');
    throw new Error(`Variables de entorno inválidas o faltantes:\n${detalle}`);
  }
  return variables;
}
