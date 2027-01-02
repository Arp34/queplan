// CONTROLLER: recibe la petición HTTP y llama al service. Cero lógica de negocio aquí.
import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../shared/auth/decorators/public.decorator';
import { CatalogosService } from './catalogos.service';
import { CatalogoItemResponseDto } from './dto/catalogo-item.response.dto';

// Públicos: el feed y los filtros los usan visitantes sin sesión (reglas de negocio, sección 2).
@Public()
@ApiTags('catalogos')
@Controller()
export class CatalogosController {
  constructor(private readonly catalogos: CatalogosService) {}

  @Get('categorias')
  @ApiOperation({ summary: 'Lista las categorías de planes' })
  @ApiOkResponse({ type: CatalogoItemResponseDto, isArray: true })
  categorias(): Promise<CatalogoItemResponseDto[]> {
    return this.catalogos.listar('categorias');
  }

  @Get('zonas')
  @ApiOperation({ summary: 'Lista las zonas de Barranquilla y su área metropolitana' })
  @ApiOkResponse({ type: CatalogoItemResponseDto, isArray: true })
  zonas(): Promise<CatalogoItemResponseDto[]> {
    return this.catalogos.listar('zonas');
  }

  @Get('ideal-para')
  @ApiOperation({ summary: 'Lista para quién es ideal un plan (pareja, amigos…)' })
  @ApiOkResponse({ type: CatalogoItemResponseDto, isArray: true })
  idealPara(): Promise<CatalogoItemResponseDto[]> {
    return this.catalogos.listar('ideal-para');
  }
}
