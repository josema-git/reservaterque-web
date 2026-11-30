import { obtenerServicios } from '../api/reservasApi';
import { useConsulta } from '../hooks/useConsulta';
import { formatearPesos } from '../utils/formato';
import Cargando from './Cargando';
import MensajeError from './MensajeError';

export default function ListaServicios({ seleccionado, alElegir }) {
  const { datos: servicios, cargando, error, recargar } = useConsulta((signal) => obtenerServicios(signal), []);

  if (cargando) return <Cargando texto="Buscando servicios" />;
  if (error) return <MensajeError error={error} alReintentar={recargar} />;

  return (
    <ul className="servicios">
      {servicios.map((s) => (
        <li key={s.id}>
          <button
            type="button"
            className={`servicio ${seleccionado?.id === s.id ? 'servicio--activo' : ''}`}
            aria-pressed={seleccionado?.id === s.id}
            onClick={() => alElegir(s)}
          >
            <span className="servicio__nombre">{s.nombre}</span>
            <span className="servicio__desc">{s.descripcion}</span>
            <span className="servicio__precio">
              {formatearPesos(s.precio)} <small>{s.unidad}</small>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
