import { Entity, PrimaryGeneratedColumn, Column, OneToMany, JoinColumn } from 'typeorm'; //traduce la entidad a la base de datos
import { Detalle_plan_entrenamiento } from 'src/detalle_plan_entrenamiento/entities/detalle_plan_entrenamiento.entity';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';

@Entity("Plan_entrenamiento") //nombre de la tabla en la base de datos
export class Plan_entrenamiento {
    @PrimaryGeneratedColumn() //clave primaria autogenerada
    id_plan_entrenamiento: number;

    @Column() //columna de la tabla
    numeroPlanEntrenamiento: number;

    @Column({ nullable: true }) //columna de la tabla
    nombre: string;

    @Column({ default: false }) //columna de la tabla
    eliminado: boolean;

    // Relación 1:N hacia los detalles
    // Un Plan tiene MUCHOS DetallePlanEntrenamiento.
    // Este lado (OneToMany) es el "lado inverso": NO tiene la FK en la tabla.
    // La FK vive del lado ManyToOne (en DetallePlanEntrenamiento).
    @OneToMany(() => Detalle_plan_entrenamiento, d => d.plan_entrenamiento, { //En cada objeto d de tipo detalle_plan_entrenamiento, la propiedad que me une con el plan_entrenamiento es plan_entrenamiento
        cascade: ['insert', 'update'], // si guardo el Plan con detalles nuevos o modificados, TypeORM hará automáticamente INSERT/UPDATE de esos detalles.
        eager: true,                   // traer detalles automáticamente (JOIN) al cargar un plan
    })
    detalle_plan_entrenamiento: Detalle_plan_entrenamiento[];

    // AGREGACIÓN: 1:N con inscripciones (FK en inscripción) / un plan puede tener muchas inscripciones
    @OneToMany(() => Inscripcion, inscripcion => inscripcion.plan_entrenamiento)  // Lado inverso: propiedad en Inscripción que apunta al plan
    inscripciones: Inscripcion[]; //Propiedad en este lado (array de inscripciones)
}

