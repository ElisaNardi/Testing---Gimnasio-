import { Test, TestingModule } from '@nestjs/testing';
import { PlanInscripcionService } from './plan_inscripcion.service';

describe('PlanInscripcionService', () => {
  let service: PlanInscripcionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PlanInscripcionService],
    }).compile();

    service = module.get<PlanInscripcionService>(PlanInscripcionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
