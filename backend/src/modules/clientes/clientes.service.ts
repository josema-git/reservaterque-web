import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { Cliente } from './cliente.entity';
import { DatosClienteDto, DatosMascotaDto } from './clientes.dto';
import { Mascota } from './mascota.entity';

@Injectable()
export class ClientesService {
  constructor(@InjectRepository(Mascota) private readonly mascotas: Repository<Mascota>) {}

  /** Identifica al cliente por correo: si ya existe, actualiza sus datos de contacto. */
  async registrarCliente(manager: EntityManager, datos: DatosClienteDto): Promise<Cliente> {
    const repo = manager.getRepository(Cliente);
    const email = datos.email.trim().toLowerCase();
    const existente = await repo.findOneBy({ email });
    return repo.save(repo.merge(existente ?? repo.create(), { ...datos, email }));
  }

  /** Reutiliza la ficha si el cliente ya registró una mascota con ese nombre. */
  async registrarMascota(manager: EntityManager, cliente: Cliente, datos: DatosMascotaDto): Promise<Mascota> {
    const repo = manager.getRepository(Mascota);
    const existente = await repo.findOne({ where: { cliente: { id: cliente.id }, nombre: datos.nombre.trim() } });
    return repo.save(repo.merge(existente ?? repo.create({ cliente }), { ...datos, nombre: datos.nombre.trim() }));
  }

  listarMascotas(email: string): Promise<Mascota[]> {
    return this.mascotas.find({
      where: { cliente: { email: email.trim().toLowerCase() } },
      order: { nombre: 'ASC' },
    });
  }
}
