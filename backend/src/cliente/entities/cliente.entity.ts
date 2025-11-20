import { Inscripcion } from 'src/inscripcion/entities/inscripcion.entity';
import { Entity, Column, PrimaryGeneratedColumn, OneToOne, BeforeInsert, BeforeUpdate, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { Rol } from 'src/rol/entities/rol.entity';
import { HistorialDePeso } from 'src/historial_de_peso/entities/historial_de_peso.entity';
@Entity('Cliente')
export class Cliente {
    static contraseña(contraseña: string, contraseña1: any) {
      throw new Error('Method not implemented.');
    }
    @PrimaryGeneratedColumn()
    id_cliente: number; //PK

    @Column({ length: 100 })
    nombre: string;

    @Column({ length: 100 })
    apellido: string;

    @Column({ unique: true }) // Correo unico
    correo: string;

    @Column({ length: 10 }) 
    telefono: string;

    @Column({ unique: true }) // DNI Unico
    dni: string;

    @Column({})
    direccion: string;

    @Column({})
    fecha_nacimiento: Date;

    @Column({ length: 500})
    estadoSalud: String;

    @Column({}) // Por defecto la contraseña es el dni
    contraseña: string;

    @BeforeInsert()
    @BeforeUpdate()
    async handlePassword() {
        // Establecer contraseña por defecto si no existe
        if (!this.contraseña) {
            this.contraseña = this.dni;
        }
        //Hashear solo si la contraseña no está ya hasheada
        if (this.contraseña && !this.contraseña.startsWith('$2a$')) {
            this.contraseña = await bcrypt.hash(this.contraseña, 10);
        }
    }
    async comparePassword(attempt: string): Promise<boolean> {
        return await bcrypt.compare(attempt, this.contraseña);
    }

    @ManyToOne(() => Rol, { eager: true })
    @JoinColumn({ name: 'id_rol' })
    rol: Rol;

    @BeforeInsert()
    setDefaultRol() {
        // Si no se asignó un rol, establecer cliente (ID 2) por defecto
        if (!this.rol) {
            // Crear un objeto rol con ID 2 (esto será reemplazado por la relación real)
            this.rol = { id_rol: 2 } as Rol;
        }
    }

    @OneToOne(() => Inscripcion, (inscripcion) => inscripcion.cliente)
    inscripcion: Inscripcion;

    @OneToMany(() => HistorialDePeso, historial => historial.cliente)
    historialPeso: HistorialDePeso[];

    @Column({default: false}) // Se Crea con el estado false (no esta eliminado)
    eliminado: boolean;
    

}
