import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsPositive, Matches } from 'class-validator';

const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/;

export class ConsultaDisponibilidadDto {
  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  servicioId!: number;

  @ApiProperty({ example: '2026-12-01' })
  @Matches(FORMATO_FECHA, { message: 'desde debe tener formato AAAA-MM-DD' })
  desde!: string;

  @ApiProperty({ example: '2026-12-14' })
  @Matches(FORMATO_FECHA, { message: 'hasta debe tener formato AAAA-MM-DD' })
  hasta!: string;
}
