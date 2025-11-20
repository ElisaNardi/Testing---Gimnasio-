import { Module } from '@nestjs/common'; 
import { TypeOrmModule } from '@nestjs/typeorm';// Permite registrar entidades/repositorios de TypeORM en este módulo.
import { Plan_entrenamiento} from './entities/plan_entrenamiento.entity'; //  Entity (mapea la tabla 'plan_entrenamiento').
import { PlanEntrenamientoService } from './plan_entrenamiento.service';  // Service (lógica de negocio) que vamos a proveer.
import { PlanEntrenamientoController } from './plan_entrenamiento.controller'; // Controller (expone endpoints HTTP).
import { AuthModule } from 'src/auth/auth.module';
import { Inscripcion } from 'src/inscripcion/entities/inscripcion.entity';
import { Detalle_plan_entrenamiento } from 'src/detalle_plan_entrenamiento/entities/detalle_plan_entrenamiento.entity';

@Module({//Marca la clase como un Módulo de Nest.
  imports: [ // Otros módulos que este módulo necesita para funcionar.
    TypeOrmModule.forFeature([Plan_entrenamiento, Inscripcion, Detalle_plan_entrenamiento]),// Registra el Repository<PlanEntrenamiento> para inyección (DI).
    AuthModule
  ],
  controllers: [//Controllers que viven dentro de este módulo (reciben requests).
    PlanEntrenamientoController,// controller para /planes-entrenamiento.
  ],
  providers: [//Providers (servicios, factories, etc.) que este módulo ofrece.
    PlanEntrenamientoService, // service; Nest lo podrá inyectar donde haga falta.
  ],
  exports: [PlanEntrenamientoService], // Exportar el service por si otro módulo lo necesita.
})
export class PlanEntrenamientoModule {}// Clase vacía; el "valor" está en el decorador de arriba.
