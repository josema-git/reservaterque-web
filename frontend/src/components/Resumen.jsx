import { formatearFecha, formatearPesos } from '../utils/formato';

export default function Resumen({ servicio, cupo, mascota }) {
  if (!servicio) return null;
  return (
    <aside className="resumen" aria-label="Resumen de la reserva">
      <h2>Tu reserva</h2>
      <dl>
        <dt>Servicio</dt>
        <dd>{servicio.nombre}</dd>
        {cupo && (
          <>
            <dt>Fecha</dt>
            <dd>{formatearFecha(cupo.fecha)}</dd>
            <dt>Cuidador</dt>
            <dd>{cupo.cuidador.nombre}</dd>
          </>
        )}
        {mascota?.nombre && (
          <>
            <dt>Mascota</dt>
            <dd>{mascota.nombre}</dd>
          </>
        )}
      </dl>
      <p className="resumen__total">
        <span>Total</span>
        <strong>{formatearPesos(servicio.precio)}</strong>
      </p>
    </aside>
  );
}
