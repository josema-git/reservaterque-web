import { ApiProperty } from '@nestjs/swagger';
import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

/** Bandeja de salida: en producción un adaptador SMTP la enviaría; aquí queda registrada y visible. */
@Entity('notificaciones')
export class Notificacion {
  @ApiProperty() @PrimaryGeneratedColumn() id!: number;
  @ApiProperty() @Column({ type: 'varchar', length: 120 }) destinatario!: string;
  @ApiProperty() @Column({ type: 'varchar', length: 120 }) asunto!: string;
  @ApiProperty() @Column({ type: 'varchar', length: 600 }) mensaje!: string;
  @ApiProperty() @Column({ type: 'varchar', length: 12 }) codigoReserva!: string;
  @ApiProperty() @CreateDateColumn() creadaEn!: Date;
}
