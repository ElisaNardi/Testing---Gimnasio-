import { Cliente } from "src/cliente/entities/cliente.entity";
import { Profesor } from "src/profesor/entities/profesor.entity";
import { Column, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";

@Entity('rol')
export class Rol {
    @PrimaryGeneratedColumn()
    id_rol: number;

    @Column()
    nombre: string;

    @Column()
    descripcion: string;

    @OneToMany(() => Cliente, cliente => cliente.rol)
    clientes: Cliente[];

    @OneToMany(() => Profesor, profesor => profesor.rol)
    profesores: Profesor[];

    @Column({ default: false })
    eliminado: boolean;

}
