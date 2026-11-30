import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import ListaServicios from './ListaServicios';

vi.mock('../api/reservasApi', () => ({
  obtenerServicios: vi.fn(() =>
    Promise.resolve([{ id: 1, nombre: 'Paseo de una hora', descripcion: 'Por el barrio', precio: 18000, unidad: 'por paseo' }]),
  ),
}));

describe('<ListaServicios />', () => {
  it('muestra el estado de carga, luego los servicios con precio en pesos', async () => {
    render(<ListaServicios alElegir={() => {}} />);
    expect(screen.getByRole('status')).toHaveTextContent('Buscando servicios');
    expect(await screen.findByText('Paseo de una hora')).toBeInTheDocument();
    expect(screen.getByText(/18\.000/)).toBeInTheDocument();
  });

  it('avisa al padre qué servicio se eligió', async () => {
    const alElegir = vi.fn();
    render(<ListaServicios alElegir={alElegir} />);
    fireEvent.click(await screen.findByRole('button', { name: /Paseo de una hora/ }));
    expect(alElegir).toHaveBeenCalledWith(expect.objectContaining({ id: 1 }));
  });
});
