import { INestApplication, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { FiltroExcepcionesGlobal } from './common/filters/http-exception.filter';

/** Configuración compartida por main.ts y las pruebas e2e, para probar la app tal como se despliega. */
export function configurarApp(app: INestApplication): void {
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  app.useGlobalFilters(new FiltroExcepcionesGlobal());

  const origenes = (process.env.CORS_ORIGIN ?? 'http://localhost:5173').split(',').map((o) => o.trim());
  app.enableCors({ origin: origenes });

  const config = new DocumentBuilder()
    .setTitle('ReservaTerque API')
    .setDescription('Reservas, pagos y confirmaciones para los servicios de cuidado de mascotas de Terque.')
    .setVersion('1.0')
    .build();
  SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, config));
}
