import { randomUUID } from 'node:crypto';

export const ESTADOS_SESION = [
  'agendado',
  'en_edicion',
  'listo_entrega',
  'entregado',
];

export const SESION_UPDATABLE_FIELDS = [
  'cliente_id',
  'titulo',
  'tipo_sesion',
  'fecha_hora',
  'ubicacion',
  'descripcion',
  'requerimientos',
  'notas',
  'estado',
];

// In-memory mock store for sesiones (replaced by Prisma in C12)
const sesiones = [
  {
    id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    cliente_id: '11111111-1111-4111-8111-111111111111',
    titulo: 'Retrato Editorial Primavera',
    tipo_sesion: 'Retrato',
    fecha_hora: '2026-12-05T17:00:00.000Z',
    ubicacion: 'Bosques de Palermo, CABA',
    descripcion: 'Sesión exterior al atardecer con dos cambios de vestuario.',
    requerimientos: '20 fotos editadas en formato vertical para redes.',
    notas: 'Llevar reflector dorado.',
    estado: 'agendado',
    fecha_creacion: '2026-11-15T12:00:00.000Z',
    fecha_actualizacion: '2026-11-15T12:00:00.000Z',
  },
  {
    id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
    cliente_id: '11111111-1111-4111-8111-111111111111',
    titulo: 'Lookbook Marca Personal',
    tipo_sesion: 'Producto / Marca',
    fecha_hora: '2026-11-28T14:30:00.000Z',
    ubicacion: 'Estudio Centro',
    descripcion: 'Fotos de estudio para lanzamiento de sitio web.',
    requerimientos: 'Fondo neutro y primer plano con detalle de textura.',
    notas: 'Selección preliminar enviada por link.',
    estado: 'en_edicion',
    fecha_creacion: '2026-11-16T10:00:00.000Z',
    fecha_actualizacion: '2026-11-29T18:00:00.000Z',
  },
  {
    id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
    cliente_id: '22222222-2222-4222-8222-222222222222',
    titulo: 'Cobertura Evento Aniversario',
    tipo_sesion: 'Evento',
    fecha_hora: '2026-11-20T21:00:00.000Z',
    ubicacion: 'Salón Puerto Madero',
    descripcion: 'Cobertura social nocturna de 4 horas.',
    requerimientos: 'Galería completa ordenada cronológicamente.',
    notas: 'Confirmar enlace de descarga final.',
    estado: 'listo_entrega',
    fecha_creacion: '2026-11-10T18:00:00.000Z',
    fecha_actualizacion: '2026-11-25T15:30:00.000Z',
  },
];

export async function findAll({ clienteId } = {}) {
  if (clienteId) {
    return sesiones.filter((sesion) => sesion.cliente_id === clienteId);
  }
  return [...sesiones];
}

export async function findById(id) {
  return sesiones.find((sesion) => sesion.id === id) ?? null;
}

export async function create(data) {
  const now = new Date().toISOString();
  const nuevaSesion = {
    id: randomUUID(),
    cliente_id: data.cliente_id,
    titulo: data.titulo.trim(),
    tipo_sesion: data.tipo_sesion.trim(),
    fecha_hora: data.fecha_hora,
    ubicacion: data.ubicacion ?? null,
    descripcion: data.descripcion ?? null,
    requerimientos: data.requerimientos ?? null,
    notas: data.notas ?? null,
    estado: data.estado ?? 'agendado',
    fecha_creacion: now,
    fecha_actualizacion: now,
  };

  sesiones.push(nuevaSesion);
  return nuevaSesion;
}

export async function update(id, data) {
  const index = sesiones.findIndex((sesion) => sesion.id === id);
  if (index === -1) return null;

  const updated = { ...sesiones[index] };
  for (const field of SESION_UPDATABLE_FIELDS) {
    if (data[field] !== undefined) {
      updated[field] =
        (field === 'titulo' || field === 'tipo_sesion') &&
        typeof data[field] === 'string'
          ? data[field].trim()
          : data[field];
    }
  }
  updated.fecha_actualizacion = new Date().toISOString();

  sesiones[index] = updated;
  return updated;
}

export async function remove(id) {
  const index = sesiones.findIndex((sesion) => sesion.id === id);
  if (index === -1) return null;

  const [deleted] = sesiones.splice(index, 1);
  return deleted;
}

// Cascade delete helper matching FK cliente.id ON DELETE CASCADE
export async function removeByClienteId(clienteId) {
  for (let i = sesiones.length - 1; i >= 0; i -= 1) {
    if (sesiones[i].cliente_id === clienteId) {
      sesiones.splice(i, 1);
    }
  }
}
