import * as clienteModel from '../models/cliente.model.js';
import * as sesionModel from '../models/sesion.model.js';

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

export async function getAll(req, res, next) {
  try {
    const clienteId = req.query.clienteId || req.query.cliente_id;
    const sesiones = await sesionModel.findAll({ clienteId });
    res.status(200).json({ status: 'ok', data: sesiones });
  } catch (error) {
    next(error);
  }
}

export async function getById(req, res, next) {
  try {
    const sesion = await sesionModel.findById(req.params.id);
    if (!sesion) {
      return res.status(404).json({
        status: 'error',
        data: { message: 'Sesión no encontrada' },
      });
    }
    res.status(200).json({ status: 'ok', data: sesion });
  } catch (error) {
    next(error);
  }
}

export async function create(req, res, next) {
  try {
    const body = req.body ?? {};
    const requiredFields = ['cliente_id', 'titulo', 'tipo_sesion', 'fecha_hora'];
    const missing = requiredFields.filter((field) => !isNonEmptyString(body[field]));

    if (missing.length > 0) {
      return res.status(400).json({
        status: 'error',
        data: {
          message: `Faltan campos obligatorios: ${missing.join(', ')}`,
        },
      });
    }

    const cliente = await clienteModel.findById(body.cliente_id);
    if (!cliente) {
      return res.status(400).json({
        status: 'error',
        data: { message: 'El cliente_id indicado no existe' },
      });
    }

    if (
      body.estado !== undefined &&
      !sesionModel.ESTADOS_SESION.includes(body.estado)
    ) {
      return res.status(400).json({
        status: 'error',
        data: {
          message: `Estado inválido. Valores permitidos: ${sesionModel.ESTADOS_SESION.join(', ')}`,
        },
      });
    }

    const created = await sesionModel.create(body);
    res.status(201).json({ status: 'ok', data: created });
  } catch (error) {
    next(error);
  }
}

export async function patch(req, res, next) {
  try {
    const existing = await sesionModel.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({
        status: 'error',
        data: { message: 'Sesión no encontrada' },
      });
    }

    const body = req.body ?? {};
    const requiredFields = ['cliente_id', 'titulo', 'tipo_sesion', 'fecha_hora'];
    for (const field of requiredFields) {
      if (body[field] !== undefined && !isNonEmptyString(body[field])) {
        return res.status(400).json({
          status: 'error',
          data: { message: `El campo ${field} no puede estar vacío` },
        });
      }
    }

    if (body.cliente_id !== undefined) {
      const cliente = await clienteModel.findById(body.cliente_id);
      if (!cliente) {
        return res.status(400).json({
          status: 'error',
          data: { message: 'El cliente_id indicado no existe' },
        });
      }
    }

    if (
      body.estado !== undefined &&
      !sesionModel.ESTADOS_SESION.includes(body.estado)
    ) {
      return res.status(400).json({
        status: 'error',
        data: {
          message: `Estado inválido. Valores permitidos: ${sesionModel.ESTADOS_SESION.join(', ')}`,
        },
      });
    }

    const updated = await sesionModel.update(req.params.id, body);
    res.status(200).json({ status: 'ok', data: updated });
  } catch (error) {
    next(error);
  }
}

export async function remove(req, res, next) {
  try {
    const deleted = await sesionModel.remove(req.params.id);
    if (!deleted) {
      return res.status(404).json({
        status: 'error',
        data: { message: 'Sesión no encontrada' },
      });
    }
    res.status(200).json({ status: 'ok', data: deleted });
  } catch (error) {
    next(error);
  }
}
