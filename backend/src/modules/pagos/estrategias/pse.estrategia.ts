import { Injectable } from '@nestjs/common';
import { EstrategiaPago, generarReferencia, ResultadoPago, SolicitudPago } from './estrategia-pago';

export const BANCOS_PSE = ['Bancolombia', 'Davivienda', 'Banco de Bogotá', 'BBVA', 'Banco Caja Social'];

@Injectable()
export class PseEstrategia implements EstrategiaPago {
  readonly metodo = 'PSE' as const;

  async procesar({ datos }: SolicitudPago): Promise<ResultadoPago> {
    const banco = datos.banco ?? '';
    if (!BANCOS_PSE.includes(banco)) {
      return { aprobado: false, referencia: generarReferencia('PSE'), detalle: banco, motivo: 'banco no disponible en PSE' };
    }
    return { aprobado: true, referencia: generarReferencia('PSE'), detalle: `PSE · ${banco}` };
  }
}
