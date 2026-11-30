import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { Cuidador } from '../modules/catalogo/cuidador.entity';
import { Servicio } from '../modules/catalogo/servicio.entity';
import { Disponibilidad } from '../modules/disponibilidad/disponibilidad.entity';

const SERVICIOS: Omit<Servicio, 'id'>[] = [
  { nombre: 'Paseo de una hora', tipo: 'PASEO', descripcion: 'Recogida en casa, paseo por el barrio y regreso con reporte.', precio: 18000, unidad: 'por paseo' },
  { nombre: 'Guardería por día', tipo: 'GUARDERIA', descripcion: 'De 7:00 a 18:00 con juego supervisado, comida y siesta.', precio: 45000, unidad: 'por día' },
  { nombre: 'Alojamiento', tipo: 'ALOJAMIENTO', descripcion: 'Tu mascota se queda en casa de un cuidador mientras viajas.', precio: 70000, unidad: 'por noche' },
];

const CUIDADORES: Omit<Cuidador, 'id'>[] = [
  { nombre: 'Valentina Ríos', perfil: 'Cinco años con perros de razas grandes. Primeros auxilios veterinarios.', activo: true },
  { nombre: 'Andrés Mejía', perfil: 'Estudiante de zootecnia. Paciente con perros ansiosos y cachorros.', activo: true },
  { nombre: 'Camila Duque', perfil: 'Tiene casa con patio; recibe gatos y perros pequeños en alojamiento.', activo: true },
];

const CAPACIDAD: Record<Servicio['tipo'], number> = { PASEO: 4, GUARDERIA: 3, ALOJAMIENTO: 2 };
const DIAS_ABIERTOS = 21;

/** Carga el catálogo si la base está vacía y mantiene abiertos los cupos de las próximas tres semanas. */
@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeedService.name);

  constructor(@InjectDataSource() private readonly ds: DataSource) {}

  async onApplicationBootstrap() {
    if (process.env.SEED === 'false') return;
    const servicios = this.ds.getRepository(Servicio);
    const cuidadores = this.ds.getRepository(Cuidador);

    if ((await servicios.count()) === 0) {
      await servicios.save(SERVICIOS);
      await cuidadores.save(CUIDADORES);
      this.logger.log('Catálogo inicial cargado');
    }
    await this.abrirCupos(await servicios.find(), await cuidadores.findBy({ activo: true }));
  }

  private async abrirCupos(servicios: Servicio[], cuidadores: Cuidador[]) {
    const repo = this.ds.getRepository(Disponibilidad);
    const nuevos: Partial<Disponibilidad>[] = [];

    for (let i = 0; i < DIAS_ABIERTOS; i++) {
      const fecha = SeedService.fechaLocal(i);
      if (await repo.exists({ where: { fecha } })) continue;
      for (const servicio of servicios) {
        for (const cuidador of cuidadores) {
          // No todos atienden todo: solo Camila recibe alojamiento.
          if (servicio.tipo === 'ALOJAMIENTO' && cuidador.nombre !== 'Camila Duque') continue;
          nuevos.push({ servicio, cuidador, fecha, capacidad: CAPACIDAD[servicio.tipo], ocupados: 0 });
        }
      }
    }
    if (nuevos.length) {
      await repo.save(nuevos);
      this.logger.log(`${nuevos.length} cupos abiertos`);
    }
  }

  /** Fecha AAAA-MM-DD en hora de Colombia (UTC-5), desplazada n días. */
  static fechaLocal(desplazamiento: number): string {
    const ahora = new Date(Date.now() - 5 * 3600 * 1000);
    ahora.setUTCDate(ahora.getUTCDate() + desplazamiento);
    return ahora.toISOString().slice(0, 10);
  }
}
