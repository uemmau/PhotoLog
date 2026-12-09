import prisma, { isValidUuid } from '../lib/prisma.js';

export const CLIENTE_UPDATABLE_FIELDS = [
  'nombre_completo',
  'telefono',
  'email',
  'preferencias',
  'notas',
];

export async function findAll() {
  return prisma.cliente.findMany({
    orderBy: { fecha_creacion: 'asc' },
  });
}

export async function findById(id) {
  if (!isValidUuid(id)) return null;
  return prisma.cliente.findUnique({
    where: { id },
  });
}

export async function create(data) {
  return prisma.cliente.create({
    data: {
      nombre_completo: data.nombre_completo.trim(),
      telefono: data.telefono ?? null,
      email: data.email ?? null,
      preferencias: data.preferencias ?? null,
      notas: data.notas ?? null,
    },
  });
}

export async function update(id, data) {
  if (!isValidUuid(id)) return null;

  const updateData = {};
  for (const field of CLIENTE_UPDATABLE_FIELDS) {
    if (data[field] !== undefined) {
      updateData[field] =
        field === 'nombre_completo' && typeof data[field] === 'string'
          ? data[field].trim()
          : data[field];
    }
  }

  try {
    return await prisma.cliente.update({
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
    return await prisma.cliente.delete({
      where: { id },
    });
  } catch (error) {
    if (error.code === 'P2025') return null;
    throw error;
  }
}
