import { Link, useParams } from 'react-router-dom';
import { obtenerReserva } from '../api/reservasApi';
import Cargando from '../components/Cargando';
import EstadoChip from '../components/EstadoChip';
import MensajeError from '../components/MensajeError';
import { useConsulta } from '../hooks/useConsulta';
import { formatearFecha, formatearPesos } from '../utils/formato';

export default function DetalleReserva() {
  const { id } = useParams();
  const { datos: r, cargando, error, recargar } = useConsulta((signal) => obtenerReserva(id, signal), [id]);

  if (cargando) return <Cargando texto="Buscando la reserva" />;
  if (error) return <MensajeError error={error} alReintentar={recargar} />;

  return (
    <article className="detalle">
      <p className="detalle__codigo">{r.codigo}</p>
      <h1>
        {r.disponibilidad.servicio.nombre} para {r.mascota.nombre}
      </h1>
      <EstadoChip estado={r.estado} />
      <dl>
        <dt>Fecha</dt>
        <dd>{formatearFecha(r.disponibilidad.fecha)}</dd>
        <dt>Cuidador</dt>
        <dd>{r.disponibilidad.cuidador.nombre}</dd>
        <dt>Valor</dt>
        <dd>{formatearPesos(r.monto)}</dd>
        {r.mascota.notas && (
          <>
            <dt>Notas de la ficha</dt>
            <dd>{r.mascota.notas}</dd>
          </>
        )}
      </dl>
      <p>
        Te enviamos la confirmación a <strong>{r.cliente.email}</strong>.{' '}
        <Link to={`/mis-reservas?email=${encodeURIComponent(r.cliente.email)}`}>Ver todas mis reservas</Link>
      </p>
    </article>
  );
}
