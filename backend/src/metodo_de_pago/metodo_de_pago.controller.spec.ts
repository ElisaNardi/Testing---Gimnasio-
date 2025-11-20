import { Test, TestingModule } from '@nestjs/testing';
import { MetodoDePagoController } from './metodo_de_pago.controller';
import { MetodoDePagoService } from './metodo_de_pago.service';

describe('MetodoDePagoController', () => {
  let controller: MetodoDePagoController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MetodoDePagoController],
      providers: [MetodoDePagoService],
    }).compile();

    controller = module.get<MetodoDePagoController>(MetodoDePagoController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
