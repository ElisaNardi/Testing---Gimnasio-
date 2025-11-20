// src/seeds/seed.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Cliente } from 'src/cliente/entities/cliente.entity';
import { Profesor } from 'src/profesor/entities/profesor.entity';
import { Rol } from '../rol/entities/rol.entity';
import { Plan_inscripcion } from 'src/plan_inscripcion/entities/plan_inscripcion.entity';
import { MetodoDePago } from 'src/metodo_de_pago/entities/metodo_de_pago.entity';
import { Inscripcion } from 'src/inscripcion/entities/inscripcion.entity';
import { Cobro } from 'src/cobro/entities/cobro.entity';
import { EstadoInscripcion } from 'src/estado_inscripcion/entities/estado_inscripcion.entity';
import { tipo_ejercicio } from 'src/tipo_ejercicio/entities/tipo_ejercicio.entity';
import { Ejercicio } from 'src/ejercicio/entities/ejercicio.entity';
import { HistorialDePeso } from 'src/historial_de_peso/entities/historial_de_peso.entity';
import { Plan_entrenamiento } from 'src/plan_entrenamiento/entities/plan_entrenamiento.entity';
import { Detalle_plan_entrenamiento} from 'src/detalle_plan_entrenamiento/entities/detalle_plan_entrenamiento.entity';
import { faker } from '@faker-js/faker';

