import { Test, TestingModule } from '@nestjs/testing';
import { HistorialDePesoService } from './historial_de_peso.service';

describe('HistorialDePesoService', () => {
  let service: HistorialDePesoService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [HistorialDePesoService],
    }).compile();

    service = module.get<HistorialDePesoService>(HistorialDePesoService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
