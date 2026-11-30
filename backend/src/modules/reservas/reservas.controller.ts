import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { CambiarEstadoDto } from './dto/cambiar-estado.dto';
import { CrearReservaDto } from './dto/crear-reserva.dto';
import { FiltroReservasDto } from './dto/filtro-reservas.dto';
import { Reserva } from './reserva.entity';
import { ReservasService } from './reservas.service';

@ApiTags('Reservas')
@Controller('reservas')
export class ReservasController {
  constructor(private readonly reservas: ReservasService) {}

  @Post()
  @ApiOperation({ summary: 'Reserva un cupo; queda en PENDIENTE_PAGO' })
  @ApiCreatedResponse({ type: Reserva })
  @ApiBadRequestResponse({ description: 'Datos del cliente o de la mascota inválidos' })
  @ApiConflictResponse({ description: 'El cupo se agotó (evita la doble asignación)' })
  crear(@Body() dto: CrearReservaDto) {
    return this.reservas.crear(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lista reservas; filtra por correo del cliente o por estado' })
  @ApiOkResponse({ type: [Reserva] })
  listar(@Query() filtro: FiltroReservasDto) {
    return this.reservas.listar(filtro);
  }

  @Get(':id')
  @ApiOkResponse({ type: Reserva })
  @ApiNotFoundResponse()
  obtener(@Param('id', ParseIntPipe) id: number) {
    return this.reservas.obtener(id);
  }

  @Patch(':id/estado')
  @ApiOperation({ summary: 'Iniciar, completar o cancelar una reserva (panel administrativo)' })
  @ApiOkResponse({ type: Reserva })
  @ApiConflictResponse({ description: 'La transición no es válida para el estado actual' })
  cambiarEstado(@Param('id', ParseIntPipe) id: number, @Body() dto: CambiarEstadoDto) {
    return this.reservas.aplicarAccion(id, dto.accion);
  }
}
