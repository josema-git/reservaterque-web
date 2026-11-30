import { Reserva } from './reserva.entity';

export const EVENTOS_RESERVA = {
  CREADA: 'reserva.creada',
  CONFIRMADA: 'reserva.confirmada',
  CANCELADA: 'reserva.cancelada',
} as const;

/** Datos mínimos que viajan con el evento; los suscriptores no reciben la entidad completa. */
export class EventoReserva {
  constructor(
    readonly codigo: string,
    readonly email: string,
    readonly nombreCliente: string,
    readonly mascota: string,
    readonly servicio: string,
    readonly fecha: string,
  ) {}

  static desde(r: Reserva): EventoReserva {
    return new EventoReserva(
      r.codigo,
      r.cliente.email,
      r.cliente.nombre,
      r.mascota.nombre,
      r.disponibilidad.servicio.nombre,
      r.disponibilidad.fecha,
    );
  }
}
