import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { MetodoDePago } from '../../metodo_de_pago/entities/metodo_de_pago.entity';   
import { Inscripcion } from 'src/inscripcion/entities/inscripcion.entity';
import { Plan_inscripcion } from 'src/plan_inscripcion/entities/plan_inscripcion.entity';
import { Profesor } from 'src/profesor/entities/profesor.entity';

@Entity('Cobro')
export class Cobro {
    @PrimaryGeneratedColumn()
    id_cobro: number;

    @Column({ default: () => 'CURRENT_TIMESTAMP' })
    fechaCobro: Date;

    @Column()
    monto: number;

    @ManyToOne(() => MetodoDePago)
    @JoinColumn({ name: 'id_metodo_de_pago' })
    metodoDePago: MetodoDePago;

    @Column({ nullable: true })
    comprobante: boolean;

    @ManyToOne(() => Inscripcion, inscripcion => inscripcion.cobros)
    @JoinColumn({ name: 'id_inscripcion' })
    inscripcion: Inscripcion;

    @ManyToOne(() => Plan_inscripcion)
    @JoinColumn({ name: 'id_plan_inscripcion' })
    plan_inscripcion: Plan_inscripcion;

    @ManyToOne(() => Profesor, { eager: true })
    @JoinColumn({ name: 'id_profesor_cobro' })
    profesor_cobro: Profesor;

    @Column({ default: false })
    eliminado: boolean;
}