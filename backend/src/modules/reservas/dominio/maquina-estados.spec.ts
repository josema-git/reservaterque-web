import { TransicionInvalidaError } from '../../../common/errors/dominio.errors';
import { accionesDisponibles, EstadoReserva, liberaCupo, transicionar } from './maquina-estados';

describe('Máquina de estados de la reserva', () => {
  it('recorre el flujo feliz completo', () => {
    let estado = EstadoReserva.PENDIENTE_PAGO;
    estado = transicionar(estado, 'PAGAR');
    estado = transicionar(estado, 'CONFIRMAR');
    estado = transicionar(estado, 'INICIAR');
    estado = transicionar(estado, 'COMPLETAR');
    expect(estado).toBe(EstadoReserva.COMPLETADA);
  });

  it('impide confirmar una reserva que no se ha pagado', () => {
    expect(() => transicionar(EstadoReserva.PENDIENTE_PAGO, 'CONFIRMAR')).toThrow(TransicionInvalidaError);
  });

  it('impide cancelar un servicio que ya está en curso', () => {
    expect(() => transicionar(EstadoReserva.EN_CURSO, 'CANCELAR')).toThrow(TransicionInvalidaError);
  });

  it('no ofrece acciones en estados finales', () => {
    expect(accionesDisponibles(EstadoReserva.COMPLETADA)).toEqual([]);
    expect(accionesDisponibles(EstadoReserva.CANCELADA)).toEqual([]);
  });

  it('libera el cupo solo al cancelar', () => {
    expect(liberaCupo(EstadoReserva.CONFIRMADA, EstadoReserva.CANCELADA)).toBe(true);
    expect(liberaCupo(EstadoReserva.EN_CURSO, EstadoReserva.COMPLETADA)).toBe(false);
  });
});
