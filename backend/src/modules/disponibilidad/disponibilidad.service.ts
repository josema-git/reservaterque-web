import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, EntityManager, Repository } from 'typeorm';
import { CupoNoDisponibleError, RecursoNoEncontradoError } from '../../common/errors/dominio.errors';
import { ConsultaDisponibilidadDto } from './consulta-disponibilidad.dto';
import { Disponibilidad } from './disponibilidad.entity';

@Injectable()
export class DisponibilidadService {
  constructor(@InjectRepository(Disponibilidad) private readonly repo: Repository<Disponibilidad>) {}

  async listar({ servicioId, desde, hasta }: ConsultaDisponibilidadDto) {
    if (desde > hasta) throw new BadRequestException('La fecha inicial no puede ser posterior a la final');

    const cupos = await this.repo.find({
      where: { servicio: { id: servicioId }, fecha: Between(desde, hasta) },
      order: { fecha: 'ASC' },
    });
    return cupos.map((c) => ({ ...c, libres: c.libres }));
  }

  async obtener(id: number, manager?: EntityManager): Promise<Disponibilidad> {
    const repo = manager ? manager.getRepository(Disponibilidad) : this.repo;
    const cupo = await repo.findOneBy({ id });
    if (!cupo) throw new RecursoNoEncontradoError('Disponibilidad', id);
    return cupo;
  }

  /**
   * Ocupa un cupo con una única sentencia UPDATE condicionada.
   * Si dos clientes intentan tomar el último cupo a la vez, la base de datos
   * solo deja pasar una actualización; la otra afecta 0 filas y se rechaza.
   */
  async ocuparCupo(manager: EntityManager, id: number): Promise<void> {
    const resultado = await manager
      .createQueryBuilder()
      .update(Disponibilidad)
      .set({ ocupados: () => 'ocupados + 1' })
      .where('id = :id AND ocupados < capacidad', { id })
      .execute();

    if (!resultado.affected) throw new CupoNoDisponibleError();
  }

  async liberarCupo(manager: EntityManager, id: number): Promise<void> {
    await manager
      .createQueryBuilder()
      .update(Disponibilidad)
      .set({ ocupados: () => 'ocupados - 1' })
      .where('id = :id AND ocupados > 0', { id })
      .execute();
  }
}
