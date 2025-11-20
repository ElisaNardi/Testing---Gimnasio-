import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { sign, verify, SignOptions } from 'jsonwebtoken';
import { Cliente } from 'src/cliente/entities/cliente.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Profesor } from 'src/profesor/entities/profesor.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    @InjectRepository(Profesor)
    private profesorRepository: Repository<Profesor>,
    @InjectRepository(Cliente)
    private clienteRepository: Repository<Cliente>,
  ) { }

  private readonly refreshConfig = {
    secret: 'refreshSecret',
    expiresIn: '1d',
  };

  async login(loginDto: { email: string; password: string }) {
    let usuarioEncontrado: any = null;
    let roleId = 0;

    // Buscar en profesores
    const profesor = await this.profesorRepository.findOne({
      where: { correo: loginDto.email, eliminado: false },
      relations: ['rol']
    });

    if (profesor) {
      const passwordValida = await bcrypt.compare(loginDto.password, profesor.contraseña);
      if (!passwordValida) {
        throw new UnauthorizedException('Contraseña incorrecta');
      }
      usuarioEncontrado = profesor;
      if (!profesor.rol) {
        throw new UnauthorizedException('Usuario sin rol asignado');
      }
      roleId = profesor.rol.id_rol;
    }

    // Buscar en clientes
    if (!usuarioEncontrado) {
      const cliente = await this.clienteRepository.findOne({
        where: { correo: loginDto.email, eliminado: false },
        relations: ['rol']
      });

      if (cliente) {
        const passwordValida = await bcrypt.compare(loginDto.password, cliente.contraseña);
        if (!passwordValida) {
          throw new UnauthorizedException('Contraseña incorrecta');
        }
        usuarioEncontrado = cliente;
        if (!cliente.rol) {
          throw new UnauthorizedException('Usuario sin rol asignado');
        }
        roleId = cliente.rol.id_rol;
      }
    }

    if (!usuarioEncontrado) {
      throw new UnauthorizedException('Usuario no encontrado');
    }

    const tokenPayload = {
      id: usuarioEncontrado.id_profesor || usuarioEncontrado.id_cliente,
      correo: usuarioEncontrado.correo,
      roleId: roleId,
      nombre: usuarioEncontrado.nombre,
      apellido: usuarioEncontrado.apellido,
    };

    const accessToken = this.jwtService.sign(tokenPayload);
    const refreshToken = this.generateRefreshToken(tokenPayload);

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
      user: {
        id: usuarioEncontrado.id_profesor || usuarioEncontrado.id_cliente,
        correo: usuarioEncontrado.correo,
        nombre: usuarioEncontrado.nombre,
        apellido: usuarioEncontrado.apellido,
        roleId: roleId,
      },
    };
  }

  generateToken(payload: { id: number; correo: string; roleId: number }): string {
    return this.jwtService.sign(payload);
  }

  generateRefreshToken(payload: { id: number; correo: string; roleId: number }): string {
    return sign(payload, this.refreshConfig.secret, {
      expiresIn: this.refreshConfig.expiresIn,
    } as SignOptions);
  }

  validateToken(token: string): any {
    try {
      return this.jwtService.verify(token);
    } catch {
      throw new UnauthorizedException();
    }
  }

  refreshToken(refreshToken: string) {
    try {
      const payload = verify(refreshToken, this.refreshConfig.secret) as any;
      const accessToken = this.generateToken({
        id: payload.id,
        correo: payload.correo,
        roleId: payload.roleId
      });
      return { accessToken };
    } catch {
      throw new UnauthorizedException();
    }
  }
}