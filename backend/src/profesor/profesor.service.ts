import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Profesor } from './entities/profesor.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RegisterProfesorDto } from './dto/register-profesor.dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class ProfesorService {
  constructor( // Inyección de dependencias del repositorio de Profesor
    @InjectRepository(Profesor)
    private readonly profesorRepository: Repository<Profesor>,
  ) { }

  // CREATE - Crear profesor
  async create(dto: RegisterProfesorDto) {
    // Verificar si el correo ya existe
    const existingProfesor = await this.profesorRepository.findOne({
      where: { correo: dto.correo }
    });
    if (existingProfesor) { // Verificar si el correo ya está registrado
      throw new ConflictException('El correo ya está registrado');
    }
    // Verificar si el DNI ya existe
    const existingDni = await this.profesorRepository.findOne({
      where: { dni: dto.dni }
    });
    if (existingDni) { // si el DNI ya está registrado
      throw new ConflictException('El DNI ya está registrado');
    }
    const profesor = this.profesorRepository.create(dto);// crea una instancia de la entidad Profesor
    return await this.profesorRepository.save(profesor);// guarda la instancia en la base de datos
  }

  // Obtener todos los profesores
  async findAll(): Promise<Profesor[]> {
    return await this.profesorRepository.find({
      where: { eliminado: false }
    });
  }

  // Obtener profesor por ID
  async findOne(id: number): Promise<Profesor> {
    const profesor = await this.profesorRepository.findOne({
      where: { id_profesor: id, eliminado: false }
    });
    if (!profesor) { // Verificar si el profesor existe
      throw new NotFoundException(`Profesor con ID ${id} no encontrado`);
    }
    return profesor;
  }

  //Eliminar profesor (borrado lógico)
  async Eliminar(id: number): Promise<void> {
    const profesor = await this.findOne(id);
    if (!profesor) {  
      throw new NotFoundException(`Profesor con ID ${id} no encontrado`);
    }
    await this.profesorRepository.update(id, { eliminado: true });
  }

  // Obtener profesor por correo
  async findByCorreo(correo: string): Promise<Profesor | null> {
    if (!correo) {
      throw new Error('Correo inválido al buscar profesor');
    }
    return this.profesorRepository.findOne({
      where: { correo }
    });
  }

  //Actualizar Contraseña del profesor
  async updatePassword(id: number, newPassword: string): Promise<void> {
    if (!id) {
      throw new Error('ID inválido al actualizar contraseña');
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10); //Hashear la nueva contraseña
    await this.profesorRepository.update({ id_profesor: id }, { contraseña: hashedPassword });// Actualizar la contraseña en la base de datos
  }

  // Actualizar datos del profesor
  async update(id_profesor: number, updateData: Partial<Profesor>): Promise<Profesor> {
    const profesor = await this.findOne(id_profesor); //Busca al profesor por su ID
    if (!profesor) {
      throw new NotFoundException(`Profesor con ID ${id_profesor} no encontrado`);
    }
    Object.assign(profesor, updateData);
    return this.profesorRepository.save(profesor);
  }
  
}

