import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';

/** Acciones que la administración puede ejecutar a mano. Pagar y confirmar las hace el sistema. */
export const ACCIONES_ADMIN = ['INICIAR', 'COMPLETAR', 'CANCELAR'] as const;
export type AccionAdmin = (typeof ACCIONES_ADMIN)[number];

export class CambiarEstadoDto {
  @ApiProperty({ enum: ACCIONES_ADMIN })
  @IsIn(ACCIONES_ADMIN, { message: `accion debe ser una de: ${ACCIONES_ADMIN.join(', ')}` })
  accion!: AccionAdmin;
}
