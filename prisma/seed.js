import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const SEED_CLIENTES = [
  {
    id: '11111111-1111-4111-8111-111111111111',
    nombre_completo: 'Lucía Fernández',
    telefono: '+54 9 11 5555-1101',
    email: 'lucia.fernandez@example.com',
    preferencias: 'Luz natural, tonos cálidos y edición suave.',
    notas: 'Prefiere coordinación por WhatsApp por la tarde.',
    fecha_creacion: new Date('2026-11-10T14:00:00.000Z'),
  },
  {
    id: '22222222-2222-4222-8222-222222222222',
    nombre_completo: 'Martín Gómez',
    telefono: '+54 9 11 5555-2202',
    email: 'martin.gomez@example.com',
    preferencias: 'Planos generales y retratos espontáneos.',
    notas: 'Requiere entrega en alta resolución para impresión.',
    fecha_creacion: new Date('2026-11-12T16:30:00.000Z'),
  },
];

const SEED_SESIONES = [
  {
    id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    cliente_id: '11111111-1111-4111-8111-111111111111',
    titulo: 'Retrato Editorial Primavera',
    tipo_sesion: 'Retrato',
    fecha_hora: new Date('2026-12-05T17:00:00.000Z'),
    ubicacion: 'Bosques de Palermo, CABA',
    descripcion: 'Sesión exterior al atardecer con dos cambios de vestuario.',
    requerimientos: '20 fotos editadas en formato vertical para redes.',
    notas: 'Llevar reflector dorado.',
    estado: 'agendado',
    fecha_creacion: new Date('2026-11-15T12:00:00.000Z'),
    fecha_actualizacion: new Date('2026-11-15T12:00:00.000Z'),
  },
  {
    id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
    cliente_id: '11111111-1111-4111-8111-111111111111',
    titulo: 'Lookbook Marca Personal',
    tipo_sesion: 'Producto / Marca',
    fecha_hora: new Date('2026-11-28T14:30:00.000Z'),
    ubicacion: 'Estudio Centro',
    descripcion: 'Fotos de estudio para lanzamiento de sitio web.',
    requerimientos: 'Fondo neutro y primer plano con detalle de textura.',
    notas: 'Selección preliminar enviada por link.',
    estado: 'en_edicion',
    fecha_creacion: new Date('2026-11-16T10:00:00.000Z'),
    fecha_actualizacion: new Date('2026-11-29T18:00:00.000Z'),
  },
  {
    id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
    cliente_id: '22222222-2222-4222-8222-222222222222',
    titulo: 'Cobertura Evento Aniversario',
    tipo_sesion: 'Evento',
    fecha_hora: new Date('2026-11-20T21:00:00.000Z'),
    ubicacion: 'Salón Puerto Madero',
    descripcion: 'Cobertura social nocturna de 4 horas.',
    requerimientos: 'Galería completa ordenada cronológicamente.',
    notas: 'Confirmar enlace de descarga final.',
    estado: 'listo_entrega',
    fecha_creacion: new Date('2026-11-10T18:00:00.000Z'),
    fecha_actualizacion: new Date('2026-11-25T15:30:00.000Z'),
  },
];

async function main() {
  for (const cliente of SEED_CLIENTES) {
    await prisma.cliente.upsert({
      where: { id: cliente.id },
      update: {
        nombre_completo: cliente.nombre_completo,
        telefono: cliente.telefono,
        email: cliente.email,
        preferencias: cliente.preferencias,
        notas: cliente.notas,
      },
      create: cliente,
    });
  }

  for (const sesion of SEED_SESIONES) {
    await prisma.sesion.upsert({
      where: { id: sesion.id },
      update: {
        cliente_id: sesion.cliente_id,
        titulo: sesion.titulo,
        tipo_sesion: sesion.tipo_sesion,
        fecha_hora: sesion.fecha_hora,
        ubicacion: sesion.ubicacion,
        descripcion: sesion.descripcion,
        requerimientos: sesion.requerimientos,
        notas: sesion.notas,
        estado: sesion.estado,
      },
      create: sesion,
    });
  }

  console.log(
    `Seed completado: ${SEED_CLIENTES.length} clientes y ${SEED_SESIONES.length} sesiones.`
  );
}

main()
  .catch((error) => {
    console.error('Error al ejecutar el seed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
