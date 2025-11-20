import { Test, TestingModule } from '@nestjs/testing';
import { planes_entrenamiento_controller } from './plan_entrenamiento.controller';
import { plan_entrenamiento_service } from './plan_entrenamiento.service';

describe('PlanEntrenamientoController', () => {
  let controller: planes_entrenamiento_controller;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [planes_entrenamiento_controller],
      providers: [plan_entrenamiento_service],
    }).compile();

    controller = module.get<planes_entrenamiento_controller>(planes_entrenamiento_controller);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
