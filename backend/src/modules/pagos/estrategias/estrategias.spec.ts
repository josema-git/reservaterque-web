import { NequiEstrategia } from './nequi.estrategia';
import { PseEstrategia } from './pse.estrategia';
import { TARJETA_RECHAZADA, TarjetaEstrategia } from './tarjeta.estrategia';

const solicitud = (datos: Record<string, string>) => ({ monto: 45000, referenciaReserva: 'RT-TEST1', datos });

describe('Estrategias de pago', () => {
  const tarjeta = new TarjetaEstrategia();

  it('aprueba una tarjeta válida y solo expone los últimos 4 dígitos', async () => {
    const r = await tarjeta.procesar(solicitud({ numero: '4242 4242 4242 4242', vencimiento: '12/30' }));
    expect(r.aprobado).toBe(true);
    expect(r.detalle).toBe('Tarjeta terminada en 4242');
    expect(r.detalle).not.toContain('4242424242424242');
  });

  it('rechaza un número que no pasa Luhn', async () => {
    const r = await tarjeta.procesar(solicitud({ numero: '4242424242424241', vencimiento: '12/30' }));
    expect(r).toMatchObject({ aprobado: false, motivo: 'número de tarjeta inválido' });
  });

  it('rechaza la tarjeta de prueba sin fondos', async () => {
    const r = await tarjeta.procesar(solicitud({ numero: TARJETA_RECHAZADA, vencimiento: '12/30' }));
    expect(r).toMatchObject({ aprobado: false, motivo: 'fondos insuficientes' });
  });

  it('considera vencida una tarjeta del mes pasado', () => {
    expect(TarjetaEstrategia.vencida('10/26', new Date('2026-11-29'))).toBe(true);
    expect(TarjetaEstrategia.vencida('11/26', new Date('2026-11-29'))).toBe(false);
  });

  it('PSE solo acepta bancos de la lista', async () => {
    expect((await new PseEstrategia().procesar(solicitud({ banco: 'Bancolombia' }))).aprobado).toBe(true);
    expect((await new PseEstrategia().procesar(solicitud({ banco: 'Banco Inventado' }))).aprobado).toBe(false);
  });

  it('Nequi valida el celular y lo enmascara', async () => {
    const r = await new NequiEstrategia().procesar(solicitud({ celular: '3001234567' }));
    expect(r).toMatchObject({ aprobado: true, detalle: 'Nequi 300****567' });
  });
});
