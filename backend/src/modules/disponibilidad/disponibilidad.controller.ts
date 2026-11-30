import { Controller, Get, Query } from '@nestjs/common';
import { ApiBadRequestResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { ConsultaDisponibilidadDto } from './consulta-disponibilidad.dto';
import { Disponibilidad } from './disponibilidad.entity';
import { DisponibilidadService } from './disponibilidad.service';

@ApiTags('Disponibilidad')
@Controller('disponibilidad')
export class DisponibilidadController {
  constructor(private readonly disponibilidad: DisponibilidadService) {}

  @Get()
  @ApiOkResponse({ type: [Disponibilidad] })
  @ApiBadRequestResponse({ description: 'Parámetros inválidos' })
  listar(@Query() consulta: ConsultaDisponibilidadDto) {
    return this.disponibilidad.listar(consulta);
  }
}
