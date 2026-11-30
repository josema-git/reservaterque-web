import { Controller, Get, Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ApiTags } from '@nestjs/swagger';
import { TypeOrmModule } from '@nestjs/typeorm';
import { construirConfigBaseDatos } from './config/database.config';
import { CatalogoModule } from './modules/catalogo/catalogo.module';
import { ClientesModule } from './modules/clientes/clientes.module';
import { DisponibilidadModule } from './modules/disponibilidad/disponibilidad.module';
import { NotificacionesModule } from './modules/notificaciones/notificaciones.module';
import { PagosModule } from './modules/pagos/pagos.module';
import { ReservasModule } from './modules/reservas/reservas.module';
import { SeedService } from './seed/seed.service';

@ApiTags('Salud')
@Controller('salud')
class SaludController {
  @Get()
  verificar() {
    return { estado: 'ok', fecha: new Date().toISOString() };
  }
}

@Module({
  imports: [
    TypeOrmModule.forRootAsync({ useFactory: construirConfigBaseDatos }),
    EventEmitterModule.forRoot(),
    CatalogoModule,
    DisponibilidadModule,
    ClientesModule,
    ReservasModule,
    PagosModule,
    NotificacionesModule,
  ],
  controllers: [SaludController],
  providers: [SeedService],
})
export class AppModule {}
