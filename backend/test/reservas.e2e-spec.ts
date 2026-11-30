import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configurarApp } from '../src/app.setup';

/**
 * Prueba de integración sobre SQLite en memoria: recorre la API real,
 * con validaciones, filtro de errores, transacciones y eventos incluidos.
 */
describe('Flujo de reserva (e2e)', () => {
  let app: INestApplication;
  let http: ReturnType<typeof request>;

  const cliente = (n: number) => ({ nombre: `Cliente ${n}`, email: `cliente${n}@correo.com`, telefono: '3001234567' });
  const mascota = { nombre: 'Toby', especie: 'PERRO', notas: 'Alérgico al pollo' };

  beforeAll(async () => {
    process.env.SQLITE_PATH = ':memory:';
    const modulo = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = modulo.createNestApplication();
    configurarApp(app);
    await app.init();
    http = request(app.getHttpServer());
  });

  afterAll(() => app.close());

  async function cupoDeAlojamiento() {
    const servicios = (await http.get('/api/servicios').expect(200)).body;
    const alojamiento = servicios.find((s: { tipo: string }) => s.tipo === 'ALOJAMIENTO');
    const hoy = new Date().toISOString().slice(0, 10);
    const lejos = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);
    const cupos = (await http.get('/api/disponibilidad').query({ servicioId: alojamiento.id, desde: hoy, hasta: lejos }).expect(200)).body;
    return cupos[cupos.length - 1];
  }

  it('rechaza datos inválidos con 400 y mensajes claros', async () => {
    const res = await http.post('/api/reservas').send({ disponibilidadId: 1, cliente: { nombre: 'A', email: 'no', telefono: '12' }, mascota }).expect(400);
    expect(res.body.mensaje).toEqual(expect.arrayContaining([expect.stringContaining('correo')]));
  });

  it('no asigna dos veces el mismo cupo aunque las solicitudes lleguen al tiempo', async () => {
    const cupo = await cupoDeAlojamiento();
    expect(cupo.capacidad).toBe(2);

    const intentos = await Promise.all(
      [1, 2, 3, 4, 5].map((n) => http.post('/api/reservas').send({ disponibilidadId: cupo.id, cliente: cliente(n), mascota })),
    );
    const estados = intentos.map((r) => r.status).sort();
    expect(estados.filter((s) => s === 201)).toHaveLength(2);
    expect(estados.filter((s) => s === 409)).toHaveLength(3);
  });

  it('pago rechazado no confirma; pago aprobado confirma y notifica', async () => {
    const [, segundo] = (await http.get('/api/reservas').query({ estado: 'PENDIENTE_PAGO' })).body;
    const id = segundo.id;

    await http.post(`/api/reservas/${id}/pagos`).send({ metodo: 'TARJETA', datos: { numero: '4000000000000002', vencimiento: '12/30' } }).expect(402);
    expect((await http.get(`/api/reservas/${id}`)).body.estado).toBe('PENDIENTE_PAGO');

    const ok = await http.post(`/api/reservas/${id}/pagos`).send({ metodo: 'NEQUI', datos: { celular: '3001234567' } }).expect(200);
    expect(ok.body.reserva.estado).toBe('CONFIRMADA');
    expect(ok.body.reserva.acciones).toEqual(['INICIAR', 'CANCELAR']);

    await http.post(`/api/reservas/${id}/pagos`).send({ metodo: 'NEQUI', datos: { celular: '3001234567' } }).expect(409);

    await new Promise((r) => setTimeout(r, 50));
    const notis = (await http.get('/api/notificaciones').query({ email: segundo.cliente.email })).body;
    expect(notis[0].asunto).toContain('confirmada');

    expect((await http.get(`/api/reservas/${id}/pagos`)).body).toHaveLength(2);
  });

  it('cancelar libera el cupo para otro cliente', async () => {
    const cupo = await cupoDeAlojamiento();
    expect(cupo.libres).toBe(0);
    const [reserva] = (await http.get('/api/reservas').query({ estado: 'PENDIENTE_PAGO' })).body;
    await http.patch(`/api/reservas/${reserva.id}/estado`).send({ accion: 'CANCELAR' }).expect(200);
    expect((await cupoDeAlojamiento()).libres).toBe(1);
    await http.patch(`/api/reservas/${reserva.id}/estado`).send({ accion: 'INICIAR' }).expect(409);
  });

  it('expone la documentación OpenAPI', async () => {
    const res = await http.get('/api/docs-json').expect(200);
    expect(res.body.paths).toHaveProperty('/api/reservas');
  });
});
