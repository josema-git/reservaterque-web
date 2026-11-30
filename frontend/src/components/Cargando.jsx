export default function Cargando({ texto = 'Cargando' }) {
  return (
    <div className="cargando" role="status">
      <span className="huellas" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      {texto}…
    </div>
  );
}
