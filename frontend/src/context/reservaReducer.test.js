import { describe, expect, it } from 'vitest';
import { estadoInicial, reservaReducer } from './reservaReducer';

const paseo = { id: 1, nombre: 'Paseo' };
const guarderia = { id: 2, nombre: 'Guardería' };
const cupo = { id: 10, fecha: '2026-12-05' };

describe('reservaReducer', () => {
  it('elegir servicio avanza al paso de fecha', () => {
    const e = reservaReducer(estadoInicial, { tipo: 'ELEGIR_SERVICIO', servicio: paseo });
    expect(e).toMatchObject({ servicio: paseo, paso: 1 });
  });

  it('cambiar de servicio descarta el cupo elegido', () => {
    let e = reservaReducer(estadoInicial, { tipo: 'ELEGIR_SERVICIO', servicio: paseo });
    e = reservaReducer(e, { tipo: 'ELEGIR_CUPO', cupo });
    e = reservaReducer(e, { tipo: 'ELEGIR_SERVICIO', servicio: guarderia });
    expect(e.cupo).toBeNull();
  });

  it('no deja elegir cupo sin servicio', () => {
    expect(reservaReducer(estadoInicial, { tipo: 'ELEGIR_CUPO', cupo })).toBe(estadoInicial);
  });

  it('solo permite navegar hacia atrás', () => {
    let e = reservaReducer(estadoInicial, { tipo: 'ELEGIR_SERVICIO', servicio: paseo });
    expect(reservaReducer(e, { tipo: 'IR_A_PASO', paso: 3 }).paso).toBe(1);
    expect(reservaReducer(e, { tipo: 'IR_A_PASO', paso: 0 }).paso).toBe(0);
  });

  it('con la reserva creada ya no se puede volver a cambiar el cupo', () => {
    const e = { ...estadoInicial, servicio: paseo, cupo, reserva: { id: 1 }, paso: 3 };
    expect(reservaReducer(e, { tipo: 'IR_A_PASO', paso: 1 }).paso).toBe(3);
  });

  it('reiniciar conserva los datos de contacto', () => {
    const e = reservaReducer({ ...estadoInicial, cliente: { nombre: 'Laura', email: 'l@c.co', telefono: '3001234567' }, paso: 3 }, { tipo: 'REINICIAR' });
    expect(e.paso).toBe(0);
    expect(e.cliente.nombre).toBe('Laura');
  });
});
