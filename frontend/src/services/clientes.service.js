import axios from 'axios';

const ENDPOINT = '/api/clientes';

export async function getAll() {
  const res = await axios.get(ENDPOINT);
  return res.data.data;
}

export async function getById(id) {
  const res = await axios.get(`${ENDPOINT}/${id}`);
  return res.data.data;
}

export async function create(payload) {
  const res = await axios.post(ENDPOINT, payload);
  return res.data.data;
}

export async function update(id, payload) {
  const res = await axios.patch(`${ENDPOINT}/${id}`, payload);
  return res.data.data;
}

export async function remove(id) {
  const res = await axios.delete(`${ENDPOINT}/${id}`);
  return res.data.data;
}
