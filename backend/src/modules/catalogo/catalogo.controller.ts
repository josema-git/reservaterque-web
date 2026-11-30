import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { ApiNotFoundResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { CatalogoService } from './catalogo.service';
import { Cuidador } from './cuidador.entity';
import { Servicio } from './servicio.entity';

@ApiTags('Catálogo')
@Controller()
export class CatalogoController {
  constructor(private readonly catalogo: CatalogoService) {}

  @Get('servicios')
  @ApiOkResponse({ type: [Servicio] })
  listarServicios() {
    return this.catalogo.listarServicios();
  }

  @Get('servicios/:id')
  @ApiOkResponse({ type: Servicio })
  @ApiNotFoundResponse({ description: 'El servicio no existe' })
  obtenerServicio(@Param('id', ParseIntPipe) id: number) {
    return this.catalogo.obtenerServicio(id);
  }

  @Get('cuidadores')
  @ApiOkResponse({ type: [Cuidador] })
  listarCuidadores() {
    return this.catalogo.listarCuidadores();
  }
}
