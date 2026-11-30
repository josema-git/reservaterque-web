import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Cliente } from './cliente.entity';

export type Especie = 'PERRO' | 'GATO';

/** Ficha de la mascota: lo que hoy vive en chats y en la memoria de los cuidadores. */
@Entity('mascotas')
export class Mascota {
  @ApiProperty() @PrimaryGeneratedColumn() id!: number;
  @ApiProperty() @Column({ type: 'varchar', length: 60 }) nombre!: string;
  @ApiProperty({ enum: ['PERRO', 'GATO'] }) @Column({ type: 'varchar', length: 10 }) especie!: Especie;
  @ApiProperty({ required: false }) @Column({ type: 'varchar', length: 60, nullable: true }) raza?: string | null;
  @ApiProperty({ required: false, description: 'Alergias, alimentación, comportamiento' })
  @Column({ type: 'varchar', length: 500, nullable: true })
  notas?: string | null;
  @ManyToOne(() => Cliente, (c) => c.mascotas, { nullable: false, onDelete: 'CASCADE' }) cliente!: Cliente;
}
