import { Cliente } from "src/cliente/entities/cliente.entity";
import { Column, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";

@Entity('historial_de_peso')
export class HistorialDePeso {
    @PrimaryGeneratedColumn()
    id_historial_de_peso: number;

    @Column()
    peso: number;

    @Column({ default: () => 'CURRENT_TIMESTAMP' })
    fecha: Date;

   @ManyToOne(() => Cliente, (cliente) => cliente.historialPeso)
    cliente: Cliente;

    @Column({ default: false })
    eliminado: boolean;
}
