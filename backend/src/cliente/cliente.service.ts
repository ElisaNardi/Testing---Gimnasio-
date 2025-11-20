import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { RegisterClienteDto } from './dto/register-cliente.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Cliente } from './entities/cliente.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class ClienteService {
  constructor(
    @InjectRepository(Cliente) 
    private readonly clienteRepository: Repository<Cliente>, // Este contructor se encarga de cargar el repositorio de clientes que vendria a ser la forma por la cual vamos a comunicarnos con la base de datos.
  ) { }

 // Crear cliente
  async create(RegisterClienteDto: RegisterClienteDto): Promise<Cliente> {
    // Verificar si el correo ya existe
    const existingCliente = await this.clienteRepository.findOne({
      where: { correo: RegisterClienteDto.correo }
    });
    if (existingCliente) {
      throw new ConflictException('El correo ya está registrado');
    }
    // Verificar si el DNI ya existe
    const existingDni = await this.clienteRepository.findOne({
      where: { dni: RegisterClienteDto.dni }
    });
    if (existingDni) { // si el DNI ya está registrado
      throw new ConflictException('El DNI ya está registrado');
    }
    const cliente = this.clienteRepository.create(RegisterClienteDto); // crea una instancia de la entidad Cliente
    return await this.clienteRepository.save(cliente); // guarda la instancia en la base de datos
  }

  // Obtener todos los clientes
  async findAll(): Promise<Cliente[]> {
    if(!Cliente){
      throw new ConflictException("No hay ningun cliente registrado");
    }
    return await this.clienteRepository.find({
      where: { eliminado: false }
    });
  }

  // Obtener cliente por ID
  async findOne(id: number): Promise<Cliente> {
    const cliente = await this.clienteRepository.findOne({
      where: { id_cliente: id, eliminado: false }
    });
    if (!cliente) {
      throw new NotFoundException(`Cliente con ID ${id} no encontrado`);
    }
    return cliente;
  }

  // DELETE - Eliminar cliente (borrado lógico)
  async remove(id: number): Promise<void> {
    const cliente = await this.findOne(id);
    if (!cliente) {
      throw new NotFoundException(`Cliente con ID ${id} no encontrado`);
    }
    await this.clienteRepository.update(id, { eliminado: true });
  }
  
  // Obtener cliente por correo
  async findByCorreo(correo: string): Promise<Cliente | null> {
    if (!correo) { 
      throw new Error('No existe ningun cliente con ese correo');
    }
    return this.clienteRepository.findOne({ 
      where: { correo } 
    });
  }

  //Actualizar Contraseña del profesor
  async updatePassword(id: number, newPassword: string): Promise<void> {
    if (!id) {
      throw new Error('ID inválido al actualizar contraseña');
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10); //Hashear la nueva contraseña
    await this.clienteRepository.update({ id_cliente: id }, { contraseña: hashedPassword });// Actualizar la contraseña en la base de datos
  }

  // Actualizar datos del cliente
  async update(id_cliente: number, updateData: Partial<Cliente>): Promise<Cliente> {
    const cliente = await this.findOne(id_cliente); //Busca al cliente por su ID
    if (!cliente) {
      throw new NotFoundException(`Cliente con ID ${id_cliente} no encontrado`);
    }
    Object.assign(cliente, updateData);
    return this.clienteRepository.save(cliente);
  }

}