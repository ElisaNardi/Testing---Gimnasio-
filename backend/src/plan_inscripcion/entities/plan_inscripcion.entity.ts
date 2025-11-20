import { Inscripcion } from 'src/inscripcion/entities/inscripcion.entity';
import { Entity, PrimaryGeneratedColumn, Column, OneToMany, OneToOne } from 'typeorm'; //traduce la entidad a la base de datos

@Entity("Plan_inscripcion") //nombre de la tabla en la base de datos
export class Plan_inscripcion {
    @PrimaryGeneratedColumn() //clave primaria autogenerada
    id_plan_inscripcion: number;

    @Column() //columna de la tabla
    precio: number;

    @Column()
    nombre: string;

    @Column()
    cantidadDias: number;

    @OneToMany(() => Inscripcion, (inscripcion) => inscripcion.plan_inscripcion)
    inscripciones: Inscripcion[];

    @Column({ default: false }) // Por defecto no está eliminado
    eliminado: boolean;
    
    
}
