import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsPositive, IsString, MaxLength, ValidateNested } from 'class-validator';
import { DatosClienteDto, DatosMascotaDto } from '../../clientes/clientes.dto';

export class CrearReservaDto {
  @ApiProperty({ example: 1, description: 'Id del cupo elegido' })
  @IsInt()
  @IsPositive()
  disponibilidadId!: number;

  @ApiProperty({ type: DatosClienteDto })
  @ValidateNested()
  @Type(() => DatosClienteDto)
  cliente!: DatosClienteDto;

  @ApiProperty({ type: DatosMascotaDto })
  @ValidateNested()
  @Type(() => DatosMascotaDto)
  mascota!: DatosMascotaDto;

  @ApiPropertyOptional({ example: 'Recoger en portería, torre 2' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  indicaciones?: string;
}
