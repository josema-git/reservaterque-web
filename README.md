# ReservaTerque

Aplicación web para reservar, pagar y confirmar los servicios de cuidado de mascotas de **Terque** (paseos, guardería y alojamiento).
Trabajo de la asignatura *Desarrollo de aplicaciones web* (Corporación Universitaria Iberoamericana), Actividad 4.

**Autor:** José Manuel Sánchez · código 100186183

| | URL |
|---|---|
| Aplicación (Vercel) | https://reservaterque-web.vercel.app |
| API (Render) | https://reservaterque-api.onrender.com/api |
| Documentación Swagger | https://reservaterque-api.onrender.com/api/docs |

El documento de la actividad (Word, APA 7) es [Actividad4_ReservaTerque_JoseManuelSanchez.docx](Actividad4_ReservaTerque_JoseManuelSanchez.docx).

## Arquitectura

```
frontend/  React 18 + Vite · React Router · Axios · Context API + useReducer
backend/   NestJS 10 · TypeORM · PostgreSQL (SQLite en local) · Swagger/OpenAPI
```

Decisiones de diseño:

- **Máquina de estados** de la reserva (`backend/src/modules/reservas/dominio/maquina-estados.ts`): `PENDIENTE_PAGO → PAGADA → CONFIRMADA → EN_CURSO → COMPLETADA`, con cancelación solo donde tiene sentido.
- **Sin doble asignación de cupos**: el cupo se ocupa con un `UPDATE … WHERE ocupados < capacidad` dentro de una transacción; si dos clientes piden el último cupo al tiempo, solo uno lo obtiene.
- **Patrón Estrategia** para los medios de pago (tarjeta, PSE, Nequi). La pasarela es simulada.
- **Patrón Observador** (eventos) para las notificaciones: un fallo al notificar no revierte la reserva.
- **Repositorio**: los servicios acceden a datos mediante repositorios de TypeORM inyectados.
- Filtro global de excepciones y validación de DTO con `class-validator`.

## Ejecutar en local

Requiere Node.js 20 o superior.

```bash
# API: http://localhost:3000/api  ·  Swagger: http://localhost:3000/api/docs
cd backend
npm install
npm run build && npm start

# Front-end: http://localhost:5173
cd frontend
npm install
cp .env.example .env
npm run dev
```

En local la API usa SQLite (`reservaterque.sqlite`) y carga servicios, cuidadores y cupos de prueba al arrancar.

Datos de prueba para pagos: tarjeta aprobada `4242 4242 4242 4242`, rechazada `4000 0000 0000 0002`, vencimiento cualquier fecha futura (`12/30`).

## Pruebas

```bash
cd backend && npm test          # unitarias: máquina de estados y estrategias de pago
cd backend && npm run test:e2e  # integración: doble reserva concurrente, pagos, cancelación, Swagger
cd frontend && npm test         # reducer de la reserva y componente ListaServicios
```

## Despliegue

**API y base de datos en Render**

1. En Render: *New → Blueprint* y elegir este repositorio. Render lee `render.yaml` y crea la base PostgreSQL y el servicio web.
2. Cuando pida `CORS_ORIGIN`, escribir por ahora `http://localhost:5173` (se corrige en el paso 5).
3. Esperar a que el servicio quede en verde y comprobar `https://<tu-api>.onrender.com/api/salud`.

**Front-end en Vercel**

4. En Vercel: *Add New → Project*, importar el repositorio y elegir `frontend` como *Root Directory*. Vercel detecta Vite.
   Agregar la variable `VITE_API_URL=https://<tu-api>.onrender.com/api` y desplegar.
5. Volver a Render, cambiar `CORS_ORIGIN` por la URL de Vercel (`https://<tu-app>.vercel.app`) y guardar; el servicio se reinicia.

El plan gratuito de Render apaga el servicio tras unos minutos sin tráfico; la primera petición después de eso tarda alrededor de un minuto. El front-end muestra un mensaje para reintentar en ese caso.
