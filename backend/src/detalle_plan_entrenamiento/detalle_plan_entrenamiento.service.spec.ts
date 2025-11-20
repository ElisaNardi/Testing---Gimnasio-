import { Test, TestingModule } from '@nestjs/testing';
import { DetallePlanEntrenamientoService } from './detalle_plan_entrenamiento.service';

describe('DetallePlanEntrenamientoService', () => {
  let service: DetallePlanEntrenamientoService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DetallePlanEntrenamientoService],
    }).compile();

    service = module.get<DetallePlanEntrenamientoService>(DetallePlanEntrenamientoService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
