import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Mascota } from './mascota.entity';

@Entity('clientes')
export class Cliente {
  @ApiProperty() @PrimaryGeneratedColumn() id!: number;
  @ApiProperty() @Column({ type: 'varchar', length: 80 }) nombre!: string;
  @ApiProperty() @Column({ type: 'varchar', length: 120, unique: true }) email!: string;
  @ApiProperty() @Column({ type: 'varchar', length: 20 }) telefono!: string;
  @OneToMany(() => Mascota, (m) => m.cliente) mascotas!: Mascota[];
}
