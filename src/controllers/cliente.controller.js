import * as clienteModel from '../models/cliente.model.js';
import * as sesionModel from '../models/sesion.model.js';

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

export async function getAll(req, res, next) {
  try {
    const clientes = await clienteModel.findAll();
    res.status(200).json({ status: 'ok', data: clientes });
  } catch (error) {
    next(error);
  }
}

export async function getById(req, res, next) {
  try {
    const cliente = await clienteModel.findById(req.params.id);
    if (!cliente) {
      return res.status(404).json({
        status: 'error',
        data: { message: 'Cliente no encontrado' },
      });
    }
    res.status(200).json({ status: 'ok', data: cliente });
  } catch (error) {
    next(error);
  }
}

export async function create(req, res, next) {
  try {
    const { nombre_completo } = req.body ?? {};
    if (!isNonEmptyString(nombre_completo)) {
      return res.status(400).json({
        status: 'error',
        data: { message: 'El campo nombre_completo es obligatorio' },
      });
    }

    const created = await clienteModel.create(req.body);
    res.status(201).json({ status: 'ok', data: created });
  } catch (error) {
    next(error);
  }
}

export async function patch(req, res, next) {
  try {
    const existing = await clienteModel.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({
        status: 'error',
        data: { message: 'Cliente no encontrado' },
      });
    }

    const body = req.body ?? {};
    if (
      body.nombre_completo !== undefined &&
      !isNonEmptyString(body.nombre_completo)
    ) {
      return res.status(400).json({
        status: 'error',
        data: { message: 'El campo nombre_completo no puede estar vacío' },
      });
    }

    const updated = await clienteModel.update(req.params.id, body);
    res.status(200).json({ status: 'ok', data: updated });
  } catch (error) {
    next(error);
  }
}

export async function remove(req, res, next) {
  try {
    const deleted = await clienteModel.remove(req.params.id);
    if (!deleted) {
      return res.status(404).json({
        status: 'error',
        data: { message: 'Cliente no encontrado' },
      });
    }

    await sesionModel.removeByClienteId(req.params.id);
    res.status(200).json({ status: 'ok', data: deleted });
  } catch (error) {
    next(error);
  }
}
