import { Inject, Injectable, Logger } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { PagoRechazadoError } from '../../common/errors/dominio.errors';
import { transicionar } from '../reservas/dominio/maquina-estados';
import { EVENTOS_RESERVA, EventoReserva } from '../reservas/reservas.events';
import { ReservasService } from '../reservas/reservas.service';
import { PagarReservaDto } from './dto/pagar-reserva.dto';
import { ESTRATEGIAS_PAGO, EstrategiaPago, MetodoPago } from './estrategias/estrategia-pago';
import { Pago } from './pago.entity';

@Injectable()
export class PagosService {
  private readonly logger = new Logger(PagosService.name);
  private readonly estrategias: Map<MetodoPago, EstrategiaPago>;

  constructor(
    @Inject(ESTRATEGIAS_PAGO) estrategias: EstrategiaPago[],
    @InjectRepository(Pago) private readonly pagos: Repository<Pago>,
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly reservas: ReservasService,
    private readonly eventos: EventEmitter2,
  ) {
    this.estrategias = new Map(estrategias.map((e) => [e.metodo, e]));
  }

  async pagar(reservaId: number, dto: PagarReservaDto) {
    const reserva = await this.reservas.obtenerEntidad(reservaId);
    transicionar(reserva.estado, 'PAGAR'); // falla rápido si ya estaba pagada o cancelada

    const estrategia = this.estrategias.get(dto.metodo);
    if (!estrategia) throw new PagoRechazadoError(`método ${dto.metodo} no soportado`);

    const resultado = await estrategia.procesar({
      monto: reserva.monto,
      referenciaReserva: reserva.codigo,
      datos: dto.datos ?? {},
    });

    const intento = this.pagos.create({ reserva, metodo: dto.metodo, monto: reserva.monto, ...resultado });

    if (!resultado.aprobado) {
      await this.pagos.save(intento);
      throw new PagoRechazadoError(resultado.motivo ?? 'motivo desconocido');
    }

    await this.dataSource.transaction(async (manager) => {
      await this.reservas.confirmarTrasPago(manager, reserva);
      await manager.getRepository(Pago).save(intento);
    });

    const confirmada = await this.reservas.obtenerEntidad(reservaId);
    this.logger.log(`Reserva ${confirmada.codigo} confirmada con ${resultado.referencia}`);
    // El evento se emite después del commit: si el correo falla, la reserva sigue confirmada.
    this.eventos.emit(EVENTOS_RESERVA.CONFIRMADA, EventoReserva.desde(confirmada));

    return { reserva: this.reservas.presentar(confirmada), pago: { ...intento, reserva: undefined } };
  }

  historial(reservaId: number): Promise<Pago[]> {
    return this.pagos.find({ where: { reserva: { id: reservaId } }, order: { creadoEn: 'DESC' } });
  }
}
