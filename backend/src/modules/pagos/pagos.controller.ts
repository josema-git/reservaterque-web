import { Body, Controller, Get, HttpCode, Param, ParseIntPipe, Post } from '@nestjs/common';
import { ApiConflictResponse, ApiOkResponse, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { PagarReservaDto } from './dto/pagar-reserva.dto';
import { Pago } from './pago.entity';
import { PagosService } from './pagos.service';

@ApiTags('Pagos')
@Controller('reservas/:id/pagos')
export class PagosController {
  constructor(private readonly pagos: PagosService) {}

  @Post()
  @HttpCode(200)
  @ApiOperation({ summary: 'Paga la reserva; si se aprueba, queda CONFIRMADA automáticamente' })
  @ApiResponse({ status: 402, description: 'La pasarela rechazó el pago' })
  @ApiConflictResponse({ description: 'La reserva no está pendiente de pago' })
  pagar(@Param('id', ParseIntPipe) id: number, @Body() dto: PagarReservaDto) {
    return this.pagos.pagar(id, dto);
  }

  @Get()
  @ApiOkResponse({ type: [Pago], description: 'Intentos de pago de la reserva' })
  historial(@Param('id', ParseIntPipe) id: number) {
    return this.pagos.historial(id);
  }
}
