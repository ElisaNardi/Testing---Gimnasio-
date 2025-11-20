import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, SetMetadata, Req } from '@nestjs/common';
import { CobroService } from './cobro.service';
import { JwtAuthGuard } from 'src/auth/guards/auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';

@Controller('cobro')
export class CobroController {
  constructor(private readonly cobroService: CobroService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Post()
  async registrarCobro(@Req() req, @Body() RegisterCobroDto: any) {
    const cobro = await this.cobroService.registrarCobro(req.user.id, RegisterCobroDto);
    return cobro;
  }

  // Get mis cobros
  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [2])
  @Get('me')
  async getMeCobro(@Req() req) {
    const cobro = await this.cobroService.obtenerCobrosPorAlumno(req.user.id);
    return cobro;
  }

  //Get Cobro ID
  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Get(':id')
  async obtenerCobrosPorAlumno(@Param('id') alumnoId: string) {
    const cobros = await this.cobroService.obtenerCobrosPorAlumno(+alumnoId);
    return cobros;
  }

  //Get Todos los cobros
  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Get()
  findAll() {
    return this.cobroService.findAll();
  }

  // Eliminar Un cobro

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.cobroService.remove(+id);
  }
}