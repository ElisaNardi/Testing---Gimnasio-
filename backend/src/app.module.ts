import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { EjercicioModule } from './ejercicio/ejercicio.module';
import { InscripcionModule } from './inscripcion/inscripcion.module';
import { ProfesorModule } from './profesor/profesor.module';
import { PlanEntrenamientoModule } from './plan_entrenamiento/plan_entrenamiento.module';
import { ClienteModule } from './cliente/cliente.module';
import { CobroModule } from './cobro/cobro.module';
import { PlanInscripcionModule } from './plan_inscripcion/plan_inscripcion.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { MetodoDePagoModule } from './metodo_de_pago/metodo_de_pago.module';
import { tipo_ejercicio_module } from './tipo_ejercicio/tipo_ejercicio.module';
import { DetallePlanEntrenamientoModule } from './detalle_plan_entrenamiento/detalle_plan_entrenamiento.module';
import { EstadoInscripcionModule } from './estado_inscripcion/estado_inscripcion.module';
import { RolModule } from './rol/rol.module';
import { HistorialDePesoModule } from './historial_de_peso/historial_de_peso.module';
import { NotificacionModule } from './notificacion/notificacion.module';
import { EstadisticasModule } from './estadisticas/estadisticas.module';
import { config } from 'process';
import { ConfigModule } from '@nestjs/config';
  
@Module({
  imports: [
  ConfigModule.forRoot({ isGlobal: true }),
  EjercicioModule, 
    tipo_ejercicio_module,
    InscripcionModule, 
    ProfesorModule, 
    PlanEntrenamientoModule, 
    ClienteModule, 
    CobroModule, 
    PlanInscripcionModule,
    AuthModule,
    MetodoDePagoModule,
    DetallePlanEntrenamientoModule,
    TypeOrmModule.forRoot({
      type: 'postgres', // Tipo de base de datos PostgreSQL
      host: 'localhost', // Usar 'localhost' para conectarse al contenedor desde la máquina host
      port: 5434, 
      username: 'admin', // Usuario mapeado en docker-compose.yml
      password: 'admin', // Contraseña mapeada en docker-compose.yml
      database: 'db_gym', // Nombre de la base de datos mapeada en docker-compose.yml
      entities: [__dirname + '/**/*.entity{.ts,.js}'], // Asegúrate de que las entidades estén correctamente ubicadas
      synchronize: true, 
    }),
    EstadoInscripcionModule,
    RolModule,
    HistorialDePesoModule,
    EstadisticasModule,
  NotificacionModule,
  ],
  controllers: [AppController],
  providers: [AppService],
  exports: [TypeOrmModule],

})
export class AppModule {}
