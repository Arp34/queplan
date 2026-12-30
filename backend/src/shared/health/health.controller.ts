// GET /api/health: lo usan Docker y el servidor para saber si la API está viva.
// Siempre responde 200 mientras la API viva: si C# está caído, la API sigue funcionando con el
// cálculo local, así que solo se informa en `ranking` (issue #17).
import { Controller, Get, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/decorators/public.decorator';
import {
  SERVICIO_CALCULO_PORT,
  type ServicioCalculoPort,
} from '../../modules/ranking/application/ports/servicio-calculo.port';
import { ModoRanking, VariablesDeEntorno } from '../config/env.validation';

export type EstadoRanking = 'ok' | 'caido' | 'local';

// Pública: Docker y Caddy la consultan sin token (si pidiera token, el contenedor quedaría «unhealthy»).
@Public()
@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(
    @Inject(SERVICIO_CALCULO_PORT) private readonly servicioCalculo: ServicioCalculoPort,
    private readonly config: ConfigService<VariablesDeEntorno, true>,
  ) {}

  @Get()
  @ApiOkResponse({ schema: { example: { status: 'ok', ranking: 'ok' } } })
  async check(): Promise<{ status: 'ok'; ranking: EstadoRanking }> {
    // local = no se usa C# (RANKING_MODE=local), así que no se le pregunta.
    if (this.config.get('RANKING_MODE', { infer: true }) === ModoRanking.Local) {
      return { status: 'ok', ranking: 'local' };
    }
    const disponible = await this.servicioCalculo.estaDisponible();
    return { status: 'ok', ranking: disponible ? 'ok' : 'caido' };
  }
}
