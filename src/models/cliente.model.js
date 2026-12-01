import { randomUUID } from 'node:crypto';

// In-memory mock store for clientes (replaced by Prisma in C12)
const clientes = [
  {
    id: '11111111-1111-4111-8111-111111111111',
    nombre_completo: 'Lucía Fernández',
    telefono: '+54 9 11 5555-1101',
    email: 'lucia.fernandez@example.com',
    preferencias: 'Luz natural, tonos cálidos y edición suave.',
    notas: 'Prefiere coordinación por WhatsApp por la tarde.',
    fecha_creacion: '2026-11-10T14:00:00.000Z',
  },
  {
    id: '22222222-2222-4222-8222-222222222222',
    nombre_completo: 'Martín Gómez',
    telefono: '+54 9 11 5555-2202',
    email: 'martin.gomez@example.com',
    preferencias: 'Planos generales y retratos espontáneos.',
    notas: 'Requiere entrega en alta resolución para impresión.',
    fecha_creacion: '2026-11-12T16:30:00.000Z',
  },
];

export const CLIENTE_UPDATABLE_FIELDS = [
  'nombre_completo',
  'telefono',
  'email',
  'preferencias',
  'notas',
];

export async function findAll() {
  return [...clientes];
}

export async function findById(id) {
  return clientes.find((cliente) => cliente.id === id) ?? null;
}

export async function create(data) {
  const nuevoCliente = {
    id: randomUUID(),
    nombre_completo: data.nombre_completo.trim(),
    telefono: data.telefono ?? null,
    email: data.email ?? null,
    preferencias: data.preferencias ?? null,
    notas: data.notas ?? null,
    fecha_creacion: new Date().toISOString(),
  };

  clientes.push(nuevoCliente);
  return nuevoCliente;
}

export async function update(id, data) {
  const index = clientes.findIndex((cliente) => cliente.id === id);
  if (index === -1) return null;

  const updated = { ...clientes[index] };
  for (const field of CLIENTE_UPDATABLE_FIELDS) {
    if (data[field] !== undefined) {
      updated[field] =
        field === 'nombre_completo' && typeof data[field] === 'string'
          ? data[field].trim()
          : data[field];
    }
  }

  clientes[index] = updated;
  return updated;
}

export async function remove(id) {
  const index = clientes.findIndex((cliente) => cliente.id === id);
  if (index === -1) return null;

  const [deleted] = clientes.splice(index, 1);
  return deleted;
}
