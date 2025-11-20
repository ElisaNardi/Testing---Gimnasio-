import { Entity, PrimaryGeneratedColumn, Column, OneToMany, JoinColumn, BeforeInsert, BeforeUpdate, ManyToOne } from 'typeorm'; //traduce la entidad a la base de datos
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import * as bcrypt from 'bcryptjs';
import { Cobro } from 'src/cobro/entities/cobro.entity';
import { Rol } from 'src/rol/entities/rol.entity';

@Entity("profesor") //nombre de la tabla en la base de datos
export class Profesor {
    @PrimaryGeneratedColumn() //clave primaria autogenerada
    id_profesor: number;

    @Column() //columna de la tabla
    nombre: string;

    @Column()
    apellido: string;

    @Column()
    dni: string;

    @Column()
    direccion: string;

    @Column({ nullable: true, length: 10 })
    telefono: string;

    @Column()
    correo: string; // correo unico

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
        // Si no se asignó un rol, establecer profesor (ID 1) por defecto
        if (!this.rol) {
            // Crear un objeto rol con ID 1 (esto será reemplazado por la relación real)
            this.rol = { id_rol: 1 } as Rol;
        }
    }

    // Relación con Inscripción 
    //Cada inscripción está vinculada con un único profesor.
    //Un profesor puede tener muchas inscripciones asignadas (los alumnos que entrena).
    @OneToMany(() => Inscripcion, (inscripcion) => inscripcion.profesor)
    inscripciones: Inscripcion[];

    @Column({ default: false }) // Por defecto no está eliminado
    eliminado: boolean;
}
