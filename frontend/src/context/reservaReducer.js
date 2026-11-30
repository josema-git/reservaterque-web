export const PASOS = ['Servicio', 'Fecha y cuidador', 'Tu mascota', 'Pago'];

export const estadoInicial = {
  paso: 0,
  servicio: null,
  cupo: null,
  cliente: { nombre: '', email: '', telefono: '' },
  mascota: { nombre: '', especie: 'PERRO', raza: '', notas: '' },
  indicaciones: '',
  reserva: null,
};

/**
 * Reducer puro del asistente de reserva. Concentra las reglas de navegación:
 * no se puede llegar al pago sin cupo, y cambiar de servicio invalida el cupo elegido.
 */
export function reservaReducer(estado, accion) {
  switch (accion.tipo) {
    case 'ELEGIR_SERVICIO':
      if (estado.servicio?.id === accion.servicio.id) return { ...estado, paso: 1 };
      return { ...estado, servicio: accion.servicio, cupo: null, reserva: null, paso: 1 };

    case 'ELEGIR_CUPO':
      if (!estado.servicio) return estado;
      return { ...estado, cupo: accion.cupo, reserva: null, paso: 2 };

    case 'ACTUALIZAR_CLIENTE':
      return { ...estado, cliente: { ...estado.cliente, ...accion.cambios } };

    case 'ACTUALIZAR_MASCOTA':
      return { ...estado, mascota: { ...estado.mascota, ...accion.cambios } };

    case 'ACTUALIZAR_INDICACIONES':
      return { ...estado, indicaciones: accion.valor };

    case 'RESERVA_CREADA':
      return { ...estado, reserva: accion.reserva, paso: 3 };

    case 'IR_A_PASO':
      // Solo se permite volver atrás; avanzar exige completar el paso actual.
      if (accion.paso < 0 || accion.paso >= estado.paso) return estado;
      if (estado.reserva && accion.paso < 3) return estado; // la reserva ya ocupó un cupo
      return { ...estado, paso: accion.paso };

    case 'REINICIAR':
      // Se conservan los datos del cliente para la siguiente reserva.
      return { ...estadoInicial, cliente: estado.cliente };

    default:
      throw new Error(`Acción desconocida: ${accion.tipo}`);
  }
}
