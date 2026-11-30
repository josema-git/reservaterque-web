import axios from 'axios';

/** Instancia única de Axios: URL base, tiempo límite y errores normalizados en un solo lugar. */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

export class ErrorApi extends Error {
  constructor(mensaje, estado) {
    super(mensaje);
    this.estado = estado;
  }
}

api.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    if (axios.isCancel(error)) return Promise.reject(error);
    if (!error.response) {
      return Promise.reject(
        new ErrorApi('No hay conexión con el servidor. Si es la primera visita del día, espera unos segundos y reintenta.', 0),
      );
    }
    const { mensaje, statusCode } = error.response.data ?? {};
    const texto = Array.isArray(mensaje) ? mensaje.join('. ') : mensaje;
    return Promise.reject(new ErrorApi(texto ?? 'Ocurrió un error inesperado', statusCode ?? error.response.status));
  },
);
