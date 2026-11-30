import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogoController } from './catalogo.controller';
import { CatalogoService } from './catalogo.service';
import { Cuidador } from './cuidador.entity';
import { Servicio } from './servicio.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Servicio, Cuidador])],
  controllers: [CatalogoController],
  providers: [CatalogoService],
  exports: [CatalogoService, TypeOrmModule],
})
export class CatalogoModule {}
