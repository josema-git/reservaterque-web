import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { pagarReserva } from '../api/reservasApi';
import { useAvisos } from '../context/AvisosContext';
import { useReserva } from '../context/ReservaContext';
import { formatearPesos } from '../utils/formato';

const METODOS = [
  { id: 'TARJETA', texto: 'Tarjeta' },
  { id: 'PSE', texto: 'PSE' },
  { id: 'NEQUI', texto: 'Nequi' },
];
const BANCOS = ['Bancolombia', 'Davivienda', 'Banco de Bogotá', 'BBVA', 'Banco Caja Social'];

export default function FormPago() {
  const { estado, despachar } = useReserva();
  const { avisar } = useAvisos();
  const navegar = useNavigate();
  const [metodo, setMetodo] = useState('TARJETA');
  const [datos, setDatos] = useState({ numero: '', vencimiento: '', banco: BANCOS[0], celular: estado.cliente.telefono });
  const [pagando, setPagando] = useState(false);
  const { reserva } = estado;

  const cambiar = (e) => setDatos((d) => ({ ...d, [e.target.name]: e.target.value }));

  function datosDelMetodo() {
    if (metodo === 'TARJETA') return { numero: datos.numero.replace(/\s/g, ''), vencimiento: datos.vencimiento };
    if (metodo === 'PSE') return { banco: datos.banco };
    return { celular: datos.celular };
  }

  async function pagar(e) {
    e.preventDefault();
    setPagando(true);
    try {
      const { reserva: confirmada } = await pagarReserva(reserva.id, { metodo, datos: datosDelMetodo() });
      avisar(`Listo. La reserva ${confirmada.codigo} quedó confirmada.`, 'exito');
      despachar({ tipo: 'REINICIAR' });
      navegar(`/reservas/${confirmada.id}`, { replace: true });
    } catch (error) {
      avisar(error.message, 'error');
    } finally {
      setPagando(false);
    }
  }

  return (
    <form className="formulario" onSubmit={pagar}>
      <p className="nota">
        El cupo está apartado con el código <strong>{reserva.codigo}</strong>. Paga para confirmarlo.
      </p>

      <div className="pestanas" role="tablist" aria-label="Medio de pago">
        {METODOS.map((m) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={metodo === m.id}
            className={metodo === m.id ? 'pestana activa' : 'pestana'}
            onClick={() => setMetodo(m.id)}
          >
            {m.texto}
          </button>
        ))}
      </div>

      {metodo === 'TARJETA' && (
        <div className="fila">
          <label className="campo">
            <span>Número de tarjeta</span>
            <input name="numero" inputMode="numeric" autoComplete="cc-number" value={datos.numero} onChange={cambiar} required />
          </label>
          <label className="campo campo--corto">
            <span>Vence (MM/AA)</span>
            <input name="vencimiento" placeholder="12/30" autoComplete="cc-exp" value={datos.vencimiento} onChange={cambiar} required />
          </label>
        </div>
      )}
      {metodo === 'PSE' && (
        <label className="campo">
          <span>Banco</span>
          <select name="banco" value={datos.banco} onChange={cambiar}>
            {BANCOS.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </label>
      )}
      {metodo === 'NEQUI' && (
        <label className="campo">
          <span>Celular Nequi</span>
          <input name="celular" inputMode="numeric" maxLength={10} value={datos.celular} onChange={cambiar} required />
        </label>
      )}

      <details className="prueba">
        <summary>Datos de prueba (pasarela simulada)</summary>
        <p>Aprobada: 4242 4242 4242 4242 · Rechazada: 4000 0000 0000 0002 · Vencimiento: cualquier fecha futura.</p>
      </details>

      <button className="boton" disabled={pagando}>
        {pagando ? 'Procesando pago…' : `Pagar ${formatearPesos(reserva.monto)}`}
      </button>
    </form>
  );
}
