import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import Cargando from './components/Cargando';
import Encabezado from './components/Encabezado';
import Inicio from './pages/Inicio';

// Las pantallas secundarias se descargan solo cuando se visitan (code splitting).
const Reservar = lazy(() => import('./pages/Reservar'));
const DetalleReserva = lazy(() => import('./pages/DetalleReserva'));
const MisReservas = lazy(() => import('./pages/MisReservas'));
const Panel = lazy(() => import('./pages/Panel'));
const NoEncontrada = lazy(() => import('./pages/NoEncontrada'));

export default function App() {
  return (
    <>
      <Encabezado />
      <main className="contenido">
        <Suspense fallback={<Cargando texto="Cargando pantalla" />}>
          <Routes>
            <Route path="/" element={<Inicio />} />
            <Route path="/reservar" element={<Reservar />} />
            <Route path="/reservas/:id" element={<DetalleReserva />} />
            <Route path="/mis-reservas" element={<MisReservas />} />
            <Route path="/panel" element={<Panel />} />
            <Route path="*" element={<NoEncontrada />} />
          </Routes>
        </Suspense>
      </main>
      <footer className="pie">Terque · Cuidado de mascotas en Medellín</footer>
    </>
  );
}
