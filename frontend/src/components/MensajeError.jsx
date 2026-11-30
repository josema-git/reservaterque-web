export default function MensajeError({ error, alReintentar }) {
  if (!error) return null;
  return (
    <div className="mensaje-error" role="alert">
      <p>{error.message}</p>
      {alReintentar && (
        <button type="button" className="boton boton--secundario" onClick={alReintentar}>
          Reintentar
        </button>
      )}
    </div>
  );
}
