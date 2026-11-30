import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { listarNotificaciones, listarReservas } from '../api/reservasApi';
import Cargando from '../components/Cargando';
import EstadoChip from '../components/EstadoChip';
import MensajeError from '../components/MensajeError';
import { useReserva } from '../context/ReservaContext';
import { useConsulta } from '../hooks/useConsulta';
import { formatearFecha, formatearPesos } from '../utils/formato';

export default function MisReservas() {
  const { estado } = useReserva();
  const [parametros, setParametros] = useSearchParams();
  const email = parametros.get('email') ?? '';
  const [borrador, setBorrador] = useState(email || estado.cliente.email);

  // Ambas consultas viajan en paralelo; la búsqueda queda en la URL y se puede compartir.
  const { datos, cargando, error, recargar } = useConsulta(
    (signal) => Promise.all([listarReservas({ email }, signal), listarNotificaciones(email, signal)]),
    [email],
    { activa: Boolean(email) },
  );
  const [reservas, notificaciones] = datos ?? [[], []];

  return (
    <>
      <h1 className="titulo-paso">Mis reservas</h1>
      <form
        className="buscador"
        onSubmit={(e) => {
          e.preventDefault();
          setParametros(borrador ? { email: borrador.trim() } : {});
        }}
      >
        <label className="campo">
          <span>Correo con el que reservaste</span>
          <input type="email" value={borrador} onChange={(e) => setBorrador(e.target.value)} required />
        </label>
        <button className="boton">Buscar</button>
      </form>

      {cargando && <Cargando texto="Buscando" />}
      <MensajeError error={error} alReintentar={recargar} />

      {email && !cargando && !error && (
        <div className="dos-columnas">
          <section>
            <h2 className="titulo-seccion">Reservas</h2>
            {reservas.length === 0 ? (
              <p>
                No hay reservas con ese correo. <Link to="/reservar">Haz la primera</Link>.
              </p>
            ) : (
              <ul className="lista">
                {reservas.map((r) => (
                  <li key={r.id}>
                    <Link to={`/reservas/${r.id}`} className="tarjeta-reserva">
                      <span>
                        <strong>{r.disponibilidad.servicio.nombre}</strong> para {r.mascota.nombre}
                        <small>
                          {formatearFecha(r.disponibilidad.fecha)} con {r.disponibilidad.cuidador.nombre}
                        </small>
                      </span>
                      <span className="tarjeta-reserva__lado">
                        <EstadoChip estado={r.estado} />
                        {formatearPesos(r.monto)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section>
            <h2 className="titulo-seccion">Correos enviados</h2>
            {notificaciones.length === 0 ? (
              <p>Aún no hay mensajes.</p>
            ) : (
              <ul className="lista">
                {notificaciones.map((n) => (
                  <li key={n.id} className="notificacion">
                    <strong>{n.asunto}</strong>
                    <p>{n.mensaje}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </>
  );
}
