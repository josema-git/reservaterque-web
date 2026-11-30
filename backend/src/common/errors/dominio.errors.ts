import { ConflictException, HttpException, HttpStatus, NotFoundException } from '@nestjs/common';

export class RecursoNoEncontradoError extends NotFoundException {
  constructor(recurso: string, id: string | number) {
    super(`${recurso} con id ${id} no existe`);
  }
}

export class CupoNoDisponibleError extends ConflictException {
  constructor() {
    super('El cupo seleccionado ya no está disponible. Elige otra fecha o cuidador.');
  }
}

export class TransicionInvalidaError extends ConflictException {
  constructor(desde: string, accion: string) {
    super(`No se puede ${accion} una reserva en estado ${desde}`);
  }
}

export class PagoRechazadoError extends HttpException {
  constructor(motivo: string) {
    super(`Pago rechazado: ${motivo}`, HttpStatus.PAYMENT_REQUIRED);
  }
}
