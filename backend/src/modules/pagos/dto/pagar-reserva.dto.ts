import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsObject, IsOptional } from 'class-validator';
import { METODOS_PAGO, MetodoPago } from '../estrategias/estrategia-pago';

export class PagarReservaDto {
  @ApiProperty({ enum: METODOS_PAGO })
  @IsIn(METODOS_PAGO, { message: `metodo debe ser uno de: ${METODOS_PAGO.join(', ')}` })
  metodo!: MetodoPago;

  @ApiPropertyOptional({
    description: 'TARJETA: { numero, vencimiento (MM/AA) } · PSE: { banco } · NEQUI: { celular }',
    example: { numero: '4242424242424242', vencimiento: '12/30' },
  })
  @IsOptional()
  @IsObject()
  datos?: Record<string, string>;
}
