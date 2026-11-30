import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { Cuidador } from '../catalogo/cuidador.entity';
import { Servicio } from '../catalogo/servicio.entity';

/**
 * Un cupo: cuántas reservas puede atender un cuidador, para un servicio, en un día.
 * La restricción única evita que existan dos filas para la misma combinación.
 */
@Entity('disponibilidades')
@Unique(['servicio', 'cuidador', 'fecha'])
export class Disponibilidad {
  @ApiProperty() @PrimaryGeneratedColumn() id!: number;
  @ApiProperty({ type: () => Servicio }) @ManyToOne(() => Servicio, { eager: true, nullable: false }) servicio!: Servicio;
  @ApiProperty({ type: () => Cuidador }) @ManyToOne(() => Cuidador, { eager: true, nullable: false }) cuidador!: Cuidador;
  @ApiProperty({ example: '2026-12-05' }) @Column({ type: 'varchar', length: 10 }) fecha!: string;
  @ApiProperty() @Column({ type: 'int' }) capacidad!: number;
  @ApiProperty() @Column({ type: 'int', default: 0 }) ocupados!: number;

  @ApiProperty({ description: 'Cupos libres (calculado)' })
  get libres(): number {
    return Math.max(this.capacidad - this.ocupados, 0);
  }
}
