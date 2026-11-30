import { useCallback, useEffect, useState } from 'react';

/**
 * Ejecuta una consulta GET cuando cambian sus dependencias.
 * El AbortController cancela la petición anterior si el usuario cambia de opción
 * antes de que llegue la respuesta, así no se pinta información vieja.
 */
export function useConsulta(consulta, dependencias, { activa = true } = {}) {
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(activa);
  const [error, setError] = useState(null);
  const [version, setVersion] = useState(0);

  const recargar = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    if (!activa) {
      setCargando(false);
      return undefined;
    }
    const control = new AbortController();
    setCargando(true);
    setError(null);
    consulta(control.signal)
      .then(setDatos)
      .catch((e) => {
        if (!control.signal.aborted) setError(e);
      })
      .finally(() => {
        if (!control.signal.aborted) setCargando(false);
      });
    return () => control.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...dependencias, activa, version]);

  return { datos, cargando, error, recargar };
}
