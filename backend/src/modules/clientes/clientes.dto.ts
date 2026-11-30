import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsIn, IsOptional, IsString, Length, Matches, MaxLength } from 'class-validator';
import { Especie } from './mascota.entity';

export class DatosClienteDto {
  @ApiProperty({ example: 'Laura Gómez' })
  @IsString()
  @Length(3, 80)
  nombre!: string;

  @ApiProperty({ example: 'laura@correo.com' })
  @IsEmail({}, { message: 'El correo no es válido' })
  email!: string;

  @ApiProperty({ example: '3001234567' })
  @Matches(/^3\d{9}$/, { message: 'El celular debe tener 10 dígitos y empezar por 3' })
  telefono!: string;
}

export class DatosMascotaDto {
  @ApiProperty({ example: 'Toby' })
  @IsString()
  @Length(1, 60)
  nombre!: string;

  @ApiProperty({ enum: ['PERRO', 'GATO'] })
  @IsIn(['PERRO', 'GATO'])
  especie!: Especie;

  @ApiPropertyOptional({ example: 'Criollo' })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  raza?: string;

  @ApiPropertyOptional({ example: 'Alérgico al pollo. Se pone nervioso con perros grandes.' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  notas?: string;
}
