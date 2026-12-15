import { plainToInstance } from 'class-transformer';
import {
  IsEmail,
  IsEnum,
  IsInt,
  IsString,
  IsUrl,
  Matches,
  Max,
  Min,
  MinLength,
  validateSync,
} from 'class-validator';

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

  @IsString()
  @MinLength(32, {
    message: 'JWT_ACCESS_SECRET debe tener al menos 32 caracteres',
  })
  JWT_ACCESS_SECRET!: string;

  @IsString()
  @MinLength(32, {
    message: 'JWT_REFRESH_SECRET debe tener al menos 32 caracteres',
  })
  JWT_REFRESH_SECRET!: string;

  @IsEmail(
    {},
    {
      message: 'ADMIN_EMAIL debe ser un correo electrónico válido',
    },
  )
  ADMIN_EMAIL!: string;

  @IsString()
  @Matches(/^(?=.*[A-Za-z])(?=.*\d).{8,}$/, {
    message: 'ADMIN_PASSWORD debe tener al menos 8 caracteres, una letra y un número',
  })
  ADMIN_PASSWORD!: string;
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

  if (variables.JWT_ACCESS_SECRET === variables.JWT_REFRESH_SECRET) {
    throw new Error('JWT_ACCESS_SECRET y JWT_REFRESH_SECRET deben ser diferentes');
  }

  return variables;
}
