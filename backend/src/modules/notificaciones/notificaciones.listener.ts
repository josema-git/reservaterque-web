import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EVENTOS_RESERVA, EventoReserva } from '../reservas/reservas.events';
import { Notificacion } from './notificacion.entity';

/**
 * Patrón Observador: escucha eventos de reserva sin que el módulo de reservas
 * sepa que existe. Un error aquí se registra pero no revierte la reserva.
 */
@Injectable()
export class NotificacionesListener {
  private readonly logger = new Logger(NotificacionesListener.name);

  constructor(@InjectRepository(Notificacion) private readonly repo: Repository<Notificacion>) {}

  @OnEvent(EVENTOS_RESERVA.CONFIRMADA, { async: true })
  async alConfirmar(e: EventoReserva) {
    await this.registrar(
      e,
      `Reserva ${e.codigo} confirmada`,
      `Hola ${e.nombreCliente}, tu reserva de ${e.servicio} para ${e.mascota} el ${e.fecha} quedó confirmada. Gracias por confiar en Terque.`,
    );
  }

  @OnEvent(EVENTOS_RESERVA.CANCELADA, { async: true })
  async alCancelar(e: EventoReserva) {
    await this.registrar(
      e,
      `Reserva ${e.codigo} cancelada`,
      `Hola ${e.nombreCliente}, la reserva de ${e.servicio} para ${e.mascota} del ${e.fecha} fue cancelada y el cupo se liberó.`,
    );
  }

  private async registrar(e: EventoReserva, asunto: string, mensaje: string) {
    try {
      await this.repo.save(this.repo.create({ destinatario: e.email, asunto, mensaje, codigoReserva: e.codigo }));
      this.logger.log(`Notificación para ${e.email}: ${asunto}`);
    } catch (error) {
      this.logger.error(`No se pudo notificar ${e.codigo}: ${(error as Error).message}`);
    }
  }
}
