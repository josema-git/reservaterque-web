import { useNavigate } from 'react-router-dom';
import ListaServicios from '../components/ListaServicios';
import { useReserva } from '../context/ReservaContext';

export default function Inicio() {
  const { estado, despachar } = useReserva();
  const navegar = useNavigate();

  function elegir(servicio) {
    despachar({ tipo: 'ELEGIR_SERVICIO', servicio });
    navegar('/reservar');
  }

  return (
    <>
      <section className="portada">
        <h1>¿Quién cuida a tu mascota esta semana?</h1>
        <p>
          Elige el servicio, mira los cupos reales de cada cuidador y paga en línea. La confirmación te llega al
          instante, sin esperar respuesta por chat.
        </p>
      </section>
      <section aria-labelledby="titulo-servicios">
        <h2 id="titulo-servicios" className="titulo-seccion">
          Empieza por el servicio
        </h2>
        <ListaServicios seleccionado={estado.servicio} alElegir={elegir} />
      </section>
    </>
  );
}
