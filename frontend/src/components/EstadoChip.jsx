import { ETIQUETAS_ESTADO } from '../utils/formato';

export default function EstadoChip({ estado }) {
  return <span className={`chip chip--${estado.toLowerCase()}`}>{ETIQUETAS_ESTADO[estado] ?? estado}</span>;
}
