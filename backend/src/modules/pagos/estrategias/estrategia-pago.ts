export type MetodoPago = 'TARJETA' | 'PSE' | 'NEQUI';
export const METODOS_PAGO: MetodoPago[] = ['TARJETA', 'PSE', 'NEQUI'];

export interface SolicitudPago {
  monto: number;
  referenciaReserva: string;
  datos: Record<string, string>;
}

export interface ResultadoPago {
  aprobado: boolean;
  referencia: string;
  /** Dato no sensible para mostrar (últimos dígitos, banco, celular enmascarado). */
  detalle: string;
  motivo?: string;
}

/**
 * Patrón Estrategia: cada medio de pago sabe procesarse a sí mismo.
 * Cambiar de pasarela (Wompi, Mercado Pago…) es agregar una clase, no reescribir el servicio.
 */
export interface EstrategiaPago {
  readonly metodo: MetodoPago;
  procesar(solicitud: SolicitudPago): Promise<ResultadoPago>;
}

export const ESTRATEGIAS_PAGO = Symbol('ESTRATEGIAS_PAGO');

export function generarReferencia(prefijo: string): string {
  return `${prefijo}-${Date.now().toString(36).toUpperCase()}`;
}
