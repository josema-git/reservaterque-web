import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { randomInt } from 'crypto';
import { DataSource, EntityManager, FindOptionsWhere, Repository } from 'typeorm';
import { RecursoNoEncontradoError, TransicionInvalidaError } from '../../common/errors/dominio.errors';
import { ClientesService } from '../clientes/clientes.service';
import { DisponibilidadService } from '../disponibilidad/disponibilidad.service';
import { accionesDisponibles, AccionReserva, EstadoReserva, liberaCupo, transicionar } from './dominio/maquina-estados';
import { CrearReservaDto } from './dto/crear-reserva.dto';
import { FiltroReservasDto } from './dto/filtro-reservas.dto';
import { Reserva } from './reserva.entity';
import { EVENTOS_RESERVA, EventoReserva } from './reservas.events';

const ALFABETO_CODIGO = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export type ReservaConAcciones = Reserva & { acciones: AccionReserva[] };

@Injectable()
export class ReservasService {
  constructor(
    @InjectRepository(Reserva) private readonly reservas: Repository<Reserva>,
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly disponibilidad: DisponibilidadService,
    private readonly clientes: ClientesService,
    private readonly eventos: EventEmitter2,
  ) {}

  /**
   * Crea la reserva dentro de una transacción: si falla cualquier paso
   * (cupo agotado, datos inválidos) no queda ni el cupo ocupado ni el cliente a medias.
   */
  async crear(dto: CrearReservaDto): Promise<ReservaConAcciones> {
    const id = await this.dataSource.transaction(async (manager) => {
      await this.disponibilidad.ocuparCupo(manager, dto.disponibilidadId);
      const cupo = await this.disponibilidad.obtener(dto.disponibilidadId, manager);
      const cliente = await this.clientes.registrarCliente(manager, dto.cliente);
      const mascota = await this.clientes.registrarMascota(manager, cliente, dto.mascota);

      const repo = manager.getRepository(Reserva);
      const reserva = repo.create({
        codigo: this.generarCodigo(),
        cliente,
        mascota,
        disponibilidad: cupo,
        estado: EstadoReserva.PENDIENTE_PAGO,
        monto: cupo.servicio.precio,
        indicaciones: dto.indicaciones ?? null,
      });
      return (await repo.save(reserva)).id;
    });

    const creada = await this.obtenerEntidad(id);
    this.eventos.emit(EVENTOS_RESERVA.CREADA, EventoReserva.desde(creada));
    return this.presentar(creada);
  }

  async listar(filtro: FiltroReservasDto): Promise<ReservaConAcciones[]> {
    const where: FindOptionsWhere<Reserva> = {};
    if (filtro.email) where.cliente = { email: filtro.email.trim().toLowerCase() };
    if (filtro.estado) where.estado = filtro.estado;
    const lista = await this.reservas.find({ where, order: { creadaEn: 'DESC' } });
    return lista.map((r) => this.presentar(r));
  }

  async obtener(id: number): Promise<ReservaConAcciones> {
    return this.presentar(await this.obtenerEntidad(id));
  }

  async aplicarAccion(id: number, accion: AccionReserva): Promise<ReservaConAcciones> {
    const actualizada = await this.dataSource.transaction(async (manager) => {
      const reserva = await this.obtenerEntidad(id, manager);
      const anterior = reserva.estado;
      reserva.estado = transicionar(anterior, accion);
      if (liberaCupo(anterior, reserva.estado)) {
        await this.disponibilidad.liberarCupo(manager, reserva.disponibilidad.id);
      }
      return manager.getRepository(Reserva).save(reserva);
    });

    if (actualizada.estado === EstadoReserva.CANCELADA) {
      this.eventos.emit(EVENTOS_RESERVA.CANCELADA, EventoReserva.desde(actualizada));
    }
    return this.presentar(actualizada);
  }

  /**
   * Pasa la reserva de PENDIENTE_PAGO a CONFIRMADA (pagar + confirmar).
   * El UPDATE condicionado evita que dos pagos simultáneos confirmen la misma reserva.
   */
  async confirmarTrasPago(manager: EntityManager, reserva: Reserva): Promise<void> {
    const destino = transicionar(transicionar(reserva.estado, 'PAGAR'), 'CONFIRMAR');
    const resultado = await manager
      .createQueryBuilder()
      .update(Reserva)
      .set({ estado: destino })
      .where('id = :id AND estado = :estado', { id: reserva.id, estado: EstadoReserva.PENDIENTE_PAGO })
      .execute();
    if (!resultado.affected) throw new TransicionInvalidaError(reserva.estado, 'pagar');
  }

  async obtenerEntidad(id: number, manager?: EntityManager): Promise<Reserva> {
    const repo = manager ? manager.getRepository(Reserva) : this.reservas;
    const reserva = await repo.findOneBy({ id });
    if (!reserva) throw new RecursoNoEncontradoError('Reserva', id);
    return reserva;
  }

  presentar(reserva: Reserva): ReservaConAcciones {
    return Object.assign(reserva, { acciones: accionesDisponibles(reserva.estado) });
  }

  private generarCodigo(): string {
    let codigo = 'RT-';
    for (let i = 0; i < 5; i++) codigo += ALFABETO_CODIGO[randomInt(ALFABETO_CODIGO.length)];
    return codigo;
  }
}
