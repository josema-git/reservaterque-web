import { ApiProperty } from '@nestjs/swagger';
import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Reserva } from '../reservas/reserva.entity';
import { MetodoPago } from './estrategias/estrategia-pago';

/** Cada intento queda registrado, aprobado o no: es la base de la conciliación. Nunca se guarda el número de tarjeta. */
@Entity('pagos')
export class Pago {
  @ApiProperty() @PrimaryGeneratedColumn() id!: number;
  @ManyToOne(() => Reserva, { nullable: false, onDelete: 'CASCADE' }) reserva!: Reserva;
  @ApiProperty({ enum: ['TARJETA', 'PSE', 'NEQUI'] }) @Column({ type: 'varchar', length: 10 }) metodo!: MetodoPago;
  @ApiProperty() @Column({ type: 'int' }) monto!: number;
  @ApiProperty() @Column({ type: 'boolean' }) aprobado!: boolean;
  @ApiProperty() @Column({ type: 'varchar', length: 40 }) referencia!: string;
  @ApiProperty() @Column({ type: 'varchar', length: 80 }) detalle!: string;
  @ApiProperty({ required: false }) @Column({ type: 'varchar', length: 120, nullable: true }) motivo?: string | null;
  @ApiProperty() @CreateDateColumn() creadoEn!: Date;
}
