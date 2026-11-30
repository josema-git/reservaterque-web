import { Injectable } from '@nestjs/common';
import { EstrategiaPago, generarReferencia, ResultadoPago, SolicitudPago } from './estrategia-pago';

@Injectable()
export class NequiEstrategia implements EstrategiaPago {
  readonly metodo = 'NEQUI' as const;

  async procesar({ datos }: SolicitudPago): Promise<ResultadoPago> {
    const celular = datos.celular ?? '';
    const detalle = `Nequi ${celular.slice(0, 3)}****${celular.slice(-3)}`;
    if (!/^3\d{9}$/.test(celular)) {
      return { aprobado: false, referencia: generarReferencia('NQ'), detalle, motivo: 'celular Nequi inválido' };
    }
    return { aprobado: true, referencia: generarReferencia('NQ'), detalle };
  }
}
