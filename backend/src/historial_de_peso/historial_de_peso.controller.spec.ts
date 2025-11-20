import { Test, TestingModule } from '@nestjs/testing';
import { HistorialDePesoController } from './historial_de_peso.controller';
import { HistorialDePesoService } from './historial_de_peso.service';

describe('HistorialDePesoController', () => {
  let controller: HistorialDePesoController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HistorialDePesoController],
      providers: [HistorialDePesoService],
    }).compile();

    controller = module.get<HistorialDePesoController>(HistorialDePesoController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
