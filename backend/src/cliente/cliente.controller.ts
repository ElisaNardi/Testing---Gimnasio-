import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, SetMetadata, Req } from '@nestjs/common';
import { ClienteService  } from './cliente.service';
import { RegisterClienteDto } from './dto/register-cliente.dto';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { JwtAuthGuard } from 'src/auth/guards/auth.guard';
import { UpdateClienteDto } from './dto/update-cliente.dto';


@Controller('cliente')
export class ClienteController {
    constructor(private readonly clienteService: ClienteService) {}

    @UseGuards(JwtAuthGuard, RolesGuard)
    @SetMetadata('roles', [1])
    @Post('register')
    async register(@Body() registerClienteDto: RegisterClienteDto) {
        return this.clienteService.create(registerClienteDto);
    }   

    @UseGuards(JwtAuthGuard, RolesGuard)
    @SetMetadata('roles', [2])
    @Get('me')
    async getProfil(@Req() req) {
        const userId = req.user.id_cliente; // Asegúrate de que el token JWT incluya el id_cliente
        return this.clienteService.findOne(userId);
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @SetMetadata('roles', [1])
    @Get()
    async findAll() {
        return this.clienteService.findAll();
    }
    
    @UseGuards(JwtAuthGuard, RolesGuard)
    @SetMetadata('roles', [1])
    @Get(':id')
    async findOne(@Param('id') id: string) {
        return this.clienteService.findOne(+id);
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @SetMetadata('roles', [1])
    @Delete(':id')
    async remove(@Param('id') id: string) {
        return this.clienteService.remove(+id);
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @SetMetadata('roles', [2])
    @Patch('me')
    updateProfile(@Req() req, @Body() updateClienteDto: UpdateClienteDto) {
        const userId = req.user.id_cliente; // Toma la id del cliente desde el token JWT
        return this.clienteService.update(userId, updateClienteDto);
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @SetMetadata('roles', [2])
    @Patch('me/password')
    updatePassword(@Req() req, @Body('password') password: string) {
            const userId = req.user.id_cliente; // Toma la id del cliente desde el token JWT
            return this.clienteService.updatePassword(userId, password);
        }

}