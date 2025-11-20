import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm' //importamos el typeorm para poder crear la estructura de las tablas que luego las mapearemos con la base de datos
import { tipo_ejercicio } from 'src/tipo_ejercicio/entities/tipo_ejercicio.entity'; //importamos la entidad tipo_ejercicio para hacer la relacion


@Entity('Ejercicio') //decorador que indica que esta clase es una entidad y se mapea con una tabla de la base de datos, se va a llamar Ejercicio
export class Ejercicio {
    @PrimaryGeneratedColumn() //decorador que indica que esta propiedad es una columna primaria y se genera automaticamente, como pasa con los id
    id_Ejercicio: number;

    @Column()
    nombre: string;

    @Column()
    descripcion: string;

    @Column()
    linkVideo: string;

    @ManyToOne(() => tipo_ejercicio) //muchos ejercicio pueden tener un mismo tipo de ejercicio
    @JoinColumn({ name: 'id_tipo_ejercicio' }) //indicamos que la columna que hace de llave foranea es id_TipoEjercicio
    tipo_ejercicio: tipo_ejercicio;

    @Column({ default: false })
    eliminado: boolean;

}
