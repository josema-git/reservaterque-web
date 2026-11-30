import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RecursoNoEncontradoError } from '../../common/errors/dominio.errors';
import { Cuidador } from './cuidador.entity';
import { Servicio } from './servicio.entity';

@Injectable()
export class CatalogoService {
  constructor(
    @InjectRepository(Servicio) private readonly servicios: Repository<Servicio>,
    @InjectRepository(Cuidador) private readonly cuidadores: Repository<Cuidador>,
  ) {}

  listarServicios(): Promise<Servicio[]> {
    return this.servicios.find({ order: { precio: 'ASC' } });
  }

  async obtenerServicio(id: number): Promise<Servicio> {
    const servicio = await this.servicios.findOneBy({ id });
    if (!servicio) throw new RecursoNoEncontradoError('Servicio', id);
    return servicio;
  }

  listarCuidadores(): Promise<Cuidador[]> {
    return this.cuidadores.find({ where: { activo: true }, order: { nombre: 'ASC' } });
  }
}
