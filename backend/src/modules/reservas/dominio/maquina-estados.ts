import { TransicionInvalidaError } from '../../../common/errors/dominio.errors';

export enum EstadoReserva {
  PENDIENTE_PAGO = 'PENDIENTE_PAGO',
  PAGADA = 'PAGADA',
  CONFIRMADA = 'CONFIRMADA',
  EN_CURSO = 'EN_CURSO',
  COMPLETADA = 'COMPLETADA',
  CANCELADA = 'CANCELADA',
}

export type AccionReserva = 'PAGAR' | 'CONFIRMAR' | 'INICIAR' | 'COMPLETAR' | 'CANCELAR';

/**
 * Tabla de transiciones permitidas. Cualquier combinación que no aparezca aquí
 * es ilegal; así se vuelve imposible, por ejemplo, confirmar una reserva sin pago.
 */
const TRANSICIONES: Record<EstadoReserva, Partial<Record<AccionReserva, EstadoReserva>>> = {
  [EstadoReserva.PENDIENTE_PAGO]: { PAGAR: EstadoReserva.PAGADA, CANCELAR: EstadoReserva.CANCELADA },
  [EstadoReserva.PAGADA]: { CONFIRMAR: EstadoReserva.CONFIRMADA, CANCELAR: EstadoReserva.CANCELADA },
  [EstadoReserva.CONFIRMADA]: { INICIAR: EstadoReserva.EN_CURSO, CANCELAR: EstadoReserva.CANCELADA },
  [EstadoReserva.EN_CURSO]: { COMPLETAR: EstadoReserva.COMPLETADA },
  [EstadoReserva.COMPLETADA]: {},
  [EstadoReserva.CANCELADA]: {},
};

const VERBOS: Record<AccionReserva, string> = {
  PAGAR: 'pagar',
  CONFIRMAR: 'confirmar',
  INICIAR: 'iniciar',
  COMPLETAR: 'completar',
  CANCELAR: 'cancelar',
};

export function transicionar(actual: EstadoReserva, accion: AccionReserva): EstadoReserva {
  const siguiente = TRANSICIONES[actual][accion];
  if (!siguiente) throw new TransicionInvalidaError(actual, VERBOS[accion]);
  return siguiente;
}

export function accionesDisponibles(actual: EstadoReserva): AccionReserva[] {
  return Object.keys(TRANSICIONES[actual]) as AccionReserva[];
}

/** Un cupo cancelado debe volver a quedar libre; uno terminado, no. */
export function liberaCupo(desde: EstadoReserva, hacia: EstadoReserva): boolean {
  return hacia === EstadoReserva.CANCELADA && desde !== EstadoReserva.CANCELADA;
}
