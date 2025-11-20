import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, OneToMany, JoinColumn } from 'typeorm';
import { Cobro } from '../../cobro/entities/cobro.entity';
@Entity('Metodo_de_Pago')
export class MetodoDePago {
    @PrimaryGeneratedColumn()
    id_metodo_de_pago: number; //PK 

    @Column({ length: 100 })
    nombre: string;

    @Column({ length: 100 })
    descripcion: string;

    @OneToMany(() => Cobro, cobro => cobro.metodoDePago)
    cobros: Cobro[];

    @Column({default: false}) // Se Crea con el estado false (no esta eliminado)
    eliminado: boolean;

}