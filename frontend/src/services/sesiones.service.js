
import api from './api.js';

const ENDPOINT = '/sesiones';

export async function getAll(clienteId) {
  const config = clienteId ? { params: { clienteId } } : undefined;
  const res = await api.get(ENDPOINT, config);
  return res.data.data;
}

export async function getById(id) {
  const res = await api.get(`${ENDPOINT}/${id}`);
  return res.data.data;
}

export async function create(payload) {
  const res = await api.post(ENDPOINT, payload);
  return res.data.data;
}

export async function update(id, payload) {
  const res = await api.patch(`${ENDPOINT}/${id}`, payload);
  return res.data.data;
}

export async function remove(id) {
  const res = await api.delete(`${ENDPOINT}/${id}`);
  return res.data.data;
}
