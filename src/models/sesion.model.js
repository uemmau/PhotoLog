import prisma, { isValidUuid } from '../lib/prisma.js';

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

export async function findAll({ clienteId } = {}) {
  if (clienteId !== undefined && clienteId !== '') {
    if (!isValidUuid(clienteId)) return [];
    return prisma.sesion.findMany({
      where: { cliente_id: clienteId },
      orderBy: { fecha_hora: 'asc' },
    });
  }

  return prisma.sesion.findMany({
    orderBy: { fecha_hora: 'asc' },
  });
}

export async function findById(id) {
  if (!isValidUuid(id)) return null;
  return prisma.sesion.findUnique({
    where: { id },
  });
}

export async function create(data) {
  return prisma.sesion.create({
    data: {
      cliente_id: data.cliente_id,
      titulo: data.titulo.trim(),
      tipo_sesion: data.tipo_sesion.trim(),
      fecha_hora: new Date(data.fecha_hora),
      ubicacion: data.ubicacion ?? null,
      descripcion: data.descripcion ?? null,
      requerimientos: data.requerimientos ?? null,
      notas: data.notas ?? null,
      estado: data.estado ?? 'agendado',
    },
  });
}

export async function update(id, data) {
  if (!isValidUuid(id)) return null;

  const updateData = {};
  for (const field of SESION_UPDATABLE_FIELDS) {
    if (data[field] !== undefined) {
      if (
        (field === 'titulo' || field === 'tipo_sesion') &&
        typeof data[field] === 'string'
      ) {
        updateData[field] = data[field].trim();
      } else if (field === 'fecha_hora') {
        updateData[field] = new Date(data[field]);
      } else {
        updateData[field] = data[field];
      }
    }
  }

  try {
    return await prisma.sesion.update({
      where: { id },
      data: updateData,
    });
  } catch (error) {
    if (error.code === 'P2025') return null;
    throw error;
  }
}

export async function remove(id) {
  if (!isValidUuid(id)) return null;

  try {
    return await prisma.sesion.delete({
      where: { id },
    });
  } catch (error) {
    if (error.code === 'P2025') return null;
    throw error;
  }
}

// Cascade delete helper matching FK cliente.id ON DELETE CASCADE
export async function removeByClienteId(clienteId) {
  if (!isValidUuid(clienteId)) return;

  await prisma.sesion.deleteMany({
    where: { cliente_id: clienteId },
  });
}
