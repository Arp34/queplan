// PRESENTACIÓN / CONTROLLER: recibe la petición HTTP, la valida con un DTO y llama a UN caso de uso.
// Cero lógica de negocio aquí (convenciones, regla 1).
import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ListarCatalogoUseCase } from '../../application/use-cases/listar-catalogo.use-case';
import { CatalogoItemResponseDto } from '../dto/catalogo-item.response.dto';
import { Public } from '../../../../shared/auth/decorators/public.decorator';

// Públicos: el feed y los filtros los usan visitantes sin sesión (reglas de negocio, sección 2).
@Public()
@ApiTags('catalogos')
@Controller()
export class CatalogosController {
  constructor(private readonly listarCatalogo: ListarCatalogoUseCase) {}

  @Get('categorias')
  @ApiOperation({ summary: 'Lista las categorías de planes' })
  @ApiOkResponse({ type: CatalogoItemResponseDto, isArray: true })
  categorias(): Promise<CatalogoItemResponseDto[]> {
    return this.listarCatalogo.execute('categorias');
  }

  @Get('zonas')
  @ApiOperation({ summary: 'Lista las zonas de Barranquilla y su área metropolitana' })
  @ApiOkResponse({ type: CatalogoItemResponseDto, isArray: true })
  zonas(): Promise<CatalogoItemResponseDto[]> {
    return this.listarCatalogo.execute('zonas');
  }

  @Get('ideal-para')
  @ApiOperation({ summary: 'Lista para quién es ideal un plan (pareja, amigos…)' })
  @ApiOkResponse({ type: CatalogoItemResponseDto, isArray: true })
  idealPara(): Promise<CatalogoItemResponseDto[]> {
    return this.listarCatalogo.execute('ideal-para');
  }
}
