import { Plan_entrenamiento } from 'src/plan_entrenamiento/entities/plan_entrenamiento.entity';
import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn, OneToMany, ManyToOne } from 'typeorm';
import { EstadoInscripcion } from 'src/estado_inscripcion/entities/estado_inscripcion.entity';
import { Cobro } from 'src/cobro/entities/cobro.entity';
import { Plan_inscripcion } from 'src/plan_inscripcion/entities/plan_inscripcion.entity';
import { Profesor } from 'src/profesor/entities/profesor.entity';
import { Cliente } from 'src/cliente/entities/cliente.entity';

@Entity('Inscripcion')
export class Inscripcion {
    @PrimaryGeneratedColumn()
    id_Inscripcion: number; //id de la inscripcion, detallamos que es de la inscripcion para evitar confusiones con otros id

    @Column()
    fechaInscripcion: Date;

    @ManyToOne(() => Plan_entrenamiento, { nullable: true})
    @JoinColumn({ name: 'id_plan_entrenamiento' })
    plan_entrenamiento: Plan_entrenamiento;
    
    @OneToMany(() => Cobro, (cobro) => cobro.inscripcion)
    cobros: Cobro[];

    @ManyToOne(() => Plan_inscripcion, (plan_inscripcion) => plan_inscripcion.inscripciones)
    @JoinColumn({ name: 'id_plan_inscripcion' })
    plan_inscripcion: Plan_inscripcion;

    @OneToOne(() => Cliente, (cliente) => cliente.inscripcion)
    @JoinColumn({ name: 'id_cliente' })
    cliente: Cliente;

    @ManyToOne(() => Profesor, (profesor) => profesor.inscripciones)
    @JoinColumn({ name: 'id_profesor' })
    profesor: Profesor;

    @ManyToOne(() => EstadoInscripcion, (estado_inscripcion) => estado_inscripcion.inscripcion) //
    Estado_Inscripcion: EstadoInscripcion;

    @Column({})
    fechaVencimiento: Date;

    @Column({ default: false }) // Por defecto la inscripcion no esta eliminada
    eliminado: boolean;
  estado: string;
}
