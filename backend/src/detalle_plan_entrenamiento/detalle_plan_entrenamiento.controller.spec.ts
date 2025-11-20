import { Test, TestingModule } from '@nestjs/testing';
import { DetallePlanEntrenamientoController } from './detalle_plan_entrenamiento.controller';
import { DetallePlanEntrenamientoService } from './detalle_plan_entrenamiento.service';

describe('DetallePlanEntrenamientoController', () => {
  let controller: DetallePlanEntrenamientoController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DetallePlanEntrenamientoController],
      providers: [DetallePlanEntrenamientoService],
    }).compile();

    controller = module.get<DetallePlanEntrenamientoController>(DetallePlanEntrenamientoController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
