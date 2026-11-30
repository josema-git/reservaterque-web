import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsOptional } from 'class-validator';
import { EstadoReserva } from '../dominio/maquina-estados';

export class FiltroReservasDto {
  @ApiPropertyOptional() @IsOptional() @IsEmail() email?: string;
  @ApiPropertyOptional({ enum: EstadoReserva }) @IsOptional() @IsEnum(EstadoReserva) estado?: EstadoReserva;
}
