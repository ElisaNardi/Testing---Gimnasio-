import { Module } from '@nestjs/common';
import { MetodoDePagoService } from './metodo_de_pago.service';
import { MetodoDePagoController } from './metodo_de_pago.controller';
import { MetodoDePago } from './entities/metodo_de_pago.entity';
import { AuthModule } from 'src/auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  controllers: [MetodoDePagoController],
  providers: [MetodoDePagoService],
  exports: [MetodoDePagoService],
  imports: [
    TypeOrmModule.forFeature([MetodoDePago]), 
    AuthModule
  ],
})
export class MetodoDePagoModule {}
