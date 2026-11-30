import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiQuery, ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notificacion } from './notificacion.entity';

@ApiTags('Notificaciones')
@Controller('notificaciones')
export class NotificacionesController {
  constructor(@InjectRepository(Notificacion) private readonly repo: Repository<Notificacion>) {}

  @Get()
  @ApiQuery({ name: 'email', required: true })
  @ApiOkResponse({ type: [Notificacion] })
  listar(@Query('email') email = '') {
    return this.repo.find({ where: { destinatario: email.trim().toLowerCase() }, order: { creadaEn: 'DESC' } });
  }
}
