import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { estadoInicial, reservaReducer } from './reservaReducer';

const ReservaContext = createContext(null);
const CLAVE = 'reservaterque:borrador';

function cargarBorrador() {
  try {
    const guardado = sessionStorage.getItem(CLAVE);
    return guardado ? { ...estadoInicial, ...JSON.parse(guardado) } : estadoInicial;
  } catch {
    return estadoInicial;
  }
}

/** Comparte el borrador de la reserva entre los pasos sin pasar props de componente en componente. */
export function ReservaProvider({ children }) {
  const [estado, despachar] = useReducer(reservaReducer, undefined, cargarBorrador);

  // Si el usuario recarga la página a mitad del proceso, no pierde lo que llevaba.
  useEffect(() => {
    try {
      sessionStorage.setItem(CLAVE, JSON.stringify(estado));
    } catch {
      /* almacenamiento no disponible: se sigue en memoria */
    }
  }, [estado]);

  const valor = useMemo(() => ({ estado, despachar }), [estado]);
  return <ReservaContext.Provider value={valor}>{children}</ReservaContext.Provider>;
}

export function useReserva() {
  const contexto = useContext(ReservaContext);
  if (!contexto) throw new Error('useReserva debe usarse dentro de <ReservaProvider>');
  return contexto;
}
