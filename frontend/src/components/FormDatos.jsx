import { useState } from 'react';
import { crearReserva } from '../api/reservasApi';
import { useAvisos } from '../context/AvisosContext';
import { useReserva } from '../context/ReservaContext';

function validar({ cliente, mascota }) {
  const errores = {};
  if (cliente.nombre.trim().length < 3) errores.nombre = 'Escribe tu nombre completo';
  if (!/^\S+@\S+\.\S+$/.test(cliente.email)) errores.email = 'Revisa el correo';
  if (!/^3\d{9}$/.test(cliente.telefono)) errores.telefono = 'Celular de 10 dígitos que empiece por 3';
  if (!mascota.nombre.trim()) errores.mascota = '¿Cómo se llama tu mascota?';
  return errores;
}

export default function FormDatos() {
  const { estado, despachar } = useReserva();
  const { avisar } = useAvisos();
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const { cliente, mascota, indicaciones, cupo } = estado;

  const cambiarCliente = (e) => despachar({ tipo: 'ACTUALIZAR_CLIENTE', cambios: { [e.target.name]: e.target.value } });
  const cambiarMascota = (e) => despachar({ tipo: 'ACTUALIZAR_MASCOTA', cambios: { [e.target.name]: e.target.value } });

  async function enviar(e) {
    e.preventDefault();
    const encontrados = validar(estado);
    setErrores(encontrados);
    if (Object.keys(encontrados).length) return;

    setEnviando(true);
    try {
      const reserva = await crearReserva({
        disponibilidadId: cupo.id,
        cliente: { ...cliente, email: cliente.email.trim() },
        mascota: { ...mascota, raza: mascota.raza || undefined, notas: mascota.notas || undefined },
        indicaciones: indicaciones || undefined,
      });
      despachar({ tipo: 'RESERVA_CREADA', reserva });
      avisar(`Cupo apartado con el código ${reserva.codigo}. Falta el pago.`, 'exito');
    } catch (error) {
      avisar(error.message, 'error');
      // Si otro cliente tomó el último cupo, se regresa a elegir fecha.
      if (error.estado === 409) despachar({ tipo: 'IR_A_PASO', paso: 1 });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form className="formulario" onSubmit={enviar} noValidate>
      <fieldset>
        <legend>Tus datos</legend>
        <Campo etiqueta="Nombre" error={errores.nombre}>
          <input name="nombre" value={cliente.nombre} onChange={cambiarCliente} autoComplete="name" />
        </Campo>
        <div className="fila">
          <Campo etiqueta="Correo" error={errores.email}>
            <input name="email" type="email" value={cliente.email} onChange={cambiarCliente} autoComplete="email" />
          </Campo>
          <Campo etiqueta="Celular" error={errores.telefono}>
            <input name="telefono" inputMode="numeric" maxLength={10} value={cliente.telefono} onChange={cambiarCliente} autoComplete="tel-national" />
          </Campo>
        </div>
      </fieldset>

      <fieldset>
        <legend>Ficha de la mascota</legend>
        <div className="fila">
          <Campo etiqueta="Nombre" error={errores.mascota}>
            <input name="nombre" value={mascota.nombre} onChange={cambiarMascota} />
          </Campo>
          <Campo etiqueta="Especie">
            <select name="especie" value={mascota.especie} onChange={cambiarMascota}>
              <option value="PERRO">Perro</option>
              <option value="GATO">Gato</option>
            </select>
          </Campo>
        </div>
        <Campo etiqueta="Raza (opcional)">
          <input name="raza" value={mascota.raza} onChange={cambiarMascota} />
        </Campo>
        <Campo etiqueta="Alergias, alimentación, cómo se lleva con otros animales">
          <textarea name="notas" rows={3} maxLength={500} value={mascota.notas} onChange={cambiarMascota} />
        </Campo>
      </fieldset>

      <Campo etiqueta="Indicaciones para el cuidador (opcional)">
        <input
          value={indicaciones}
          maxLength={300}
          onChange={(e) => despachar({ tipo: 'ACTUALIZAR_INDICACIONES', valor: e.target.value })}
        />
      </Campo>

      <button className="boton" disabled={enviando}>
        {enviando ? 'Apartando cupo…' : 'Apartar cupo y pagar'}
      </button>
    </form>
  );
}

function Campo({ etiqueta, error, children }) {
  return (
    <label className={`campo ${error ? 'campo--error' : ''}`}>
      <span>{etiqueta}</span>
      {children}
      {error && <small role="alert">{error}</small>}
    </label>
  );
}
