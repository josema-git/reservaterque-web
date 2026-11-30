import { Link } from 'react-router-dom';

export default function NoEncontrada() {
  return (
    <section className="portada">
      <h1>Esta página no existe</h1>
      <p>
        Puede que el enlace esté mal escrito. <Link to="/">Vuelve al inicio</Link> para reservar.
      </p>
    </section>
  );
}
