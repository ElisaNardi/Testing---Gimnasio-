import { Module } from '@nestjs/common';
import { HistorialDePesoService } from './historial_de_peso.service';
import { HistorialDePesoController } from './historial_de_peso.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HistorialDePeso } from './entities/historial_de_peso.entity';
import { AuthModule } from 'src/auth/auth.module';
import { Cliente } from 'src/cliente/entities/cliente.entity';

@Module({
  imports: [TypeOrmModule.forFeature([HistorialDePeso, Cliente]),AuthModule],
  controllers: [HistorialDePesoController],
  providers: [HistorialDePesoService],
  exports: [HistorialDePesoService],
})
export class HistorialDePesoModule {}
