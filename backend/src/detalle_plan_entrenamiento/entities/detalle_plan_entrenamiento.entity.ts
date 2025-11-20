import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn  } from 'typeorm'; //traduce la entidad a la base de datos
import { Plan_entrenamiento } from '../../plan_entrenamiento/entities/plan_entrenamiento.entity';
import { Ejercicio } from '../../ejercicio/entities/ejercicio.entity';


@Entity("Detalle_plan_entrenamiento") //nombre de la tabla en la base de datos
export class Detalle_plan_entrenamiento {
    @PrimaryGeneratedColumn() //clave primaria autogenerada
    id_detalle_plan_entrenamiento: number;

    @Column()
    dia: number;

    // Relación N:1 al ejercicio
    //Cada *detalle* referencia UN (1) ejercicio; un ejercicio puede estar en MUCHOS (N) detalles.
    @ManyToOne(() => Ejercicio,              //Entidad destino
    { eager: true,                           //Al cargar un detalle, trae el ejercicio automáticamente (JOIN inmediato)
        nullable: false })                   // En BD la FK NO puede ser null: todo detalle debe tener un ejercicio
    @JoinColumn({ name: 'id_ejercicio' })  // definimos el nombre de la columna FK explícitamente.
    id_ejercicio: Ejercicio;

    @Column() //columna de la tabla
    series: number;

    @Column()
    repeticiones: number;

    @Column()
    rir: string;
    
    @Column()
    descanso: string;

        // Relación N:1 al plan de entrenamiento
    // Un *detalle* pertenece a UN (1) plan, y un plan puede tener MUCHOS (N) detalles.
    // Por eso, desde DetallePlanEntrenamiento usamos @ManyToOne (lado "muchos" -> "uno").
    @ManyToOne(() => Plan_entrenamiento,  // Apuntamos a la entidad plan_entrenamiento
    p => p.detalle_plan_entrenamiento,    // la propiedad en Plan que mapea los detalles (OneToMany)
    { onDelete: 'CASCADE' })             // Regla en BD: si borran el plan, se borran automáticamente sus detalles
    
    @JoinColumn({ name: 'id_plan_entrenamiento' })    //indica que ESTA entidad (Detalle) es la dueña de la FK y cómo se llama esa columna.
    plan_entrenamiento: Plan_entrenamiento;

    @Column({ default: false })
    eliminado: boolean;
}
