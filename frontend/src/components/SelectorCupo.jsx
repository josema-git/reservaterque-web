import { useEffect, useMemo, useState } from 'react';
import { obtenerDisponibilidad } from '../api/reservasApi';
import { useConsulta } from '../hooks/useConsulta';
import { capitalizar, formatearFecha, formatearFechaCorta, rangoFechas } from '../utils/formato';
import Cargando from './Cargando';
import MensajeError from './MensajeError';

const DIAS_VISIBLES = 14;

export default function SelectorCupo({ servicio, cupoElegido, alElegir }) {
  const { desde, hasta } = useMemo(() => rangoFechas(DIAS_VISIBLES - 1), []);
  const { datos, cargando, error, recargar } = useConsulta(
    (signal) => obtenerDisponibilidad({ servicioId: servicio.id, desde, hasta }, signal),
    [servicio.id],
  );

  // Agrupa los cupos por día; se recalcula solo cuando llegan datos nuevos.
  const porDia = useMemo(() => {
    const mapa = new Map();
    (datos ?? []).forEach((c) => mapa.set(c.fecha, [...(mapa.get(c.fecha) ?? []), c]));
    return mapa;
  }, [datos]);

  const [dia, setDia] = useState(cupoElegido?.fecha ?? null);

  useEffect(() => {
    if (!dia && porDia.size) {
      const primeroLibre = [...porDia.entries()].find(([, cupos]) => cupos.some((c) => c.libres > 0));
      setDia(primeroLibre?.[0] ?? null);
    }
  }, [porDia, dia]);

  if (cargando) return <Cargando texto="Consultando cupos" />;
  if (error) return <MensajeError error={error} alReintentar={recargar} />;
  if (!porDia.size) return <p>No hay cupos abiertos para este servicio en las próximas dos semanas.</p>;

  return (
    <div className="selector">
      <div className="dias" role="radiogroup" aria-label="Día">
        {[...porDia.entries()].map(([fecha, cupos]) => {
          const libres = cupos.reduce((t, c) => t + c.libres, 0);
          return (
            <button
              key={fecha}
              type="button"
              role="radio"
              aria-checked={dia === fecha}
              disabled={libres === 0}
              className={`dia ${dia === fecha ? 'dia--activo' : ''}`}
              onClick={() => setDia(fecha)}
            >
              <span>{formatearFechaCorta(fecha)}</span>
              <small>{libres === 0 ? 'lleno' : `${libres} libres`}</small>
            </button>
          );
        })}
      </div>

      {dia && (
        <>
          <h3 className="selector__titulo">{capitalizar(formatearFecha(dia))}</h3>
          <ul className="cuidadores">
            {porDia.get(dia).map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  className={`cuidador ${cupoElegido?.id === c.id ? 'cuidador--activo' : ''}`}
                  disabled={c.libres === 0}
                  onClick={() => alElegir(c)}
                >
                  <span className="cuidador__nombre">{c.cuidador.nombre}</span>
                  <span className="cuidador__perfil">{c.cuidador.perfil}</span>
                  <span className="cupos" aria-label={`${c.libres} de ${c.capacidad} cupos libres`}>
                    {Array.from({ length: c.capacidad }, (_, i) => (
                      <i key={i} className={i < c.ocupados ? 'ocupado' : ''} />
                    ))}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
