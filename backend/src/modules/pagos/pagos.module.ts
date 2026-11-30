import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReservasModule } from '../reservas/reservas.module';
import { ESTRATEGIAS_PAGO } from './estrategias/estrategia-pago';
import { NequiEstrategia } from './estrategias/nequi.estrategia';
import { PseEstrategia } from './estrategias/pse.estrategia';
import { TarjetaEstrategia } from './estrategias/tarjeta.estrategia';
import { Pago } from './pago.entity';
import { PagosController } from './pagos.controller';
import { PagosService } from './pagos.service';

@Module({
  imports: [TypeOrmModule.forFeature([Pago]), ReservasModule],
  controllers: [PagosController],
  providers: [
    TarjetaEstrategia,
    PseEstrategia,
    NequiEstrategia,
    {
      provide: ESTRATEGIAS_PAGO,
      useFactory: (...estrategias) => estrategias,
      inject: [TarjetaEstrategia, PseEstrategia, NequiEstrategia],
    },
    PagosService,
  ],
})
export class PagosModule {}
