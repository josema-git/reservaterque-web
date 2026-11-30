import { Controller, Get, Param } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { ClientesService } from './clientes.service';
import { Mascota } from './mascota.entity';

@ApiTags('Clientes')
@Controller('clientes')
export class ClientesController {
  constructor(private readonly clientes: ClientesService) {}

  @Get(':email/mascotas')
  @ApiOkResponse({ type: [Mascota], description: 'Fichas de las mascotas del cliente' })
  listarMascotas(@Param('email') email: string) {
    return this.clientes.listarMascotas(email);
  }
}
