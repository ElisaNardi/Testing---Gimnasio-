import { Test, TestingModule } from '@nestjs/testing';
import { EstadoInscripcionService } from './estado_inscripcion.service';

describe('EstadoInscripcionService', () => {
  let service: EstadoInscripcionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [EstadoInscripcionService],
    }).compile();

    service = module.get<EstadoInscripcionService>(EstadoInscripcionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
