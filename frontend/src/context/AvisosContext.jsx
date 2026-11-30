import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const AvisosContext = createContext(null);
let siguienteId = 1;

export function AvisosProvider({ children }) {
  const [avisos, setAvisos] = useState([]);

  const cerrar = useCallback((id) => setAvisos((lista) => lista.filter((a) => a.id !== id)), []);

  const avisar = useCallback(
    (texto, tipo = 'info') => {
      const id = siguienteId++;
      setAvisos((lista) => [...lista.slice(-2), { id, texto, tipo }]);
      setTimeout(() => cerrar(id), tipo === 'error' ? 7000 : 4000);
    },
    [cerrar],
  );

  const valor = useMemo(() => ({ avisar }), [avisar]);

  return (
    <AvisosContext.Provider value={valor}>
      {children}
      <div className="avisos" role="status" aria-live="polite">
        {avisos.map((a) => (
          <div key={a.id} className={`aviso aviso--${a.tipo}`}>
            <span>{a.texto}</span>
            <button type="button" onClick={() => cerrar(a.id)} aria-label="Cerrar aviso">
              ×
            </button>
          </div>
        ))}
      </div>
    </AvisosContext.Provider>
  );
}

export function useAvisos() {
  const contexto = useContext(AvisosContext);
  if (!contexto) throw new Error('useAvisos debe usarse dentro de <AvisosProvider>');
  return contexto;
}
