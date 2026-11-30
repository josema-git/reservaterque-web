import { api } from './cliente';

// Cada función devuelve directamente los datos; los componentes no conocen Axios.
export const obtenerServicios = (signal) => api.get('/servicios', { signal }).then((r) => r.data);

export const obtenerDisponibilidad = ({ servicioId, desde, hasta }, signal) =>
  api.get('/disponibilidad', { params: { servicioId, desde, hasta }, signal }).then((r) => r.data);

export const crearReserva = (datos) => api.post('/reservas', datos).then((r) => r.data);

export const pagarReserva = (id, pago) => api.post(`/reservas/${id}/pagos`, pago).then((r) => r.data);

export const obtenerReserva = (id, signal) => api.get(`/reservas/${id}`, { signal }).then((r) => r.data);

export const listarReservas = (filtro = {}, signal) => api.get('/reservas', { params: filtro, signal }).then((r) => r.data);

export const cambiarEstado = (id, accion) => api.patch(`/reservas/${id}/estado`, { accion }).then((r) => r.data);

export const listarNotificaciones = (email, signal) =>
  api.get('/notificaciones', { params: { email }, signal }).then((r) => r.data);

export const listarMascotas = (email, signal) =>
  api.get(`/clientes/${encodeURIComponent(email)}/mascotas`, { signal }).then((r) => r.data);
