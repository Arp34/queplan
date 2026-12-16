// GET /api/health: lo usan Docker y el servidor para saber si la API está viva.
// El issue #17 le agrega el estado del servicio C#.
import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/decorators/public.decorator';

// Pública: Docker y Caddy la consultan sin token (si pidiera token, el contenedor quedaría «unhealthy»).
@Public()
@ApiTags('health')
@Controller('health')
export class HealthController {
  @Get()
  @ApiOkResponse({ schema: { example: { status: 'ok' } } })
  check(): { status: 'ok' } {
    return { status: 'ok' };
  }
}
