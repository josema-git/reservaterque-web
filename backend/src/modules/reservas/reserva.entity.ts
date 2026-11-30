import { ApiProperty } from '@nestjs/swagger';
import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Cliente } from '../clientes/cliente.entity';
import { Mascota } from '../clientes/mascota.entity';
import { Disponibilidad } from '../disponibilidad/disponibilidad.entity';
import { EstadoReserva } from './dominio/maquina-estados';

@Entity('reservas')
export class Reserva {
  @ApiProperty() @PrimaryGeneratedColumn() id!: number;
  @ApiProperty({ example: 'RT-7K2Q9' }) @Column({ type: 'varchar', length: 12, unique: true }) codigo!: string;
  @ApiProperty({ type: () => Cliente }) @ManyToOne(() => Cliente, { eager: true, nullable: false }) cliente!: Cliente;
  @ApiProperty({ type: () => Mascota }) @ManyToOne(() => Mascota, { eager: true, nullable: false }) mascota!: Mascota;
  @ApiProperty({ type: () => Disponibilidad })
  @ManyToOne(() => Disponibilidad, { eager: true, nullable: false })
  disponibilidad!: Disponibilidad;
  @ApiProperty({ enum: EstadoReserva }) @Column({ type: 'varchar', length: 20 }) estado!: EstadoReserva;
  @ApiProperty({ description: 'Valor a pagar en COP' }) @Column({ type: 'int' }) monto!: number;
  @ApiProperty({ required: false }) @Column({ type: 'varchar', length: 300, nullable: true }) indicaciones?: string | null;
  @ApiProperty() @CreateDateColumn() creadaEn!: Date;
  @ApiProperty() @UpdateDateColumn() actualizadaEn!: Date;
}
