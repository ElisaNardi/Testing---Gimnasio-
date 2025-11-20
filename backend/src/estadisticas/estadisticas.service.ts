import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cobro } from 'src/cobro/entities/cobro.entity';
import { Inscripcion } from 'src/inscripcion/entities/inscripcion.entity';
import { Plan_inscripcion } from 'src/plan_inscripcion/entities/plan_inscripcion.entity';

@Injectable()
export class EstadisticasService {
  constructor(
    @InjectRepository(Cobro)
    private cobroRepo: Repository<Cobro>,
    @InjectRepository(Inscripcion)
    private inscripcionRepo: Repository<Inscripcion>,
    @InjectRepository(Plan_inscripcion)
    private planRepo: Repository<Plan_inscripcion>,
  ) {}

  async ingresosPorMes(): Promise<Array<{ mes: number; anio: number; monto: number }>> {
    const qb = this.cobroRepo.createQueryBuilder('c')
      .select("EXTRACT(MONTH FROM c.fechaCobro)", 'mes')
      .addSelect("EXTRACT(YEAR FROM c.fechaCobro)", 'anio')
      .addSelect('SUM(c.monto)', 'monto')
      .where('c.eliminado = false')
      .groupBy("EXTRACT(YEAR FROM c.fechaCobro), EXTRACT(MONTH FROM c.fechaCobro)")
      .orderBy("EXTRACT(YEAR FROM c.fechaCobro)", 'ASC')
      .addOrderBy("EXTRACT(MONTH FROM c.fechaCobro)", 'ASC');

    const raw = await qb.getRawMany();
    return raw.map(r => ({ mes: Number(r.mes), anio: Number(r.anio), monto: Number(r.monto) }));
  }

  async distribucionPlanes(): Promise<Array<{ nombre: string; cantidad: number }>> {
    const qb = this.inscripcionRepo.createQueryBuilder('i')
      .leftJoin('i.plan_inscripcion', 'p')
      .select('p.nombre', 'nombre')
      .addSelect('COUNT(i.id_Inscripcion)', 'cantidad')
      .where('i.eliminado = false')
      .groupBy('p.id_plan_inscripcion, p.nombre')
      .orderBy('cantidad', 'DESC');

    const raw = await qb.getRawMany();
    console.log('distribucionPlanes raw:', raw);
    return raw.map(r => ({ nombre: r.nombre ?? 'Sin plan', cantidad: Number(r.cantidad) }));
  }

  async clientesPorEstado(): Promise<Array<{ estado: string; cantidad: number }>> {
    const qb = this.inscripcionRepo.createQueryBuilder('i')
      .leftJoin('i.Estado_Inscripcion', 'e')
      .select('e.nombre', 'estado')
      .addSelect('COUNT(i.id_Inscripcion)', 'cantidad')
      .where('i.eliminado = false')
      .groupBy('e.id_EstadoInscripcion, e.nombre')
      .orderBy('e.nombre', 'ASC');

    const raw = await qb.getRawMany();
    console.log('clientesPorEstado raw:', raw);
    return raw.map(r => ({ estado: r.estado ?? 'Desconocido', cantidad: Number(r.cantidad) }));
  }
}
