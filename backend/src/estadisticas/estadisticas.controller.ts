import { Controller, Get } from '@nestjs/common';
import { EstadisticasService } from './estadisticas.service';

@Controller('estadisticas')
export class EstadisticasController {
  constructor(private readonly estadisticasService: EstadisticasService) {}

  @Get('ingresos-mes')
  async ingresosPorMes() {
    return this.estadisticasService.ingresosPorMes();
  }

  @Get('distribucion-planes')
  async distribucionPlanes() {
    return this.estadisticasService.distribucionPlanes();
  }

  @Get('clientes-estado')
  async clientesPorEstado() {
    return this.estadisticasService.clientesPorEstado();
  }
}