async function bootstrap() {
  // Levanta un ApplicationContext ligero (sin HTTP server)
  const app = await NestFactory.createApplicationContext(AppModule);

  const historialPesoRepo = app.get<Repository<HistorialDePeso>>(getRepositoryToken(HistorialDePeso));
  const planEntrDetRepo = app.get<Repository<Detalle_plan_entrenamiento>>(getRepositoryToken(Detalle_plan_entrenamiento));
  const rolesRepo = app.get<Repository<Rol>>(getRepositoryToken(Rol));
  const clienteRepo = app.get<Repository<Cliente>>(getRepositoryToken(Cliente));
  const profesorRepo = app.get<Repository<Profesor>>(getRepositoryToken(Profesor));
  const planRepo = app.get<Repository<Plan_inscripcion>>(getRepositoryToken(Plan_inscripcion));
  const metodoRepo = app.get<Repository<MetodoDePago>>(getRepositoryToken(MetodoDePago));
  const inscripcionRepo = app.get<Repository<Inscripcion>>(getRepositoryToken(Inscripcion));
  const cobroRepo = app.get<Repository<Cobro>>(getRepositoryToken(Cobro));
  const estadoRepo = app.get<Repository<EstadoInscripcion>>(getRepositoryToken(EstadoInscripcion));
  const dataSource = app.get<DataSource>(DataSource);
  // Helper: listas simples de nombres/apellidos argentinos y slug para emails
  const firstNamesAR = ['Juan','Carlos','María','José','Lucía','Ana','Miguel','Sofía','Diego','Martín','Mariana','Federico','Laura','Rocío','Nicolás','Kevin','Carolina','Felipe','Elisa'];
  const lastNamesAR = ['Pérez','González','Rodríguez','Gómez','López','Martínez','Sosa','Fernández','Ruiz','Silva','Romero','Torres','Medina','Ramos','Alonso','Borgo','Rubio','Giovanardi','Nardi'];
  const slugify = (s: string) => s
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/(^\.|\.$)/g, '');

  console.log('Starting seed...');

  // Opcional: limpiar tablas (cuidado en producción)
  if (process.env.SEED_CLEAN === 'true') {
    console.log('Cleaning tables...');
    await rolesRepo.clear();
    await cobroRepo.clear();
    await inscripcionRepo.clear();
    await clienteRepo.clear();
    await profesorRepo.clear();
    await planRepo.clear();
    await metodoRepo.clear();
  }

  const roles = await rolesRepo.count();
  let Roles: Rol[] = [];
  if (roles === 0) {
    Roles = [
      rolesRepo.create({ nombre: 'profesor', descripcion: 'Administrador del sistema' }),
      rolesRepo.create({ nombre: 'cliente', descripcion: 'Cliente regular' }),
    ];
    await rolesRepo.save(Roles);
    console.log('Roles seeded');
  } else {
    Roles = await rolesRepo.find();
    console.log('Roles ya existen, saltando creación');
    }

  // Crear planes si no existen
  const existingPlans = await planRepo.count();
  let planos: Plan_inscripcion[] = [];
  if (existingPlans === 0) {
    planos = [
      planRepo.create({ nombre: '3 Dias', precio: 38000, cantidadDias: 3 }),
      planRepo.create({ nombre: 'Pase Libre', precio: 40000, cantidadDias: 5 })
    ];
    await planRepo.save(planos);
    console.log('Planes seeded');
  } else {
    planos = await planRepo.find();
    console.log('Planes ya existen, saltando creación');
  }

  // Crear métodos de pago si no existen
  const existingMetodos = await metodoRepo.count();
  let metodos: MetodoDePago[] = [];
  if (existingMetodos === 0) {
    metodos = [
      metodoRepo.create({ nombre: 'Efectivo', descripcion: 'Pago en efectivo' }),
      metodoRepo.create({ nombre: 'Tarjeta', descripcion: 'Pago con tarjeta' }),
      metodoRepo.create({ nombre: 'Transferencia', descripcion: 'Transferencia bancaria' }),
    ];
    await metodoRepo.save(metodos);
    console.log('Métodos de pago seeded');
  } else {
    metodos = await metodoRepo.find();
  }

  // Crear estados de inscripción si no existen (Activa, En deuda, Inactiva)
  const existingEstados = await estadoRepo.count();
  if (existingEstados === 0) {
    const estadosToCreate = [
      estadoRepo.create({ nombre: 'Activa', descripcion: 'Inscripción activa', eliminado: false }),
      estadoRepo.create({ nombre: 'En deuda', descripcion: 'Inscripción en deuda', eliminado: false }),
      estadoRepo.create({ nombre: 'Inactiva', descripcion: 'Inscripción inactiva', eliminado: false }),
    ];
    await estadoRepo.save(estadosToCreate);
    console.log('Estados de inscripción seeded');
  }

  // Crear profesores (si no existen)
  let profesores: Profesor[] = [];
  const existingProfesores = await profesorRepo.count();
  if (existingProfesores === 0) {
    for (let i = 0; i < 3; i++) {
      const dni = faker.string.numeric(8);
      // Generar teléfono de 10 dígitos (ajusta al tamaño del campo en la BD)
      const telefono = faker.string.numeric(10);
      const direccion = faker.location.streetAddress();
      const first = firstNamesAR[i % firstNamesAR.length];
      const last = lastNamesAR[i % lastNamesAR.length];
      const correoProf = `${slugify(first)}.${slugify(last)}@example.com`;

      const p = profesorRepo.create({
        nombre: first,
        apellido: last,
        dni,
        direccion,
        telefono,
        correo: correoProf,
        eliminado: false,
      } as any) as unknown as Profesor; // adapta campos reales
      profesores.push(p);
      await profesorRepo.save(p);
    }
    console.log('Profesores seeded');
  } else {
    profesores = await profesorRepo.find();
    console.log('Profesores ya existen, saltando creación');
  }

  // Crear clientes + inscripciones + cobros
  const clientes: Cliente[] = [];
  // Crear clientes + inscripciones + cobros en transacción, evitando duplicados por correo/dni
  for (let i = 0; i < 10; i++) {
    await dataSource.transaction(async (manager) => {
      // nombres más predecibles: elegir de la lista argentina
      const nombre = firstNamesAR[Math.floor(Math.random() * firstNamesAR.length)];
      const apellido = lastNamesAR[Math.floor(Math.random() * lastNamesAR.length)];
      const correo = `${slugify(nombre)}.${slugify(apellido)}${i}@example.com`;
      const dni = faker.string.numeric(8);

      // Evitar duplicados: si ya existe cliente con mismo correo o dni, saltar
      const exists = await manager.getRepository(Cliente).findOne({ where: [{ correo }, { dni }] });
      if (exists) return;

      const plan = planos[Math.floor(Math.random() * planos.length)];
      const fechaInscripcion = new Date();
      const fechaVenc = new Date();
      fechaVenc.setDate(fechaVenc.getDate() + plan.cantidadDias);

      const cliente = manager.getRepository(Cliente).create({
        nombre,
        apellido,
        correo,
  // teléfono limitado a 10 caracteres para ajustarse al esquema (varchar(10))
  telefono: faker.string.numeric(10),
        dni,
        direccion: faker.location.streetAddress(),
        fecha_nacimiento: faker.date.birthdate({ min: 18, max: 60, mode: 'age' }),
        estadoSalud: 'OK',
        eliminado: false,
      } as any);
      await manager.getRepository(Cliente).save(cliente);

      // obtener EstadoInscripcion 'Activa' si existe
      const estadoActiva = await estadoRepo.findOne({ where: { nombre: 'Activa' } });

      const ins = manager.getRepository(Inscripcion).create({
        fechaInscripcion: fechaInscripcion,
        plan_inscripcion: plan,
        cliente: cliente,
        profesor: profesores[Math.floor(Math.random() * profesores.length)],
        Estado_Inscripcion: estadoActiva ?? null,
        fechaVencimiento: fechaVenc,
        eliminado: false,
        estado: estadoActiva ? estadoActiva.nombre : 'Activa',
      } as any);
      await manager.getRepository(Inscripcion).save(ins);

      const cobro = manager.getRepository(Cobro).create({
        inscripcion: ins,
        plan_inscripcion: plan,
        metodoDePago: metodos[Math.floor(Math.random() * metodos.length)],
        monto: plan.precio,
        fechaCobro: new Date(),
        profesor_cobro: profesores[Math.floor(Math.random() * profesores.length)],
        eliminado: false,
      } as any);
      await manager.getRepository(Cobro).save(cobro);
    });
  }
  console.log('Clientes, inscripciones y cobros seeded');

  // --- Seed: tipo_ejercicio + ejercicios ---
  const tipoRepo = app.get<Repository<tipo_ejercicio>>(getRepositoryToken(tipo_ejercicio));
  const ejercicioRepo = app.get<Repository<Ejercicio>>(getRepositoryToken(Ejercicio));
  const existingTipos = await tipoRepo.count();
  let tipos: tipo_ejercicio[] = [];
  if (existingTipos === 0) {
    tipos = [
      tipoRepo.create({ nombre: 'Piernas', descripcion: 'Ejercicios de piernas' }),
       tipoRepo.create({ nombre: 'Pecho', descripcion: 'Ejercicios de pecho' }),
      tipoRepo.create({ nombre: 'Espalda', descripcion: 'Ejercicios de espalda' }),
      tipoRepo.create({ nombre: 'Brazos', descripcion: 'Ejercicios de brazos' }),
    ];
    await tipoRepo.save(tipos);
    console.log('Tipos de ejercicio seeded');
  } else {
    tipos = await tipoRepo.find();
  }

  const existingEjercicios = await ejercicioRepo.count();
  if (existingEjercicios === 0) {
    const sampleEjercicios = [
      { nombre: 'Sentadilla', descripcion: 'Sentadillas con barra', linkVideo: '', tipo: tipos[1] },
      { nombre: 'Peso muerto', descripcion: 'Peso muerto con barra', linkVideo: '', tipo: tipos[1] },
      { nombre: 'Extencion de Cuadriceps', descripcion: 'Extensión de cuádriceps', linkVideo: '', tipo: tipos[1] },
      { nombre: 'Inzquios Sentado', descripcion: 'izquios en maquina', linkVideo: '', tipo: tipos[1] },
      { nombre: 'Aduptores Máquina', descripcion: 'Aductores en máquina', linkVideo: '', tipo: tipos[1] },
      { nombre: 'Press de banca', descripcion: 'Press de pecho', linkVideo: '', tipo: tipos[2] },
      { nombre: 'Press Inclinado', descripcion: 'Press Inclinado', linkVideo: '', tipo: tipos[2] },
      { nombre: 'Apertura en Maquina', descripcion: 'Apertura en máquina', linkVideo: '', tipo: tipos[2] },
      { nombre: 'Triceps Trasnuca', descripcion: 'Triceps soga', linkVideo: '', tipo: tipos[4] },
      { nombre: 'Triceps barra', descripcion: 'Triceps barra', linkVideo: '', tipo: tipos[4] },
      { nombre: 'Biceps Barra W', descripcion: 'Biceps barra', linkVideo: '', tipo: tipos[4] },
      { nombre: 'Biceps Martillo', descripcion: 'Biceps', linkVideo: '', tipo: tipos[4] },
      { nombre: 'Vuelos Laterales', descripcion: 'Hombros Mancuenras', linkVideo: '', tipo: tipos[4] },
      { nombre: 'Press Militar', descripcion: 'Hombro Anterior', linkVideo: '', tipo: tipos[4] },
      { nombre: 'Hombro Posterior', descripcion: 'Hombro Posterior Maquina', linkVideo: '', tipo: tipos[4] },
      { nombre: 'Jalon al Pecho Abierto', descripcion: 'Espalda ', linkVideo: '', tipo: tipos[3] },
      { nombre: 'Jalon al Pecho Cerrado', descripcion: 'Espalda ', linkVideo: '', tipo: tipos[3] },
      { nombre: 'Jalon 90', descripcion: 'Espalda Maquina ', linkVideo: '', tipo: tipos[3] },
    ];
    for (const e of sampleEjercicios) {
      const ent = ejercicioRepo.create({ nombre: e.nombre, descripcion: e.descripcion, linkVideo: e.linkVideo, tipo_ejercicio: e.tipo, eliminado: false } as any);
      await ejercicioRepo.save(ent);
    }
    console.log('Ejercicios seeded');
  }

  // --- Seed: Plan_entrenamiento (simple) ---$env:SEED_CLEAN='true'; npm run seed:dev
  const planEntrRepo = app.get<Repository<Plan_entrenamiento>>(getRepositoryToken(Plan_entrenamiento));
  const existingPlanEntr = await planEntrRepo.count();
  if (existingPlanEntr === 0) {
    const plans = [
      planEntrRepo.create({ numeroPlanEntrenamiento: 1, nombre: 'Plan A - Principiante' }),
    ];
    await planEntrRepo.save(plans);
    console.log('Planes de entrenamiento seeded');
  }

  // Asignar un plan de entrenamiento a inscripciones que no tengan uno
  const planEntrenos = await planEntrRepo.find();
  if (planEntrenos.length > 0) {
    const inscripciones = await inscripcionRepo.find();
    for (const ins of inscripciones) {
      if (!ins.plan_entrenamiento) {
        ins.plan_entrenamiento = planEntrenos[Math.floor(Math.random() * planEntrenos.length)];
        await inscripcionRepo.save(ins);
      }
    }
    console.log('Se asignaron planes de entrenamiento a inscripciones');
  }

  // --- Seed: Plan_entrenamiento (detallado) ---
  const existingPlanEntrDet = await planEntrDetRepo.count();
  if (existingPlanEntrDet === 0) {
    // vamos a mapear usando las entidades creadas anteriormente
    const ejerciciosAll = await ejercicioRepo.find();
    const planesEntr = await planEntrRepo.find();
    const tryGetEj = (idx: number) => ejerciciosAll[idx - 1] ?? ejerciciosAll[0];
    const tryGetPlan = (num: number) => planesEntr.find(p => p.numeroPlanEntrenamiento === num) ?? planesEntr[0];

    const planDetallesData = [
        //Dia 1
      { plan_entrenamiento: tryGetPlan(1), dia: 1, id_ejercicio: tryGetEj(1), series: 3, repeticiones: 8, rir: '2 o 1', descanso: '3 o 2 min', eliminado: false },
      { plan_entrenamiento: tryGetPlan(1), dia: 1, id_ejercicio: tryGetEj(2), series: 3, repeticiones: 8, rir: '2 o 1', descanso: '3 o 2 min', eliminado: false },
      { plan_entrenamiento: tryGetPlan(1), dia: 1, id_ejercicio: tryGetEj(3), series: 2, repeticiones: 12, rir: 'fallo', descanso: '2 o 1min', eliminado: false },
      { plan_entrenamiento: tryGetPlan(1), dia: 1, id_ejercicio: tryGetEj(4), series: 2, repeticiones: 12, rir: 'fallo', descanso: '2 o 1min', eliminado: false },
      { plan_entrenamiento: tryGetPlan(1), dia: 1, id_ejercicio: tryGetEj(5), series: 3, repeticiones: 8, rir: 'fallo', descanso: '2 o 1min', eliminado: false },
      { plan_entrenamiento: tryGetPlan(1), dia: 1, id_ejercicio: tryGetEj(13), series: 3, repeticiones: 8, rir: 'fallo', descanso: '2 o 1min', eliminado: false },
        //Dia 2
      { plan_entrenamiento: tryGetPlan(1), dia: 2, id_ejercicio: tryGetEj(6), series: 3, repeticiones: 8, rir: '2 o 1', descanso: '3 o 2 min', eliminado: false },
      { plan_entrenamiento: tryGetPlan(1), dia: 2, id_ejercicio: tryGetEj(7), series: 3, repeticiones: 8, rir: '2 o 1', descanso: '3 o 2 min', eliminado: false },
      { plan_entrenamiento: tryGetPlan(1), dia: 2, id_ejercicio: tryGetEj(8), series: 3, repeticiones: 8, rir: '2 o 1', descanso: '2 o 1 min', eliminado: false },
      { plan_entrenamiento: tryGetPlan(1), dia: 2, id_ejercicio: tryGetEj(9), series: 3, repeticiones: 12, rir: 'fallo', descanso: '2 o 1 min', eliminado: false },
      { plan_entrenamiento: tryGetPlan(1), dia: 2, id_ejercicio: tryGetEj(13), series: 3, repeticiones: 12, rir: 'fallo', descanso: '2 o 1min', eliminado: false },
        //Dia 3
      { plan_entrenamiento: tryGetPlan(1), dia: 3, id_ejercicio: tryGetEj(16), series: 3, repeticiones: 8, rir: '2 o 1', descanso: '3 o 2 min', eliminado: false },
      { plan_entrenamiento: tryGetPlan(1), dia: 3, id_ejercicio: tryGetEj(17), series: 3, repeticiones: 8, rir: '2 o 1', descanso: '3 o 2 min', eliminado: false },
      { plan_entrenamiento: tryGetPlan(1), dia: 3, id_ejercicio: tryGetEj(18), series: 3, repeticiones: 8, rir: '2 o 1', descanso: '3 o 2 min', eliminado: false },
      { plan_entrenamiento: tryGetPlan(1), dia: 3, id_ejercicio: tryGetEj(11), series: 3, repeticiones: 8, rir: 'fallo', descanso: '2 o 1 min', eliminado: false },
      { plan_entrenamiento: tryGetPlan(1), dia: 3, id_ejercicio: tryGetEj(13), series: 3, repeticiones: 8, rir: 'fallo', descanso: '2 o 1 min', eliminado: false },
    ];

    const planDetalles = planEntrDetRepo.create(planDetallesData as any[]);
    await planEntrDetRepo.save(planDetalles);
    console.log('Planes de entrenamiento (detallados) seeded');
  }

    // --Seed Historial Peso Cliente
    const existingHistorial = await historialPesoRepo.count();
    if (existingHistorial === 0) {
      const clientesAll = await clienteRepo.find();
      if (clientesAll.length >= 2) {
        const historialData = [
          { cliente: clientesAll[1], fecha: new Date(), peso: 70 },
          { cliente: clientesAll[1], fecha: new Date(), peso: 68 },
          { cliente: clientesAll[2], fecha: new Date(), peso: 80 },
          { cliente: clientesAll[2], fecha: new Date(), peso: 78 },
        ];
    await historialPesoRepo.save(historialData as any[]);
        console.log('Historial de peso (cliente) seeded');
      }
    }

  console.log('Seed finished');
  await app.close();
}

bootstrap().catch((err) => {
  console.error('Seed failed', err);
  process.exit(1);
});