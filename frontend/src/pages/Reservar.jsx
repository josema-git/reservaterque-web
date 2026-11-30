import FormDatos from '../components/FormDatos';
import FormPago from '../components/FormPago';
import ListaServicios from '../components/ListaServicios';
import Resumen from '../components/Resumen';
import SelectorCupo from '../components/SelectorCupo';
import { PASOS } from '../context/reservaReducer';
import { useReserva } from '../context/ReservaContext';

export default function Reservar() {
  const { estado, despachar } = useReserva();
  const { paso, servicio, cupo, mascota } = estado;

  return (
    <div className="reservar">
      <div>
        <ol className="pasos">
          {PASOS.map((nombre, i) => (
            <li key={nombre} className={i === paso ? 'actual' : i < paso ? 'hecho' : ''}>
              <button
                type="button"
                disabled={i >= paso || (estado.reserva && i < 3)}
                onClick={() => despachar({ tipo: 'IR_A_PASO', paso: i })}
                aria-current={i === paso ? 'step' : undefined}
              >
                <span className="pasos__num">{i + 1}</span>
                {nombre}
              </button>
            </li>
          ))}
        </ol>

        <h1 className="titulo-paso">{PASOS[paso]}</h1>

        {paso === 0 && (
          <ListaServicios seleccionado={servicio} alElegir={(s) => despachar({ tipo: 'ELEGIR_SERVICIO', servicio: s })} />
        )}
        {paso === 1 && servicio && (
          <SelectorCupo servicio={servicio} cupoElegido={cupo} alElegir={(c) => despachar({ tipo: 'ELEGIR_CUPO', cupo: c })} />
        )}
        {paso === 2 && cupo && <FormDatos />}
        {paso === 3 && estado.reserva && <FormPago />}
      </div>

      <Resumen servicio={servicio} cupo={cupo} mascota={mascota} />
    </div>
  );
}
