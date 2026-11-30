import { Link, NavLink } from 'react-router-dom';

const enlaces = [
  { a: '/reservar', texto: 'Reservar' },
  { a: '/mis-reservas', texto: 'Mis reservas' },
  { a: '/panel', texto: 'Panel' },
];

export default function Encabezado() {
  return (
    <header className="encabezado">
      <Link to="/" className="marca" aria-label="ReservaTerque, inicio">
        <img src="/favicon.svg" alt="" width="32" height="32" />
        <span>terque</span>
      </Link>
      <nav aria-label="Principal">
        {enlaces.map(({ a, texto }) => (
          <NavLink key={a} to={a} className={({ isActive }) => (isActive ? 'nav-enlace activo' : 'nav-enlace')}>
            {texto}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
