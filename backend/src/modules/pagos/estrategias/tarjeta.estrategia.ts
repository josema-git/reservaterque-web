import { Injectable } from '@nestjs/common';
import { EstrategiaPago, generarReferencia, ResultadoPago, SolicitudPago } from './estrategia-pago';

/** Número de prueba que la pasarela simulada siempre rechaza (fondos insuficientes). */
export const TARJETA_RECHAZADA = '4000000000000002';

@Injectable()
export class TarjetaEstrategia implements EstrategiaPago {
  readonly metodo = 'TARJETA' as const;

  async procesar({ datos }: SolicitudPago): Promise<ResultadoPago> {
    const numero = (datos.numero ?? '').replace(/\s/g, '');
    const detalle = `Tarjeta terminada en ${numero.slice(-4)}`;

    if (!TarjetaEstrategia.pasaLuhn(numero)) {
      return { aprobado: false, referencia: generarReferencia('TC'), detalle, motivo: 'número de tarjeta inválido' };
    }
    if (TarjetaEstrategia.vencida(datos.vencimiento ?? '')) {
      return { aprobado: false, referencia: generarReferencia('TC'), detalle, motivo: 'la tarjeta está vencida' };
    }
    if (numero === TARJETA_RECHAZADA) {
      return { aprobado: false, referencia: generarReferencia('TC'), detalle, motivo: 'fondos insuficientes' };
    }
    return { aprobado: true, referencia: generarReferencia('TC'), detalle };
  }

  /** Algoritmo de Luhn: detecta errores de digitación antes de molestar a la pasarela. */
  static pasaLuhn(numero: string): boolean {
    if (!/^\d{13,19}$/.test(numero)) return false;
    let suma = 0;
    let doblar = false;
    for (let i = numero.length - 1; i >= 0; i--) {
      let d = Number(numero[i]);
      if (doblar) {
        d *= 2;
        if (d > 9) d -= 9;
      }
      suma += d;
      doblar = !doblar;
    }
    return suma % 10 === 0;
  }

  /** Vencimiento en formato MM/AA; vence al final del mes indicado. */
  static vencida(vencimiento: string, hoy = new Date()): boolean {
    const m = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(vencimiento);
    if (!m) return true;
    const finDeMes = new Date(2000 + Number(m[2]), Number(m[1]), 1);
    return finDeMes <= hoy;
  }
}
