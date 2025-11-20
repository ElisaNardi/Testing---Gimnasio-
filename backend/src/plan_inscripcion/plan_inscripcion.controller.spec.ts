import { Test, TestingModule } from '@nestjs/testing';
import { PlanInscripcionController } from './plan_inscripcion.controller';
import { PlanInscripcionService } from './plan_inscripcion.service';

describe('PlanInscripcionController', () => {
  let controller: PlanInscripcionController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PlanInscripcionController],
      providers: [PlanInscripcionService],
    }).compile();

    controller = module.get<PlanInscripcionController>(PlanInscripcionController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
