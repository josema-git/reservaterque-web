import { useMemo, useState } from 'react';
import { cambiarEstado, listarReservas } from '../api/reservasApi';
import Cargando from '../components/Cargando';
import EstadoChip from '../components/EstadoChip';
import MensajeError from '../components/MensajeError';
import { useAvisos } from '../context/AvisosContext';
import { useConsulta } from '../hooks/useConsulta';
import { ETIQUETAS_ACCION, ETIQUETAS_ESTADO, formatearFecha, formatearPesos } from '../utils/formato';

export default function Panel() {
  const { avisar } = useAvisos();
  const [filtro, setFiltro] = useState('');
  const [ocupado, setOcupado] = useState(null);
  const { datos, cargando, error, recargar } = useConsulta(
    (signal) => listarReservas(filtro ? { estado: filtro } : {}, signal),
    [filtro],
  );

  const ingresos = useMemo(
    () => (datos ?? []).filter((r) => ['CONFIRMADA', 'EN_CURSO', 'COMPLETADA'].includes(r.estado)).reduce((t, r) => t + r.monto, 0),
    [datos],
  );

  async function ejecutar(reserva, accion) {
    if (accion === 'CANCELAR' && !window.confirm(`¿Cancelar la reserva ${reserva.codigo}? El cupo quedará libre.`)) return;
    setOcupado(reserva.id);
    try {
      const r = await cambiarEstado(reserva.id, accion);
      avisar(`${r.codigo}: ${ETIQUETAS_ESTADO[r.estado].toLowerCase()}`, 'exito');
      recargar();
    } catch (e) {
      avisar(e.message, 'error');
    } finally {
      setOcupado(null);
    }
  }

  return (
    <>
      <div className="panel__cabeza">
        <h1 className="titulo-paso">Panel de reservas</h1>
        <label className="campo campo--corto">
          <span>Estado</span>
          <select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
            <option value="">Todos</option>
            {Object.entries(ETIQUETAS_ESTADO).map(([valor, texto]) => (
              <option key={valor} value={valor}>
                {texto}
              </option>
            ))}
          </select>
        </label>
      </div>

      {cargando && <Cargando texto="Cargando reservas" />}
      <MensajeError error={error} alReintentar={recargar} />

      {datos && !cargando && (
        <>
          <p className="nota">
            {datos.length} {datos.length === 1 ? 'reserva' : 'reservas'} en la vista · ingresos confirmados {formatearPesos(ingresos)}
          </p>
          <div className="tabla-envoltura">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Servicio</th>
                  <th>Fecha</th>
                  <th>Cliente y mascota</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {datos.map((r) => (
                  <tr key={r.id}>
                    <td>{r.codigo}</td>
                    <td>{r.disponibilidad.servicio.nombre}</td>
                    <td>{formatearFecha(r.disponibilidad.fecha)}</td>
                    <td>
                      {r.cliente.nombre}
                      <small>{r.mascota.nombre}</small>
                    </td>
                    <td>
                      <EstadoChip estado={r.estado} />
                    </td>
                    <td className="acciones">
                      {r.acciones
                        .filter((a) => ETIQUETAS_ACCION[a])
                        .map((a) => (
                          <button
                            key={a}
                            type="button"
                            className={a === 'CANCELAR' ? 'boton-mini boton-mini--peligro' : 'boton-mini'}
                            disabled={ocupado === r.id}
                            onClick={() => ejecutar(r, a)}
                          >
                            {ETIQUETAS_ACCION[a]}
                          </button>
                        ))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
