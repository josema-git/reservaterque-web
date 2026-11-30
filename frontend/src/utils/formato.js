const pesos = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
const diaLargo = new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const diaCorto = new Intl.DateTimeFormat('es-CO', { weekday: 'short', day: 'numeric', timeZone: 'UTC' });

export const formatearPesos = (valor) => pesos.format(valor);
// Las fechas vienen como AAAA-MM-DD; se interpretan en UTC para que no "retrocedan" un día.
export const formatearFecha = (iso) => diaLargo.format(new Date(`${iso}T00:00:00Z`));
export const capitalizar = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);
export const formatearFechaCorta = (iso) => diaCorto.format(new Date(`${iso}T00:00:00Z`));

export function rangoFechas(dias) {
  const hoy = new Date(Date.now() - 5 * 3600 * 1000); // hora de Colombia
  const fin = new Date(hoy);
  fin.setUTCDate(fin.getUTCDate() + dias);
  return { desde: hoy.toISOString().slice(0, 10), hasta: fin.toISOString().slice(0, 10) };
}

export const ETIQUETAS_ESTADO = {
  PENDIENTE_PAGO: 'Pendiente de pago',
  PAGADA: 'Pagada',
  CONFIRMADA: 'Confirmada',
  EN_CURSO: 'En curso',
  COMPLETADA: 'Completada',
  CANCELADA: 'Cancelada',
};

export const ETIQUETAS_ACCION = { INICIAR: 'Iniciar servicio', COMPLETAR: 'Marcar completado', CANCELAR: 'Cancelar' };
