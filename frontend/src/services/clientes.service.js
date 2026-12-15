
import api from './api.js';

const ENDPOINT = '/clientes';

export async function getAll() {
  const res = await api.get(ENDPOINT);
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
