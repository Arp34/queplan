// CONTROLLER del feed público. Va en su propio archivo para no chocar con
// `planes.controller.ts` (crear, ver y editar planes, issue #13): los dos comparten la ruta
// /api/planes, y NestJS junta los dos controllers sin problema.
import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../shared/auth/decorators/public.decorator';
import { BusquedaPlanesService } from './busqueda-planes.service';
import { BuscarPlanesQueryDto } from './dto/buscar-planes.query.dto';
import { PaginaTarjetasResponseDto } from './dto/tarjeta-plan.response.dto';

@ApiTags('planes')
@Controller('planes')
export class BusquedaPlanesController {
  constructor(private readonly busqueda: BusquedaPlanesService) {}

  // Público: los visitantes ven el feed sin cuenta (reglas de negocio, sección 2).
  @Public()
  @Get()
  @ApiOperation({
    summary: 'Feed: planes publicados con filtros, ordenados por ranking',
    description: 'Los filtros se combinan. Orden: puntaje (mayor primero) y luego los más nuevos.',
  })
  @ApiOkResponse({ type: PaginaTarjetasResponseDto })
  buscar(@Query() query: BuscarPlanesQueryDto): Promise<PaginaTarjetasResponseDto> {
    const { page, limit, ...filtros } = query;
    return this.busqueda.buscar(filtros, { page, limit });
  }
}
