import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';//importamos el typeorm para poder crear la estructura de las tablas que luego las mapearemos con la base de datos
import { Inscripcion } from 'src/inscripcion/entities/inscripcion.entity';
@Entity('EstadoInscripcion')
export class EstadoInscripcion {

    @PrimaryGeneratedColumn()
    id_EstadoInscripcion: number;

    @Column()
    nombre: string;

    @Column()
    descripcion: string;

    @Column({ default: "false" })
    eliminado: boolean;

    @OneToMany(() => Inscripcion, (inscripcion) => inscripcion.Estado_Inscripcion)
    @JoinColumn({ name: 'id_inscripcion' })
    inscripcion: Inscripcion[];

}