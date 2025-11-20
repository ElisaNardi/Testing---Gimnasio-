import { Ejercicio } from "src/ejercicio/entities/ejercicio.entity";
import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";

//import { Ejercicio } from "../../../ejercicio/dto/entities/ejercicio.entity";

@Entity('tipo_ejercicio') //Creamos la entidad TipoEjercicio como parate de la entidad ejercicio
export class tipo_ejercicio {
    @PrimaryGeneratedColumn()
    id_tipo_ejercicio: number;

    @Column({ length: 100 })
    nombre: string;

    @Column({ length: 255 })
    descripcion: string;

    @OneToMany(() => Ejercicio, (ejercicio) => ejercicio.tipo_ejercicio) //un tipo de ejercicio puede tener muchos ejercicios
    ejercicios: Ejercicio[];

    @Column({ default: false })
    eliminado: boolean;

}