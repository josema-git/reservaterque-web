import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export type TipoServicio = 'PASEO' | 'GUARDERIA' | 'ALOJAMIENTO';

@Entity('servicios')
export class Servicio {
  @ApiProperty() @PrimaryGeneratedColumn() id!: number;
  @ApiProperty() @Column({ type: 'varchar', length: 80 }) nombre!: string;
  @ApiProperty({ enum: ['PASEO', 'GUARDERIA', 'ALOJAMIENTO'] }) @Column({ type: 'varchar', length: 20 }) tipo!: TipoServicio;
  @ApiProperty() @Column({ type: 'varchar', length: 255 }) descripcion!: string;
  @ApiProperty({ description: 'Precio en pesos colombianos' }) @Column({ type: 'int' }) precio!: number;
  @ApiProperty({ description: 'Unidad de cobro, p. ej. "por paseo" o "por noche"' }) @Column({ type: 'varchar', length: 30 }) unidad!: string;
}
