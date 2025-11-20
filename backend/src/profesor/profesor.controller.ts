import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, SetMetadata, Req } from '@nestjs/common';
import { ProfesorService } from './profesor.service';
import { RegisterProfesorDto } from './dto/register-profesor.dto';
import { JwtAuthGuard } from 'src/auth/guards/auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { UpdateProfesorDto } from './dto/update-profesor.dto';


@Controller('profesor')
export class ProfesorController {
  constructor(private readonly profesorService: ProfesorService) {}
  
  //Guardianes
  @Post('register')
  create(@Body() registerProfesorDto: RegisterProfesorDto) {
    return this.profesorService.create(registerProfesorDto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Get()
  findAll() {
    return this.profesorService.findAll();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.profesorService.findOne(+id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Patch('me')
  updateProfile(@Req() req, @Body() updateProfesorDto: UpdateProfesorDto) {
          const userId = req.user.id_profesor; // Toma la id del profesor desde el token JWT
          return this.profesorService.update(userId, updateProfesorDto);
      }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Patch('me/password')
  updatePassword(@Req() req, @Body('password') password: string) {
          const userId = req.user.id; // Toma la id del profesor desde el token JWT
          return this.profesorService.updatePassword(userId, password);
      }
  
  @UseGuards(JwtAuthGuard, RolesGuard)
  @SetMetadata('roles', [1])
  @Delete(':id')
  Eliminar(@Param('id') id: string) {
    return this.profesorService.Eliminar(+id);
  }

}
