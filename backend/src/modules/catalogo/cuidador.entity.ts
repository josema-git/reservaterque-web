import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('cuidadores')
export class Cuidador {
  @ApiProperty() @PrimaryGeneratedColumn() id!: number;
  @ApiProperty() @Column({ type: 'varchar', length: 80 }) nombre!: string;
  @ApiProperty() @Column({ type: 'varchar', length: 255 }) perfil!: string;
  @ApiProperty() @Column({ type: 'boolean', default: true }) activo!: boolean;
}
