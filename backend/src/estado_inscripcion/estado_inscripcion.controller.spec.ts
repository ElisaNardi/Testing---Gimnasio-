import { Test, TestingModule } from '@nestjs/testing';
import { EstadoInscripcionController } from './estado_inscripcion.controller';
import { EstadoInscripcionService } from './estado_inscripcion.service';

describe('EstadoInscripcionController', () => {
  let controller: EstadoInscripcionController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EstadoInscripcionController],
      providers: [EstadoInscripcionService],
    }).compile();

    controller = module.get<EstadoInscripcionController>(EstadoInscripcionController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
